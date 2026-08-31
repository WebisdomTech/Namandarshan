const express = require("express");
const mongoose = require("mongoose");
const Booking = require("../models/Booking.js");
const PanditProfile = require("../models/PanditProfile.js");
const PanditPayout = require("../models/PanditPayout.js");
const { readAuthSession } = require("../middleware/auth-consultation.js");

const router = express.Router();

const RANGE_DAYS = {
  "7d": 7,
  "30d": 30,
  "90d": 90,
};

const dateKeyFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kolkata",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

function asNumber(value) {
  const amount = Number(value);
  return Number.isFinite(amount) ? amount : 0;
}

function asDate(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function normalizeCsvList(value) {
  if (Array.isArray(value)) {
    return value.map((item) => String(item || "").trim()).filter(Boolean);
  }

  return String(value || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function normalizeModes(value) {
  return ["chat"];
}

function serializePanditProfile(profile) {
  if (!profile) return null;
  const item = typeof profile?.toObject === "function" ? profile.toObject() : profile;
  const id = String(item.userId || item._id || "");
  const displayName = item.displayName || "Pandit";
  const ratingCount = asNumber(item.ratingCount);
  const rating = ratingCount > 0 ? Math.round(asNumber(item.rating) * 10) / 10 : 0;

  return {
    id,
    profileId: String(item._id || ""),
    userId: item.userId ? String(item.userId) : null,
    email: item.email || "",
    name: displayName,
    displayName,
    expertise: item.expertise || "",
    bio: item.bio || "",
    languages: item.languages || [],
    modes: ["chat"],
    price: asNumber(item.pricePerMinute),
    pricePerMinute: asNumber(item.pricePerMinute),
    experience: `${asNumber(item.experienceYears)} Years`,
    experienceYears: asNumber(item.experienceYears),
    status: item.status || "online",
    image: item.avatar || "",
    avatar: item.avatar || "",
    rating,
    ratingCount,
    isActive: item.isActive !== false,
    createdAt: item.createdAt?.toISOString?.() || item.createdAt || null,
    updatedAt: item.updatedAt?.toISOString?.() || item.updatedAt || null,
  };
}

function requirePanditSession(req, res) {
  const session = readAuthSession(req);
  if (!session) {
    res.status(401).json({ success: false, message: "Sign in as a pandit to continue." });
    return null;
  }

  if (!["pandit", "astrologer"].includes(String(session.role || "").toLowerCase())) {
    res.status(403).json({ success: false, message: "Only pandit accounts can manage pandit profiles." });
    return null;
  }

  return session;
}

router.get("/pandits", async (req, res, next) => {
  try {
    if (!req.app.locals.mongoReady && mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        success: false,
        message: "Database is not connected. Please try again shortly.",
      });
    }

    const includeInactive = String(req.query.includeInactive || "") === "true";
    const match = includeInactive ? {} : { isActive: true, status: { $ne: "offline" } };
    const profiles = await PanditProfile.find(match)
      .sort({ status: 1, updatedAt: -1, displayName: 1 })
      .lean();

    res.json({
      success: true,
      pandits: profiles.map(serializePanditProfile),
    });
  } catch (error) {
    next(error);
  }
});

router.get("/profile", async (req, res, next) => {
  try {
    const session = requirePanditSession(req, res);
    if (!session) return;

    const profile = await PanditProfile.findOne({
      $or: [{ userId: session.id }, { email: session.email }],
    }).lean();

    res.json({
      success: true,
      profile: serializePanditProfile(profile) || {
        id: String(session.id || ""),
        userId: String(session.id || ""),
        email: session.email || "",
        name: session.name || "",
        displayName: session.name || "",
        expertise: "",
        bio: "",
        languages: [],
        modes: ["chat"],
        price: 13,
        pricePerMinute: 13,
        experience: "0 Years",
        experienceYears: 0,
        status: "online",
        image: "",
        avatar: "",
        rating: 0,
        ratingCount: 0,
        isActive: true,
      },
    });
  } catch (error) {
    next(error);
  }
});

router.put("/profile", async (req, res, next) => {
  try {
    const session = requirePanditSession(req, res);
    if (!session) return;

    const pricePerMinute = Number(req.body.pricePerMinute ?? req.body.price);
    const experienceYears = Number(req.body.experienceYears);
    const status = ["online", "busy", "offline"].includes(req.body.status)
      ? req.body.status
      : "online";

    const update = {
      userId: session.id,
      email: session.email,
      displayName: String(req.body.displayName || req.body.name || session.name || "").trim(),
      expertise: String(req.body.expertise || "").trim(),
      bio: String(req.body.bio || "").trim(),
      languages: normalizeCsvList(req.body.languages),
      modes: normalizeModes(req.body.modes),
      pricePerMinute: Number.isFinite(pricePerMinute) && pricePerMinute > 0 ? pricePerMinute : 13,
      experienceYears: Number.isFinite(experienceYears) && experienceYears >= 0 ? experienceYears : 0,
      status,
      avatar: String(req.body.avatar || req.body.image || "").trim(),
      isActive: req.body.isActive !== false,
    };

    if (!update.displayName) {
      return res.status(400).json({ success: false, message: "Display name is required." });
    }

    if (!update.expertise) {
      return res.status(400).json({ success: false, message: "Expertise is required." });
    }

    const profile = await PanditProfile.findOneAndUpdate(
      { userId: session.id },
      { $set: update },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    res.json({
      success: true,
      message: "Pandit profile saved.",
      profile: serializePanditProfile(profile),
    });
  } catch (error) {
    next(error);
  }
});

router.post("/status", async (req, res, next) => {
  try {
    const session = requirePanditSession(req, res);
    if (!session) return;

    const status = ["online", "busy", "offline"].includes(req.body.status)
      ? req.body.status
      : "online";

    const profile = await PanditProfile.findOneAndUpdate(
      { userId: session.id },
      { $set: { status } },
      { new: true }
    );

    if (!profile) {
      return res.status(404).json({ success: false, message: "Pandit profile not found." });
    }

    res.json({
      success: true,
      message: "Status updated.",
      status: profile.status,
    });
  } catch (error) {
    next(error);
  }
});

function getRangeStart(range) {
  const days = RANGE_DAYS[range];
  if (!days) return null;

  const start = new Date();
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - (days - 1));
  return start;
}

function getBookingDate(booking) {
  return asDate(booking.paidAt) || asDate(booking.sessionStartedAt) || asDate(booking.createdAt);
}

function getBookingEarnings(booking) {
  if (booking.endedReason === "pandit_no_show" || booking.paymentStatus === "no_show") return 0;
  if (booking.paymentStatus === "wallet_pending" || booking.walletDebitedAmount != null) {
    return asNumber(booking.walletDebitedAmount);
  }

  return (
    asNumber(booking.walletDebitedAmount) ||
    asNumber(booking.amountPaid) ||
    asNumber(booking.bookingFee)
  );
}

function getDisplayStatus(booking, now = new Date()) {
  const status = String(booking.status || "confirmed").toLowerCase();
  if (["completed", "cancelled", "failed"].includes(status)) return status;

  const endsAt = asDate(booking.sessionEndsAt);
  if (endsAt && endsAt.getTime() <= now.getTime()) return "completed";

  return status === "active" ? "active" : "confirmed";
}

function createEmptyModeSummary() {
  return {
    bookings: 0,
    minutes: 0,
    earnings: 0,
  };
}

// Function to calculate pandit dual-deduction platform fee for display
function getPanditPlatformFee(booking) {
  if (booking.endedReason === "pandit_no_show" || booking.paymentStatus === "no_show") return 0;
  
  const pricePerMinute = Number(booking.pricePerMinute || 0);
  
  const endedAt = asDate(booking.sessionEndsAt) || new Date();
  const sessionStartedAt = booking.sessionStartedAt ? new Date(booking.sessionStartedAt) : null;
  if (!sessionStartedAt || Number.isNaN(sessionStartedAt.getTime())) return 0;

  const durationMinutes = Number(booking.durationMinutes || 0);
  const elapsedMinutes = Math.max(1, Math.ceil((endedAt.getTime() - sessionStartedAt.getTime()) / (60 * 1000)));
  const actualMinutes = Math.min(elapsedMinutes, durationMinutes);

  return Math.round(actualMinutes * (pricePerMinute * 0.20) * 100) / 100;
}

function serializeBooking(booking) {
  const bookingDate = getBookingDate(booking);
  const earnings = getBookingEarnings(booking);
  const fee = getPanditPlatformFee(booking);

  return {
    bookingId: booking.bookingId,
    astrologerId: booking.astrologerId,
    astrologerName: booking.astrologerName,
    customerName: booking.customerName,
    customerEmail: booking.customerEmail,
    concern: booking.concern,
    mode: booking.mode,
    durationMinutes: asNumber(booking.durationMinutes),
    earnings: earnings - fee, // Pandit's net earnings after platform fee deduction
    platformFee: fee,
    paymentStatus: booking.paymentStatus || "paid",
    status: getDisplayStatus(booking),
    bookedAt: bookingDate ? bookingDate.toISOString() : null,
  };
}

function resolveScope(req) {
  const session = readAuthSession(req);
  const requestedPanditId = String(req.query.panditId || req.query.astrologerId || "").trim();
  const requestedPanditName = String(req.query.panditName || req.query.astrologerName || "").trim();
  const sessionRole = String(session?.role || "").toLowerCase();
  const isPractitioner = ["astrologer", "pandit"].includes(sessionRole);
  const isPrivileged = ["admin", "manager", "master_admin"].includes(sessionRole);

  if (isPractitioner) {
    if (requestedPanditId && requestedPanditId !== String(session.id)) {
      return {
        error: {
          status: 403,
          message: "This dashboard belongs to another pandit account.",
        },
      };
    }

    return {
      session,
      panditId: String(session.id || ""),
      panditName: session.name || requestedPanditName,
      authMode: "authenticated",
    };
  }

  return {
    session,
    panditId: requestedPanditId,
    panditName: requestedPanditName,
    authMode: session ? (isPrivileged ? "privileged" : "authenticated") : "query",
  };
}

router.get(["/", "/summary"], async (req, res, next) => {
  try {
    if (!req.app.locals.mongoReady && mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        success: false,
        message: "Database is not connected. Please try again shortly.",
      });
    }

    const scope = resolveScope(req);
    if (scope.error) {
      return res.status(scope.error.status).json({
        success: false,
        message: scope.error.message,
      });
    }

    const range = RANGE_DAYS[req.query.range] ? String(req.query.range) : "30d";
    const rangeStart = getRangeStart(range);
    const match = {
      mode: { $in: ["chat", "call"] },
    };

    if (scope.panditId) {
      match.astrologerId = scope.panditId;
    }

    if (rangeStart) {
      match.$or = [
        { createdAt: { $gte: rangeStart } },
        { paidAt: { $gte: rangeStart } },
        { sessionStartedAt: { $gte: rangeStart } },
      ];
    }

    const bookings = await Booking.find(match)
      .sort({ createdAt: -1, paidAt: -1 })
      .select(
        [
          "bookingId",
          "astrologerId",
          "astrologerName",
          "customerName",
          "customerEmail",
          "concern",
          "mode",
          "durationMinutes",
          "bookingFee",
          "amountPaid",
          "walletDebitedAmount",
          "paymentStatus",
          "status",
          "endedReason",
          "paidAt",
          "sessionStartedAt",
          "sessionEndsAt",
          "createdAt",
          "updatedAt",
          "pricePerMinute"
        ].join(" ")
      )
      .lean();

    const now = new Date();
    const totals = {
      totalBookings: 0,
      callBookings: 0,
      chatBookings: 0,
      completedBookings: 0,
      activeBookings: 0,
      totalMinutes: 0,
      earnings: 0, // gross
      completedEarnings: 0,
      averageBookingValue: 0,
      platformFeeDeductions: 0 // Track platform fee deductions
    };
    const byMode = {
      call: createEmptyModeSummary(),
      chat: createEmptyModeSummary(),
    };
    const dailyMap = new Map();

    bookings.forEach((booking) => {
      const mode = booking.mode === "call" ? "call" : "chat";
      const status = getDisplayStatus(booking, now);
      const durationMinutes = asNumber(booking.durationMinutes);
      const grossEarnings = getBookingEarnings(booking);
      const fee = getPanditPlatformFee(booking);
      const netEarnings = grossEarnings - fee;
      
      const bookingDate = getBookingDate(booking);
      const dayKey = bookingDate ? dateKeyFormatter.format(bookingDate) : "unscheduled";

      totals.totalBookings += 1;
      totals.totalMinutes += durationMinutes;
      totals.earnings += netEarnings; // Pandit's net earnings
      totals.platformFeeDeductions += fee;
      totals.callBookings += mode === "call" ? 1 : 0;
      totals.chatBookings += mode === "chat" ? 1 : 0;
      totals.completedBookings += status === "completed" ? 1 : 0;
      totals.activeBookings += ["active", "confirmed"].includes(status) ? 1 : 0;
      totals.completedEarnings += status === "completed" ? netEarnings : 0;

      byMode[mode].bookings += 1;
      byMode[mode].minutes += durationMinutes;
      byMode[mode].earnings += netEarnings;

      if (!dailyMap.has(dayKey)) {
        dailyMap.set(dayKey, {
          date: dayKey,
          callBookings: 0,
          chatBookings: 0,
          bookings: 0,
          minutes: 0,
          earnings: 0,
        });
      }

      const daily = dailyMap.get(dayKey);
      daily.bookings += 1;
      daily.minutes += durationMinutes;
      daily.earnings += netEarnings;
      daily.callBookings += mode === "call" ? 1 : 0;
      daily.chatBookings += mode === "chat" ? 1 : 0;
    });

    totals.averageBookingValue =
      totals.totalBookings > 0 ? Math.round(totals.earnings / totals.totalBookings) : 0;

    res.json({
      success: true,
      generatedAt: new Date().toISOString(),
      scope: {
        panditId: scope.panditId || null,
        panditName: scope.panditName || null,
        authMode: scope.authMode,
        range,
      },
      totals,
      byMode,
      daily: Array.from(dailyMap.values()).sort((a, b) => a.date.localeCompare(b.date)),
      recentBookings: bookings.slice(0, 12).map(serializeBooking),
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/pandit-dashboard/admin/payouts - Financial summary and payouts
router.get("/admin/payouts", async (req, res, next) => {
  try {
    const pandits = await PanditProfile.find({}).lean();
    const bookings = await Booking.find({
      mode: { $in: ["chat", "call"] },
    }).lean();
    const payouts = await PanditPayout.find({}).sort({ processedAt: -1 }).lean();

    const panditStatsMap = new Map();

    pandits.forEach((p) => {
      const id = String(p.userId || p._id);
      panditStatsMap.set(id, {
        panditId: id,
        panditName: p.displayName || p.name || "Pandit",
        name: p.displayName || p.name || "Pandit",
        email: p.email || "",
        pricePerMinute: asNumber(p.pricePerMinute || p.price || 13),
        status: p.status || "online",
        totalBookings: 0,
        completedBookings: 0,
        totalSessions: 0,
        totalMinutes: 0,
        grossEarnings: 0,
        platformFee: 0,
        netEarnings: 0,
        totalPaidOut: 0,
        pendingPayout: 0,
      });
    });

    const now = new Date();
    bookings.forEach((b) => {
      const id = String(b.astrologerId || "");
      if (!id) return;

      if (!panditStatsMap.has(id)) {
        panditStatsMap.set(id, {
          panditId: id,
          panditName: b.astrologerName || "Pandit",
          name: b.astrologerName || "Pandit",
          email: "",
          pricePerMinute: asNumber(b.pricePerMinute || 13),
          status: "online",
          totalBookings: 0,
          completedBookings: 0,
          totalSessions: 0,
          totalMinutes: 0,
          grossEarnings: 0,
          platformFee: 0,
          netEarnings: 0,
          totalPaidOut: 0,
          pendingPayout: 0,
        });
      }

      const stats = panditStatsMap.get(id);
      const displayStatus = getDisplayStatus(b, now);
      const gross = getBookingEarnings(b);
      const fee = getPanditPlatformFee(b);
      const net = gross - fee;
      const minutes = asNumber(b.durationMinutes);

      stats.totalBookings += 1;
      stats.totalSessions += 1;
      if (displayStatus === "completed" || b.status === "completed" || gross > 0) {
        stats.completedBookings += 1;
        stats.totalMinutes += minutes;
        stats.grossEarnings += gross;
        stats.platformFee += fee;
        stats.netEarnings += net;
      }
    });

    payouts.forEach((po) => {
      const id = String(po.panditId);
      if (panditStatsMap.has(id)) {
        const stats = panditStatsMap.get(id);
        stats.totalPaidOut += asNumber(po.amount);
      }
    });

    let totalGrossEarnings = 0;
    let totalPlatformCommission = 0;
    let totalNetPanditEarnings = 0;
    let totalPaidOut = 0;
    let totalPendingPayout = 0;

    panditStatsMap.forEach((stats) => {
      stats.pendingPayout = Math.max(0, stats.netEarnings - stats.totalPaidOut);
      totalGrossEarnings += stats.grossEarnings;
      totalPlatformCommission += stats.platformFee;
      totalNetPanditEarnings += stats.netEarnings;
      totalPaidOut += stats.totalPaidOut;
      totalPendingPayout += stats.pendingPayout;
    });

    const panditList = Array.from(panditStatsMap.values());

    res.json({
      success: true,
      totals: {
        totalGrossEarnings,
        totalPlatformCommission,
        totalNetPanditEarnings,
        totalPaidOut,
        totalPendingPayout,
        totalPandits: panditList.length,
      },
      pandits: panditList,
      panditStats: panditList,
      payoutHistory: payouts,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/pandit-dashboard/admin/payouts - Record payout
router.post("/admin/payouts", async (req, res, next) => {
  try {
    const { panditId, amount, paymentMethod, referenceNumber, notes } = req.body;
    const payoutAmount = Number(amount);

    if (!panditId) {
      return res.status(400).json({ success: false, message: "Pandit ID is required." });
    }

    if (!Number.isFinite(payoutAmount) || payoutAmount <= 0) {
      return res.status(400).json({ success: false, message: "Valid payout amount is required." });
    }

    const profile = await PanditProfile.findOne({
      $or: [
        { userId: panditId },
        { _id: mongoose.Types.ObjectId.isValid(panditId) ? panditId : null },
      ],
    }).lean();

    const payoutId = `PO-${Math.random().toString(36).slice(2, 6).toUpperCase()}-${Date.now().toString().slice(-4)}`;

    const payout = await PanditPayout.create({
      payoutId,
      panditId,
      panditName: profile?.displayName || req.body.panditName || "Pandit",
      panditEmail: profile?.email || req.body.panditEmail || "",
      amount: payoutAmount,
      paymentMethod: paymentMethod || "bank_transfer",
      referenceNumber: String(referenceNumber || "").trim(),
      notes: String(notes || "").trim(),
      status: "completed",
      processedAt: new Date(),
    });

    res.status(201).json({
      success: true,
      message: "Payout recorded successfully.",
      payout,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
