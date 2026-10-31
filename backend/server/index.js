const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const compression = require("compression");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const crypto = require("node:crypto");
const PORT = process.env.PORT || 5001;
const path = require("path");
const dns = require("dns");
require("dotenv").config({ path: path.resolve(__dirname, ".env") });

try {
  // Use Google DNS only if configured via env
  if (process.env.CUSTOM_DNS) {
    dns.setServers(process.env.CUSTOM_DNS.split(","));
  }
} catch (dnsErr) {
  console.warn("DNS custom server override ignored:", dnsErr.message);
}

const http = require("http");
const { Server } = require("socket.io");
const Booking = require("../api/models/Booking");
const Lead = require("../api/models/Lead");

let whatsappDb;
let WhatsAppLead;
let ChatHistory;

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
  },
});

app.set("io", io);

io.on("connection", (socket) => {
  console.log(`[Socket.io] Client connected: ${socket.id}`);

  // --- Chat Consultation Socket Events ---
  socket.on("chat:join", ({ roomId }) => {
    if (!roomId) return;
    socket.join(roomId);
    console.log(`[Socket.io] Client ${socket.id} joined chat room ${roomId}`);
  });

  socket.on("chat:leave", ({ roomId }) => {
    if (!roomId) return;
    socket.leave(roomId);
    console.log(`[Socket.io] Client ${socket.id} left chat room ${roomId}`);
  });

  socket.on("chat:message", async ({ roomId, text, sender }) => {
    if (!roomId || !String(text || "").trim()) return;
    const now = new Date();
    const msgId = `${now.getTime()}-${socket.id}`;
    const cleanText = String(text).trim();
    const cleanSender = sender === "astro" ? "astro" : "user";
    const msgTime = now.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
      timeZone: "Asia/Kolkata",
    });

    // 1. Broadcast immediately to the room (including sender)
    io.to(roomId).emit("chat:message", {
      id: msgId,
      sender: cleanSender,
      text: cleanText,
      time: msgTime,
      createdAt: now.toISOString(),
    });

    // 2. Persist to MongoDB in the background
    try {
      await Booking.findOneAndUpdate(
        { bookingId: roomId },
        {
          $push: {
            chatMessages: {
              id: msgId,
              senderId: socket.id,
              senderRole: cleanSender === "astro" ? "astrologer" : "customer",
              senderName: cleanSender === "astro" ? "Pandit" : "Devotee",
              body: cleanText,
              createdAt: new Date(),
            },
          },
        }
      );
    } catch (dbErr) {
      console.error("[Socket.io] Failed to save chat message to DB:", dbErr.message);
    }
  });

  socket.on("chat:feedback", (payload) => {
    if (payload?.roomId) {
      socket.to(payload.roomId).emit("chat:feedback", payload);
    }
  });

  // --- Pandit Availability Subscriptions ---
  socket.on("pandit:subscribe", ({ panditId }) => {
    const id = String(panditId || "").trim();
    if (!id) return;
    socket.join(`pandit:${id}`);
    console.log(`[Socket.io] Client ${socket.id} subscribed to pandit:${id}`);
  });

  socket.on("pandit:unsubscribe", ({ panditId }) => {
    const id = String(panditId || "").trim();
    if (!id) return;
    socket.leave(`pandit:${id}`);
    console.log(`[Socket.io] Client ${socket.id} unsubscribed from pandit:${id}`);
  });

  // --- Call/WebRTC Signaling Socket Events ---
  socket.on("call:join", ({ roomId, bookingId, role, name }) => {
    if (!roomId) return;
    socket.join(roomId);
    socket.to(roomId).emit("call:peer-joined", {
      from: socket.id,
      roomId,
      bookingId,
      role,
      name,
    });
  });

  socket.on("call:leave", ({ roomId, role, name }) => {
    if (!roomId) return;
    socket.to(roomId).emit("call:peer-left", {
      from: socket.id,
      roomId,
      role,
      name,
    });
    socket.leave(roomId);
  });

  socket.on("call:offer", ({ roomId, description }) => {
    if (!roomId || !description) return;
    socket.to(roomId).emit("call:offer", {
      from: socket.id,
      description,
    });
  });

  socket.on("call:answer", ({ roomId, description }) => {
    if (!roomId || !description) return;
    socket.to(roomId).emit("call:answer", {
      from: socket.id,
      description,
    });
  });

  socket.on("call:ice-candidate", ({ roomId, candidate }) => {
    if (!roomId || !candidate) return;
    socket.to(roomId).emit("call:ice-candidate", {
      from: socket.id,
      candidate,
    });
  });

  socket.on("call:end", ({ roomId }) => {
    if (!roomId) return;
    socket.to(roomId).emit("call:end", {
      from: socket.id,
      roomId,
    });
  });

  socket.on("astrologer:lock", (payload) => {
    socket.broadcast.emit("astrologer:lock", payload);
  });

  socket.on("astrologer:unlock", (payload) => {
    socket.broadcast.emit("astrologer:unlock", payload);
  });

  socket.on("accept_lead", async (data) => {
    try {
      const { leadId, agentName, agentId } = data;
      console.log(
        `[Socket.io] Agent ${agentId || agentName} is attempting to claim lead ${leadId}`,
      );

      await Lead.findOneAndUpdate(
        { leadId },
        {
          assignedTo: agentId || agentName,
          takenStatus: "Taken",
        },
        { new: true },
      );

      io.emit("lead_accepted", {
        leadId,
        agentName: agentName || agentId,
        agentId: agentId || agentName,
      });
    } catch (err) {
      console.error("[Socket.io] Error assigning lead:", err);
    }
  });

  socket.on("test_ping", () => {
    console.log(
      "[Socket.io] Received test_ping, blasting new_lead to all clients...",
    );
    io.emit("new_lead", {
      type: "Test Ping",
      id: "ping-123",
      name: "Test User",
      service: "System Test",
      location: "Localhost",
      timestamp: new Date(),
    });
  });

  socket.on("join_crm", () => {
    console.log(`[Socket.io] Socket ${socket.id} joined crm room`);
    socket.join("crm");
  });

  socket.on("disconnect", () => {
    console.log(`[Socket.io] Client disconnected: ${socket.id}`);
  });
});

// Start Sacred Heartbeat (Persistent Auto-Blessings)
try {
  const { initSacredHeartbeat } = require("../utils/sacredCron");
  initSacredHeartbeat(io);
} catch (err) {
  console.warn(
    "⚠️ [Sacred Heartbeat] Caution: Background blessings service failed to start.",
    err.message,
  );
}

// Start active consultation session billing service
try {
  const { startActiveSessionBilling } = require("../api/services/activeSessionBilling");
  startActiveSessionBilling(io);
} catch (err) {
  console.error("⚠️ [Active Billing] Failed to start active session billing service:", err.message);
}
app.use((req, res, next) => {
  console.log("Incoming Request:", req.method, req.url);
  next();
});

// Middleware
app.use(
  cors({
    origin: function (origin, callback) {
      const allowedOrigins = [
        "http://localhost:3000",
        "http://localhost:8080",
        "http://localhost:8081",
        "https://namandarshan.com",
        "https://www.namandarshan.com",
        "https://api.namandarshan.com",
        "https://crm.namandarshan.com",
        "http://localhost:5173",
        "http://localhost:5174",
        // Capacitor Android/iOS app origins (WebView internal origins)
        "https://localhost",
        "http://localhost",
        "capacitor://localhost",

      ];


      //   if (
      //     !origin ||
      //     allowedOrigins.indexOf(origin) !== -1 ||
      //     origin.endsWith(".amplifyapp.com")
      //   ) {
      //     callback(null, true);
      //   } else {
      //     console.warn(
      //       `[CORS] Blocked request from unauthorized origin: ${origin}`,
      //     );
      //     callback(new Error("Not allowed by CORS"));
      //   }
      // },

      if (
        !origin || origin === 'null' ||
        allowedOrigins.indexOf(origin) !== -1 ||
        origin.endsWith(".amplifyapp.com")
      ) {
        callback(null, true);
      } else {
        console.warn(
          `[CORS] Blocked request from unauthorized origin: ${origin}`,
        );
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "X-Requested-With",
      "x-user-id",
      "x-admin-request",
      "X-SSG-Token",
    ],
  }),
);
app.use(express.json({ limit: "100mb" }));
app.use(express.urlencoded({ limit: "100mb", extended: true }));

// Serve static files from the public folder (for dummy shorts)
app.use("/public", express.static(path.join(__dirname, "../public")));
app.use("/videos", express.static(path.join(__dirname, "../public/videos")));
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

// Additional security, logging and performance middleware
app.use(
  helmet({
    contentSecurityPolicy: false, // Disable CSP if it interferes with frontend/socket
  }),
);
app.use(morgan("dev"));
app.use(compression());

// Global Rate Limiting
const isSsgBuildRequest = (req) => {
  const expectedToken = process.env.SSG_BUILD_TOKEN;
  const providedToken = req.get("X-SSG-Token");
  if (req.method !== "GET" || !expectedToken || !providedToken) return false;

  const expected = Buffer.from(expectedToken);
  const provided = Buffer.from(providedToken);
  return expected.length === provided.length && crypto.timingSafeEqual(expected, provided);
};

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // Limit each IP to 1000 requests per windowMs
  skip: isSsgBuildRequest,
  message: {
    success: false,
    message:
      "Too many requests from this IP, please try again after 15 minutes",
  },
});
app.use("/api", limiter);

const mongoose = require("mongoose");
mongoose.set('autoIndex', false); // Disable auto-index building globally to prevent query buffering/hanging on slow Atlas connections
console.log("Mongoose resolved to:", require.resolve("mongoose"));

// Connect to Database FIRST
const connectDB = async () => {
  try {
    if (mongoose.connection.readyState === 1) {
      console.log("MongoDB already connected");
      return;
    }
    console.log("Attempting MongoDB connection...");
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 15000,
      socketTimeoutMS: 60000, // Increased for stability
      connectTimeoutMS: 30000,
      maxPoolSize: 50, // Increased for higher concurrency
      minPoolSize: 5,
      heartbeatFrequencyMS: 10000,
    });
    console.log("✓ MongoDB Connected Successfully");

    // Connect to WhatsApp MongoDB
    if (process.env.WHATSAPP_MONGODB_URI) {
      console.log("Attempting WhatsApp MongoDB connection...");
      whatsappDb = mongoose.createConnection(process.env.WHATSAPP_MONGODB_URI, {
        family: 4, // Force IPv4 to prevent slow IPv6 DNS lookup/timeout issues
      });

      whatsappDb.on("connected", () => {
        console.log("✓ WhatsApp MongoDB Connected Successfully");
        // Initialize WhatsApp models on this connection
        const WhatsAppLeadSchema = require("../api/models/WhatsAppLead");
        const ChatHistorySchema = require("../api/models/ChatHistory");

        WhatsAppLead = whatsappDb.model(
          "WhatsAppLead",
          WhatsAppLeadSchema,
          "lead_from_whatsapp",
        );
        ChatHistory = whatsappDb.model(
          "ChatHistory",
          ChatHistorySchema,
          "chat_history",
        );

        app.set("WhatsAppLead", WhatsAppLead);
        app.set("ChatHistory", ChatHistory);
      });

      whatsappDb.on("error", (err) => {
        console.error("✗ WhatsApp MongoDB Connection Error:", err.message);
      });
    }
  } catch (err) {
    console.error("✗ MongoDB Connection Error:", err.message);
    throw err; // Throw to prevent server from starting with bad DB connection
  }
};

// Initialize routes AFTER DB connection
const initializeRoutes = () => {
  // Routes - Register synchronously for Vercel
  const templeRoutes = require("../api/routes/temples");
  const darshanRoutes = require("../api/routes/darshan");

  // Api routes ------For the chatbot
  app.use("/ai", require("./routes/aiChat"));
  app.use("/ai/informative-chat", require("./routes/informativeChat"));

  const adminActivityRoutes = require("../api/routes/admin-activity");

  // Safe Cache-Control headers for public read-only GET endpoints
  const PUBLIC_READONLY_ENDPOINTS = [
    /^\/api\/temples(\/.*)?$/,
    /^\/api\/darshan(\/.*)?$/,
    /^\/api\/prasadams(\/.*)?$/,
    /^\/api\/chadhava(\/.*)?$/,
    /^\/api\/pujas(\/.*)?$/,
    /^\/api\/aarti(\/.*)?$/,
    /^\/api\/blogs(\/.*)?$/
  ];

  app.use((req, res, next) => {
    if (req.method === "GET" && PUBLIC_READONLY_ENDPOINTS.some((pattern) => pattern.test(req.path))) {
      // Strictly public: skip if authorization or user-specific headers exist
      if (!req.headers.authorization && !req.headers["x-admin-request"] && !req.headers["x-user-id"]) {
        res.setHeader("Cache-Control", "public, max-age=300, stale-while-revalidate=600");
      }
    }
    next();
  });

  app.use("/api/temples", templeRoutes);
  app.use("/api/accommodations", require("../api/routes/accommodations"));
  app.use("/api/kanwar-stays", require("../api/routes/kanwar-stays"));
  app.use("/api/darshan", darshanRoutes);
  app.use("/api/prasadams", require("../api/routes/prasadams"));
  app.use("/api/chadhava", require("../api/routes/chadhava"));
  app.use("/api/pujas", require("../api/routes/pujas"));
  app.use("/api/orders", require("../api/routes/orders"));
  app.use("/api/bookings", require("../api/routes/bookings"));
  app.use("/api/form-dumps", require("../api/routes/form-dumps"));
  app.use("/api/auth", require("../api/routes/user-auth"));
  app.use("/api/user-activity", require("../api/routes/user-activity"));
  app.use("/api/panchang", require("../api/routes/panchang"));
  app.use("/api/newsletter", require("../api/routes/newsletter"));
  app.use("/api/posts", require("../api/routes/posts"));
  app.use("/api/referrals", require("../api/routes/referrals"));
  app.use("/api/polls", require("../api/routes/polls"));
  app.use("/api/upload", require("../api/routes/upload"));
  app.use("/api/blogs", require("../api/routes/blogs"));
  app.use("/api/aarti", require("../api/routes/arti"));
  app.use("/api/package", require("../api/routes/package"));
  app.use("/api/wallet", require("../api/routes/wallet"));
  app.use("/api/pandit-dashboard", require("../api/routes/pandit-dashboard"));
  app.use("/api/payments", require("../api/routes/payments"));
  // CRM Routes
  app.use("/api/crm/auth", require("../api/routes/crm-auth"));
  app.use("/api/crm/leads", require("../api/routes/leads"));
  app.use("/api/crm/bookings", require("../api/routes/bookings-crm")); // New route for existing bookings
  app.use("/api/crm/users", require("../api/routes/crm-users"));
  app.use("/api/crm/lead-transfers", require("../api/routes/lead-transfers"));
  app.use("/api/crm/csv-import", require("../api/routes/csv-import"));
  app.use("/api/crm/analytics", require("../api/routes/analytics"));
  app.use("/api/crm/campaigns", require("../api/routes/campaigns"));
  app.use("/api/crm/search", require("../api/routes/crm-search"));
  app.use("/api/crm/consolidated", require("../api/routes/consolidated"));
  app.use("/api/crm/whatsapp", require("../api/routes/whatsapp-crm"));
  app.use("/api/crm/email", require("../api/routes/blastmail"));
  app.use("/api/crm/frejun", require("../api/routes/frejun"));
  app.use("/api/frejun", require("../api/routes/frejun"));
  app.use("/api/admin-activity", adminActivityRoutes);

  // OPS Portal Routes (Independent Userbase)
  app.use("/api/ops/auth", require("../api/routes/ops-auth"));
  app.use("/api/ops/users", require("../api/routes/ops-users"));
  app.use("/api/ops", require("../api/routes/ops-inventory"));

  // Notification Routes
  app.use("/api/notifications", require("../api/routes/notifications"));
  app.use("/api/crm/notifications", require("../api/routes/blast-notification"));

  // Global Admin Routes (Independent Userbase)
  app.use("/api/admin/auth", require("../api/routes/admin-auth"));
  app.use("/api/admin/users", require("../api/routes/admin-users"));

  // Health Check Endpoint
  app.get("/api/health", (req, res) => {
    const dbStatus = mongoose.connection.readyState;
    const statusMap = {
      0: "disconnected",
      1: "connected",
      2: "connecting",
      3: "disconnecting",
    };

    res.json({
      success: true,
      status: "healthy",
      dbStatus: statusMap[dbStatus] || "unknown",
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || "development",
    });
  });

  // Explicit 404 handler for API routes to avoid falling through to the SPA catch-all
  app.use("/api", (req, res) => {
    res.status(404).json({
      success: false,
      message: `API Route not found: ${req.method} ${req.originalUrl}`,
    });
  });

  // --- SEO Injection & Static Files ---
  const fs = require("fs");

  // Helper function to inject meta tags & server-side self-canonical tags
  const injectMeta = (data, html, reqPath = "/") => {
    let title = "Naman Darshan";
    let description = "Book your divine experience.";
    let image = "https://namandarshan.com/assets/logo.png";
    let keywords = "temple, darshan, puja";
    let structuredData = "";

    if (data) {
      title = data.seoTitle || data.name || title;
      description = data.seoDescription || data.description || description;
      image = data.image || image;
      keywords = data.seoKeywords || keywords;

      if (data.structuredData) {
        const sd =
          typeof data.structuredData === "string"
            ? data.structuredData
            : JSON.stringify(data.structuredData);
        structuredData = `<script type="application/ld+json">${sd}</script>`;
      }
    }

    // Compute clean self-canonical URL (HTTPS, no trailing slash for non-root)
    let cleanPath = (reqPath || "/").split("?")[0]
      .split("/")
      .map(segment => segment.replace(/^-+/, "").replace(/-+$/, ""))
      .join("/");
    if (cleanPath !== "/" && cleanPath.endsWith("/")) {
      cleanPath = cleanPath.slice(0, -1);
    }
    const canonicalUrl = `https://namandarshan.com${cleanPath === "" ? "/" : cleanPath}`;

    // Strip existing canonical tags to guarantee strictly ONE canonical tag per page
    let cleanHtml = html.replace(/<link\s+rel=["']canonical["'][^>]*>/gi, "");

    const metaTags = `
            <title>${title}</title>
            <meta name="description" content="${description}" />
            <meta name="keywords" content="${keywords}" />
            <meta property="og:title" content="${title}" />
            <meta property="og:description" content="${description}" />
            <meta property="og:image" content="${image}" />
            <meta property="twitter:card" content="summary_large_image" />
            <link rel="canonical" href="${canonicalUrl}" />
            ${structuredData}
        `;

    // SEO Body injection for bots
    if (data) {
      let faqsHtml = "";
      if (data.faqs && Array.isArray(data.faqs)) {
        faqsHtml = "<h2>FAQs</h2>" + data.faqs.map((f) => `<h3>${f.question}</h3><p>${f.answer}</p>`).join("");
      }

      const seoBody = `
        <div id="seo-content" style="display:none; visibility:hidden;">
          <h1>${data.name || title}</h1>
          <h2>About</h2>
          <p>${data.description || description}</p>
          ${data.scheduleDescription ? `<h2>Timings</h2><p>${data.scheduleDescription}</p>` : ""}
          ${faqsHtml}
        </div>
      `;
      cleanHtml = cleanHtml.replace('<div id="root"></div>', `${seoBody}<div id="root"></div>`);
    }

    return cleanHtml.replace("</head>", `${metaTags}</head>`);
  };

  // SEO Route for Temple Details
  app.get("/temples/:slug", async (req, res, next) => {
    try {
      const Temple = require("../api/models/Temple");
      const param = req.params.slug;

      const possibleSlugs = [param];
      if (param.endsWith("-temple"))
        possibleSlugs.push(param.replace(/-temple$/, ""));
      else possibleSlugs.push(param + "-temple");

      const temple = await Temple.findOne({ slug: { $in: possibleSlugs } });

      const BUILD_PATH = path.resolve(
        __dirname,
        "../../../../namandarshan/dist",
      );
      const indexFile = path.resolve(BUILD_PATH, "index.html");

      if (fs.existsSync(indexFile)) {
        fs.readFile(indexFile, "utf8", (err, data) => {
          if (err) {
            console.error("Error reading index.html:", err);
            return next();
          }
          res.send(injectMeta(temple, data, req.path));
        });
      } else {
        next();
      }
    } catch (error) {
      console.error("SEO Injection Error (Temple):", error);
      next();
    }
  });

  // SEO Route for Darshan Details
  app.get("/darshan/:slug", async (req, res, next) => {
    try {
      const Darshan = require("../api/models/Darshan");
      const param = req.params.slug;
      const darshan = await Darshan.findOne({
        $or: [
          { slug: param },
          { _id: mongoose.Types.ObjectId.isValid(param) ? param : null },
        ],
      });

      const BUILD_PATH = path.resolve(
        __dirname,
        "../../../../namandarshan/dist",
      );
      const indexFile = path.resolve(BUILD_PATH, "index.html");

      if (fs.existsSync(indexFile)) {
        fs.readFile(indexFile, "utf8", (err, data) => {
          if (err) {
            console.error("Error reading index.html:", err);
            return next();
          }
          res.send(injectMeta(darshan, data, req.path));
        });
      } else {
        next();
      }
    } catch (error) {
      console.error("SEO Injection Error (Darshan):", error);
      next();
    }
  });

  // Dynamic Sitemaps
  app.use('/', require('../api/routes/sitemaps'));

  // Serve Static Frontend
  const findBuildPath = () => {
    const possiblePaths = [
      path.resolve(__dirname, "../../../../namandarshan/dist"), // Original relative path
      path.resolve(__dirname, "../../../namandarshan/dist"), // Adjusted relative path
      path.join(process.cwd(), "dist"), // Standard deployment path
      path.join(__dirname, "../dist"), // Alternative relative path
    ];

    for (const p of possiblePaths) {
      if (fs.existsSync(p)) return p;
    }
    return null;
  };

  const BUILD_PATH = findBuildPath();
  if (BUILD_PATH) {
    console.log("✓ Serving static frontend from:", BUILD_PATH);
    app.use(express.static(BUILD_PATH));

    // Catch-all for SPA - inject server-side self-canonical tags
    app.use((req, res) => {
      const indexFile = path.resolve(BUILD_PATH, "index.html");
      if (fs.existsSync(indexFile)) {
        fs.readFile(indexFile, "utf8", (err, data) => {
          if (err) return res.sendFile(indexFile);
          res.send(injectMeta(null, data, req.path));
        });
      } else {
        res.status(404).send("Not Found");
      }
    });
  } else {
    console.warn(
      "⚠️ Frontend build NOT found. SPA catch-all route not registered.",
    );
  }

  // Global Error Handler - Ensures CORS headers and consistent JSON format even on failures
  app.use((err, req, res, next) => {
    // Log the error for server-side debugging
    if (err.name === "PayloadTooLargeError" || err.code === "LIMIT_FILE_SIZE") {
      console.error("Payload/File size error:", err.message);
    } else {
      console.error("Server Error:", err);
    }

    // Manually ensure CORS headers are present if the response is sent from here
    // (Express's default error handler sometimes skips them for certain error types)
    if (req.headers.origin) {
      res.header("Access-Control-Allow-Origin", req.headers.origin);
      res.header("Access-Control-Allow-Credentials", "true");
      res.header(
        "Access-Control-Allow-Methods",
        "GET, POST, PUT, DELETE, PATCH, OPTIONS",
      );
      res.header(
        "Access-Control-Allow-Headers",
        "Content-Type, Authorization, X-Requested-With, x-user-id, x-admin-request",
      );
    }

    const statusCode =
      err.status ||
      err.statusCode ||
      (err.code === "LIMIT_FILE_SIZE" ? 413 : 500);

    let message = err.message || "An unexpected server error occurred";

    // Improve message for common errors
    if (err.code === "LIMIT_FILE_SIZE") {
      message = "File too large. Maximum allowed size is 50MB.";
    } else if (err.name === "PayloadTooLargeError") {
      message = "Request payload too large.";
    }

    res.status(statusCode).json({
      success: false,
      message: message,
      error: process.env.NODE_ENV === "development" ? err.stack : undefined,
    });
  });

  console.log("✓ Routes and error handlers initialized");
};

// Start Server if running directly (e.g. Local or Render)
// Vercel imports this file, so we don't want to listen there.
if (require.main === module) {
  (async () => {
    try {
      await connectDB();
      initializeRoutes();

      // Start Newsletter Cron
      const { startNewsletterCron } = require("../scripts/newsletterCron");
      startNewsletterCron();

      // Start Followup Reminder Cron
      const {
        startFollowupReminderCron,
      } = require("../utils/followupReminder");
      startFollowupReminderCron();

      server.listen(PORT, () => {
        console.log(`✓ Server and Socket Server is running on port ${PORT}`);
      });
    } catch (error) {
      console.error("Failed to start server:", error);
      process.exit(1);
    }
  })();
} else {
  // For Vercel, connect and initialize routes immediately
  connectDB()
    .then(() => {
      initializeRoutes();
    })
    .catch((err) => {
      console.error("Failed to initialize:", err);
    });
}

module.exports = app; // trigger restart
