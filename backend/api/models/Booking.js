const mongoose = require("mongoose");

// Booking model to match existing MongoDB Atlas schema
const BookingSchema = new mongoose.Schema(
  {
  type: {
  type: String,
  enum: [
    "darshan",
    "puja",
    "prasadam",
    "chadhava",
    "temple",
    "general",
    "package",
    "astro",
    "yatra",
    "international_inquiry",
    "accommodation",
  ],
},
darshanType: {
  type: String,
  enum: ["guided", "full"],
  default: null,
},
serviceId: {
  type: String,
},
    serviceName: {
      type: String,
    },
    source: {
      type: String,
      enum: [
        "website",
        "call",
        "whatsapp",
        "referral",
        "travel agent",
        "social media",
        "other",
        "direct",
        "booking",
        "lead",
        "order",
        "app",
      ],
      default: "website",
    },
    price: { type: Number },
    pricing: {
      subtotal: {
        type: Number,
      },

      packagingFee: {
        type: Number,
      },

      deliveryFee: {
        type: Number,
      },

      totalAmount: {
        type: Number,
      },
    },
    referredBy: {
      type: String,
    },
    userDetails: {
      name: { type: String },
      mobile: { type: String },
      whatsapp: { type: String },
      email: { type: String },
      address: { type: String },
      city: { type: String },
      state: { type: String },
      pincode: { type: String },
    },
    assignedTo: {
      type: String, // To store Pandit/Agent name
    },
    performanceOwnerUserId: {
      type: String,
      default: null,
    },
    performanceOwnerName: {
      type: String,
      default: null,
    },
    transferHistory: [
      {
        fromUserId: { type: String },
        fromAgentName: { type: String },
        toUserId: { type: String },
        toAgentName: { type: String },
        transferredBy: { type: String },
        transferredByName: { type: String },
        note: { type: String },
        transferredAt: { type: Date, default: Date.now },
      },
    ],
    notes: {
      type: String, // General notes for quick access
    },
    maybeLaterDate: {
      type: Date,
    },
    bookingDetails: {
      type: mongoose.Schema.Types.Mixed, // Flexible for different booking types
    },
    invoices: [],
    activityLog: [],
    nextAction: {
      actionDate: { type: Date },
      actionType: {
        type: String,
        enum: [
          "call",
          "email",
          "whatsapp",
          "follow-up",
          "send-proposal",
          "meeting",
          "other",
        ],
      },
      notes: { type: String },
    },
    followUpHistory: [
  {
    date: { type: String },
    time: { type: String },
    notes: { type: String },
    createdBy: { type: String },
    createdByName: { type: String },
    createdAt: { type: Date, default: Date.now },
  },
],
    payment: {
      status: {
        type: String,
        enum: ["pending", "paid", "failed"],
        default: "pending",
      },
      razorpayOrderId: String,
      razorpayPaymentId: String,
    },
    status: {
      type: String,
      default: "new lead",
      enum: [
        "pending",
        "confirmed",
        "active",
        "completed",
        "cancelled",
        "in-progress",
        "in progress", // Standard statuses
        "new lead",
        "contacted",
        "not reachable",
        "interested", // New statuses
        "follow-up schedule",
        "proposal shared",
        "negotiation",
        "converted/won",
        "converted",
        "won",
        "paid", // Conversion statuses
        "not interested",
        "lost",
        "duplicate/invalid",
        "maybe later",
        "in progress",
        "", // Allow empty string temporarily for legacy data
      ],
    },
    feedbackSent: {
      type: Boolean,
      default: false,
    },
    isTripCompleted: {
      type: Boolean,
      default: false,
    },
    convertedDate: {
      type: Date,
      default: null,
    },
    revenue: {
      type: Number,
      default: 0,
    },
    assignedAt: {
      type: Date,
      default: null,
    },
    newsletterSubscription: {
      type: Boolean,
      default: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    assignedPandit: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OpsResource",
      default: null,
    },
    assignedPanditName: {
      type: String,
      default: null,
    },
    assignedPanditDate: {
      type: Date,
      default: null,
    },
    // Astro/Consultation fields
    bookingId: { type: String, index: true },
    astrologerId: { type: String },
    astrologerName: { type: String },
    customerId: String,
    customerEmail: String,
    customerName: String,
    concern: String,
    mode: { type: String, enum: ["chat", "call"] },
    durationMinutes: { type: Number },
    bookingFee: Number,
    pricePerMinute: Number,
    amountPaid: Number,
    walletDebitedAmount: Number,
    walletDebitedAt: Date,
    currency: String,
    paymentStatus: String,
    razorpayOrderId: String,
    razorpayPaymentId: String,
    paidAt: Date,
    sessionStartedAt: Date,
    sessionEndsAt: Date,
    panditJoinedAt: Date,
    endedReason: String,
    autoEndedAt: Date,
    birthDate: String,
    birthTime: String,
    place: String,
    etaMinutes: Number,
    chatMessages: [
      {
        id: String,
        senderId: String,
        senderRole: String,
        senderName: String,
        body: String,
        createdAt: Date
      }
    ],
    callSignals: [
      {
        id: String,
        senderRole: String,
        type: { type: String },
        data: mongoose.Schema.Types.Mixed,
        createdAt: Date
      }
    ],
    devoteeRating: { type: Number, min: 1, max: 5 },
    devoteeFeedback: { type: String, trim: true, default: "" },
    devoteeRatedAt: Date,
    isFreeSession: { type: Boolean, default: false },
    freeMinutes: { type: Number, default: 0 }
  },
  {
    timestamps: false, // Don't add timestamps since existing data doesn't have them
    collection: "bookings", // Explicitly use 'bookings' collection
  },
);

// Add indexes for performance
BookingSchema.index({ type: 1, status: 1 });
BookingSchema.index({ darshanType: 1 });
BookingSchema.index({ createdAt: -1 });
BookingSchema.index({ assignedTo: 1 });
BookingSchema.index({ performanceOwnerUserId: 1 });
BookingSchema.index({ "userDetails.mobile": 1 });
BookingSchema.index({ "userDetails.email": 1 });

module.exports = mongoose.model("Booking", BookingSchema);
