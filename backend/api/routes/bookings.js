const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Booking = require('../models/Booking');
const { incrementReferralCount } = require('../utils/referralUtils');

const { sendBookingConfirmation, sendFeedbackEmail, sendInvoiceEmail } = require('../../utils/mailer');
const { sendWhatsAppMessage, sendBookingReceivedMessage, sendFeedbackMessage, sendInvoiceGeneratedMessage } = require('../utils/whatsappNotifier');

// Create a new booking
router.post('/', async (req, res) => {
    try {
        let details = req.body;

       


        // Basic validation
        if (!details.type || !details.userDetails || !details.userDetails.email) {
            return res.status(400).json({ error: "Missing required fields: type, userDetails.email" });
        }

         if(details.type === "prasadam"){
            const PRASADAM_PRICE = 501;
            const PACKAGING_PRICE = 99;
            const DELIVERY_PRICE = 99;

            const qty = details.bookingDetails?.quantity || 1;
            const subtotal = qty * PRASADAM_PRICE;
            const packagingFee = PACKAGING_PRICE * qty;
            const deliveryFee = DELIVERY_PRICE;
            const totalAmount = subtotal + packagingFee + deliveryFee;

            let pricing = {
                subtotal,
                packagingFee,
                deliveryFee,
                totalAmount,
            }

            details.pricing = pricing;
            details.totalAmount = totalAmount;

         }

        if (details.type === "chadhava") {
            const CHADHAVA_PRICE = 1500;

            details.price = CHADHAVA_PRICE;
            details.revenue = CHADHAVA_PRICE;
        }

        if(details.type === "astro"){
            const ASTRO_PRICE = 501;
            if(details.bookingDetails?.duration == 30){
                details.price = ASTRO_PRICE;
                details.revenue = ASTRO_PRICE;
            }else if(details.bookingDetails?.duration == 45){
                details.price = ASTRO_PRICE + 250;
                details.revenue = ASTRO_PRICE + 250;
            }else if(details.bookingDetails?.duration == 60){
                details.price = ASTRO_PRICE + 500;
                details.revenue = ASTRO_PRICE + 500;
            }else{
                 details.price = ASTRO_PRICE + 750;
                 details.revenue = ASTRO_PRICE + 750;
            }
        }
        // Explicitly carry over darshanType so it is always persisted at root level
        if (details.type === 'darshan' || details.type === 'temple') {
            const dt = details.darshanType || details.bookingDetails?.darshanType;
            if (dt === 'guided' || dt === 'full') {
                details.darshanType = dt;
            }
        }

        const newBooking = new Booking(details);
        console.log("[Booking] Creating booking — type:", details.type, "| darshanType:", details.darshanType, "| raw body darshanType:", req.body.darshanType);
        const savedBooking = await newBooking.save();
        console.log("[Booking] Saved — id:", savedBooking._id, "| darshanType:", savedBooking.darshanType);

        // Handle referral tracking
        if (req.body.referredBy) {
            incrementReferralCount(req.body.referredBy).catch(err => console.error("Referral count background update failed:", err));
        }

        // Send email notifications
        sendBookingConfirmation(savedBooking).catch(err => console.error("Email sending background task failed:", err));

        // Send WhatsApp notification
        const userWaNumber = savedBooking.userDetails?.whatsapp || savedBooking.userDetails?.mobile;
        if (userWaNumber) {
            const userName = savedBooking.userDetails?.name || "Devotee";
            const serviceName = savedBooking.serviceName || savedBooking.type || "Service";
            // Fire and forget
            sendBookingReceivedMessage(userWaNumber, userName, serviceName).catch(err => console.error("Failed to send WA message:", err));
        }

        // Send FCM push notification (if user exists and has push enabled)
        if (savedBooking.userDetails?.email) {
            (async () => {
                try {
                    console.log('[FCM Debug] Starting FCM block for email:', savedBooking.userDetails.email);
                    const User = require('../models/User');
                    console.log('[FCM Debug] User model loaded');
                    const fcmService = require('../services/fcmService');
                    console.log('[FCM Debug] FCM service loaded');
                    const user = await User.findOne({ email: savedBooking.userDetails.email.toLowerCase() });
                    console.log('[FCM Debug] User lookup result:', user ? user._id : 'NOT FOUND');
                    if (user) {
                        let notificationType = 'booking';
                        let entityId = savedBooking._id ? String(savedBooking._id) : '';
                        let title = '🙏 Booking In Process';
                        let body = `Your booking for ${savedBooking.serviceName || 'NamanDarshan services'} is in process. Our team will confirm it shortly.`;
                        const serviceName = savedBooking.serviceName || 'temple';

                        if (savedBooking.type === 'darshan') {
                            notificationType = 'darshan';
                            entityId = savedBooking.serviceId || String(savedBooking._id);
                            title = '🙏 Darshan Booking In Process';
                            body = `Your darshan booking at ${serviceName} is in process. We will confirm it shortly.`;
                        } else if (savedBooking.type === 'puja') {
                            notificationType = 'puja';
                            entityId = savedBooking.serviceId || String(savedBooking._id);
                            title = '🙏 Puja Booking In Process';
                            body = `Your puja booking for ${serviceName} is in process. Our team will confirm it shortly.`;
                        } else if (savedBooking.type === 'yatra') {
                            notificationType = 'yatra';
                            entityId = savedBooking.serviceId || String(savedBooking._id);
                            title = '🙏 Yatra Booking In Process';
                            body = `Your yatra package for ${serviceName} is in process. Our team will confirm it shortly.`;
                        } else if (savedBooking.type === 'prasadam') {
                            notificationType = 'prasadam';
                            entityId = savedBooking.serviceId || String(savedBooking._id);
                            title = '🙏 Prasadam Order In Process';
                            body = `Your prasadam order for ${serviceName} is in process. We will confirm it shortly.`;
                        } else if (savedBooking.type === 'temple') {
                            notificationType = 'temple';
                            entityId = savedBooking.serviceId || String(savedBooking._id);
                            title = '🙏 Temple Booking In Process';
                            body = `Your booking at ${serviceName} is in process. Our team will confirm it shortly.`;
                        }

                        await fcmService.sendToUser(
                            user._id,
                            {
                                title,
                                body,
                                type: notificationType,   // top-level → FCM data block
                                id: String(entityId)      // always a string
                            },
                            'pushEnabled'
                        );
                    }
                } catch (pushErr) {
                    console.error('[FCM Booking Notifier] Error:', pushErr.message);
                }
            })().catch(err => console.error('[FCM Booking Notifier] Unhandled error:', err));
        }

        // Emit real-time notification
        const io = req.app.get("io");
        if (io) {
            io.emit("new_lead", {
                type: "Booking",
                recordType: "booking",
                id: savedBooking._id,
                name: savedBooking.userDetails?.name || "Unknown",
                service: savedBooking.serviceName || savedBooking.type || "Booking",
                location: savedBooking.templeDetails?.name || "Online",
                timestamp: savedBooking.createdAt || new Date()
            });
        }

        res.status(201).json(savedBooking);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get bookings for a specific user (My Trips)
router.get('/user/:email', async (req, res) => {
    try {
        const { email } = req.params;
        if (!email) {
            return res.status(400).json({ error: "Email is required" });
        }

        const bookings = await Booking.find({
            $or: [
                { 'userDetails.email': email },
                { customerEmail: email }
            ]
        }).sort({ createdAt: -1 });
        res.json(bookings);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get all bookings (Admin only)
router.get('/', async (req, res) => {
    try {
        // Fallback for query param (backward compatibility if needed)
        const { email } = req.query;
        if (email) {
            const bookings = await Booking.find({
                $or: [
                    { 'userDetails.email': email },
                    { customerEmail: email }
                ]
            }).sort({ createdAt: -1 });
            return res.json(bookings);
        }

        const bookings = await Booking.find().sort({ createdAt: -1 });
        res.json(bookings);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Send Feedback Notification
router.post('/:id/send-feedback', async (req, res) => {
    try {
        const lead = await Booking.findById(req.params.id);
        if (!lead) return res.status(404).json({ success: false, message: 'Booking not found' });

        const userName = lead.userDetails?.name || "Devotee";
        const serviceName = lead.serviceName || lead.type || "Service";
        const userWaNumber = lead.userDetails?.whatsapp || lead.userDetails?.mobile;
        const userEmail = lead.userDetails?.email;

        if (userEmail) sendFeedbackEmail(userEmail, userName, serviceName).catch(err => console.error(err));
        if (userWaNumber) sendFeedbackMessage(userWaNumber, userName, serviceName).catch(err => console.error(err));

        res.json({ success: true, message: 'Feedback notification sent' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error sending feedback' });
    }
});

// --- Consultation Session Endpoints ---
const { randomUUID } = require("crypto");
const PanditProfile = require('../models/PanditProfile');
const { notifyPanditBookingRequest } = require("../services/panditRequestNotifications");
const { readAuthSession, recordWalletSpendForSession } = require("../middleware/auth-consultation");
const { getWalletDebitAmount, shouldDebitWalletForBooking } = require("../utils/bookingBilling");
const {
  PANDIT_JOIN_GRACE_MS,
  autoEndIfPanditNoShow,
  clearPanditJoinTimeout,
  schedulePanditJoinTimeout,
} = require("../services/consultationAutoEnd");
const { getVerifiedWalletBalance } = require("../services/walletIntegrity");

const signalTypes = new Set(["ready", "offer", "answer", "candidate", "leave"]);

function normalizeFeedbackRating(value) {
  const rating = Number(value);
  if (!Number.isFinite(rating) || rating < 1 || rating > 5) return null;
  return Math.round(rating);
}

function roundRating(value) {
  return Math.round(Number(value || 0) * 10) / 10;
}

function getPanditProfileLookup(astrologerId) {
  const id = String(astrologerId || "").trim();
  if (!id) return [];

  const lookup = [{ email: id.toLowerCase() }];
  if (mongoose.Types.ObjectId.isValid(id)) {
    lookup.push({ _id: id }, { userId: id });
  }

  return lookup;
}

async function applyPanditRatingFromBooking(booking, previousRating, nextRating) {
  const lookup = getPanditProfileLookup(booking.astrologerId);
  if (!lookup.length) return null;

  const profile = await PanditProfile.findOne({ $or: lookup });
  if (!profile) return null;

  const currentCount = Math.max(0, Number(profile.ratingCount || 0));
  const storedTotal = Number(profile.ratingTotal);
  const currentTotal =
    Number.isFinite(storedTotal) && storedTotal > 0
      ? storedTotal
      : Math.max(0, Number(profile.rating || 0) * currentCount);
  const hasPreviousRating =
    Number.isFinite(previousRating) && previousRating >= 1 && previousRating <= 5 && currentCount > 0;
  const nextCount = hasPreviousRating ? currentCount : currentCount + 1;
  const nextTotal = Math.max(0, currentTotal - (hasPreviousRating ? previousRating : 0) + nextRating);

  profile.ratingCount = nextCount;
  profile.ratingTotal = nextTotal;
  profile.rating = nextCount > 0 ? roundRating(nextTotal / nextCount) : 0;
  await profile.save();

  return {
    rating: profile.rating,
    ratingCount: profile.ratingCount,
  };
}

async function getAstrologerForSession(req, session) {
  if (!session) return null;
  const id = String(session.id || "").trim();
  const email = String(session.email || "").trim().toLowerCase();

  const profileLookup = [];
  if (email) profileLookup.push({ email });
  if (id) profileLookup.push({ email: id.toLowerCase() });
  if (mongoose.Types.ObjectId.isValid(id)) {
    profileLookup.push({ _id: id }, { userId: id });
  }

  if (profileLookup.length === 0) return null;

  const profile = await PanditProfile.findOne({ $or: profileLookup }).lean();
  if (profile) {
    return {
      id: String(profile.userId || profile._id),
      name: profile.displayName,
      email: profile.email,
      modes: profile.modes?.length ? profile.modes : ["chat", "call"],
      pricePerMinute: Number(profile.pricePerMinute || 0),
      status: profile.status || "online",
      avatar: profile.avatar || "",
    };
  }

  return null;
}

function toDate(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function toIso(value) {
  return toDate(value)?.toISOString() || value || null;
}

function sessionStartedAt(booking) {
  return toDate(booking.sessionStartedAt) || toDate(booking.paidAt) || toDate(booking.createdAt) || new Date();
}

function sessionEndsAt(booking) {
  const startedAt = sessionStartedAt(booking);
  const explicitEnd = toDate(booking.sessionEndsAt);

  if (explicitEnd) return explicitEnd;

  const durationMs = Math.max(1, Number(booking.durationMinutes) || 5) * 60 * 1000;
  return new Date(startedAt.getTime() + durationMs);
}

function sessionSnapshot(booking) {
  const startedAt = sessionStartedAt(booking);
  const endsAt = sessionEndsAt(booking);
  const remainingSeconds = Math.max(0, Math.ceil((endsAt.getTime() - Date.now()) / 1000));
  const status = booking.status === "completed" || remainingSeconds <= 0 ? "completed" : "active";
  const panditJoinedAt = toDate(booking.panditJoinedAt);
  const autoEndAt = new Date(startedAt.getTime() + PANDIT_JOIN_GRACE_MS);

  return {
    startedAt: startedAt.toISOString(),
    endsAt: endsAt.toISOString(),
    autoEndAt: panditJoinedAt || status === "completed" ? null : autoEndAt.toISOString(),
    panditJoinedAt: panditJoinedAt?.toISOString() || null,
    waitingForPandit: !panditJoinedAt && status !== "completed",
    remainingSeconds,
    durationMinutes: Math.max(1, Number(booking.durationMinutes) || 5),
    status,
    isFreeSession: Boolean(booking.isFreeSession),
    freeMinutes: Number(booking.freeMinutes || (booking.isFreeSession ? 5 : 0))
  };
}

function toSerializableBooking(booking) {
  const item = typeof booking?.toObject === "function" ? booking.toObject() : booking;
  const session = sessionSnapshot(item);

  return {
    bookingId: item.bookingId,
    astrologerId: item.astrologerId,
    astrologerName: item.astrologerName,
    customerId: item.customerId,
    customerEmail: item.customerEmail,
    customerName: item.customerName,
    concern: item.concern,
    mode: item.mode,
    durationMinutes: item.durationMinutes,
    bookingFee: item.bookingFee,
    amountPaid: item.amountPaid,
    currency: item.currency,
    paymentStatus: item.paymentStatus,
    razorpayOrderId: item.razorpayOrderId,
    razorpayPaymentId: item.razorpayPaymentId,
    paidAt: toIso(item.paidAt),
    sessionStartedAt: toIso(item.sessionStartedAt) || session.startedAt,
    sessionEndsAt: toIso(item.sessionEndsAt) || session.endsAt,
    panditJoinedAt: toIso(item.panditJoinedAt),
    endedReason: item.endedReason || "",
    autoEndedAt: toIso(item.autoEndedAt),
    birthDate: item.birthDate,
    birthTime: item.birthTime,
    place: item.place,
    etaMinutes: item.etaMinutes,
    status: session.status,
    devoteeRating: item.devoteeRating || null,
    devoteeFeedback: item.devoteeFeedback || "",
    devoteeRatedAt: toIso(item.devoteeRatedAt),
    createdAt: toIso(item.createdAt),
    updatedAt: toIso(item.updatedAt),
    isFreeSession: Boolean(item.isFreeSession),
    freeMinutes: Number(item.freeMinutes || (item.isFreeSession ? 5 : 0))
  };
}

function toSerializableMessage(message) {
  return {
    id: message.id,
    senderId: message.senderId,
    senderRole: message.senderRole,
    senderName: message.senderName,
    body: message.body,
    createdAt: toIso(message.createdAt)
  };
}

function toSerializableSignal(signal) {
  return {
    id: signal.id,
    senderRole: signal.senderRole,
    type: signal.type,
    data: signal.data,
    createdAt: toIso(signal.createdAt)
  };
}

async function findBooking(req, bookingId) {
  return Booking.findOne({ bookingId });
}

async function readParticipant(req, res, booking) {
  const session = readAuthSession(req);

  if (!session) {
    res.status(401).json({ message: "Sign in to join this booking session." });
    return null;
  }

  const isPractitionerRole = ["astrologer", "pandit"].includes(String(session.role || "").toLowerCase());
  const isAstrologerDesk = ["admin", "manager"].includes(session.role);

  let isAssignedAstrologer = isPractitionerRole || isAstrologerDesk;

  if (!isAssignedAstrologer && booking.astrologerId) {
    const panditLookup = [];
    if (session.email) panditLookup.push({ email: session.email.toLowerCase() });
    if (session.id && mongoose.Types.ObjectId.isValid(session.id)) {
      panditLookup.push({ _id: session.id }, { userId: session.id });
    }
    
    if (panditLookup.length > 0) {
      const matchedProfile = await PanditProfile.findOne({
        _id: booking.astrologerId,
        $or: panditLookup
      }).lean();
      if (matchedProfile) {
        isAssignedAstrologer = true;
      }
    }
  }

  if (!isAssignedAstrologer) {
    const astrologerProfile = await getAstrologerForSession(req, session);
    if (
      astrologerProfile &&
      (String(astrologerProfile.id) === String(booking.astrologerId) ||
        (session.email && astrologerProfile.email && session.email.toLowerCase() === astrologerProfile.email.toLowerCase()))
    ) {
      isAssignedAstrologer = true;
    }
  }

  const isCustomer =
    !isAssignedAstrologer &&
    (!booking.customerEmail ||
      (session.email && booking.customerEmail.toLowerCase() === String(session.email).toLowerCase()) ||
      (booking.customerId && String(booking.customerId) === String(session.id)));

  if (!isCustomer && !isAssignedAstrologer && !isAstrologerDesk) {
    res.status(403).json({ message: "This booking session belongs to another account." });
    return null;
  }

  return {
    ...session,
    participantRole: (isAssignedAstrologer || isAstrologerDesk) ? "astrologer" : "customer"
  };
}

function ensureSessionFields(booking) {
  const startedAt = sessionStartedAt(booking);
  const endsAt = sessionEndsAt(booking);

  if (!booking.sessionStartedAt) booking.sessionStartedAt = startedAt;
  if (!booking.sessionEndsAt) booking.sessionEndsAt = endsAt;
  if (!Array.isArray(booking.chatMessages)) booking.chatMessages = [];
  if (!Array.isArray(booking.callSignals)) booking.callSignals = [];
}

async function ensureWalletHasBalance(req, session, res) {
  if (!session?.id) {
    res.status(401).json({ message: 'Sign in to access consultation sessions.' });
    return false;
  }

  const { balance } = await getVerifiedWalletBalance(session.id);

  if (!Number.isFinite(balance) || balance <= 0) {
    res.status(403).json({ message: 'Add money to your wallet to start this consultation.' });
    return false;
  }

  return true;
}

async function saveBooking(req, booking) {
  booking.updatedAt = new Date();
  if (typeof booking.save === "function") {
    await booking.save();
  }
  return booking;
}

async function syncExpiredSession(req, booking) {
  ensureSessionFields(booking);

  const noShowResult = await autoEndIfPanditNoShow(req, booking);
  if (noShowResult.ended) {
    return sessionSnapshot(booking);
  }

  const snapshot = sessionSnapshot(booking);
  if (snapshot.status === "completed" && booking.status !== "completed") {
    booking.status = "completed";
    await saveBooking(req, booking);
  }

  if (snapshot.status === "completed") {
    clearPanditJoinTimeout(booking.bookingId);
  }

  if (snapshot.status === "completed" && shouldDebitWalletForBooking(booking, sessionEndsAt(booking))) {
    await finalizeCompletedSession(req, booking);
  }

  return snapshot;
}

async function finalizeCompletedSession(req, booking) {
  if (!booking) return null;

  const endedAt = toDate(booking.sessionEndsAt) || new Date();
  const debitAmount = getWalletDebitAmount(booking, endedAt);
  if (!shouldDebitWalletForBooking(booking, endedAt)) {
    return null;
  }

  try {
    // 1. Debit the customer's wallet
    const spendResult = await recordWalletSpendForSession(req, {
      id: booking.customerId,
      email: booking.customerEmail,
      role: 'user'
    }, debitAmount);

    booking.walletDebitedAmount =
      Number.isFinite(Number(spendResult.amountDebited)) ? Number(spendResult.amountDebited) : debitAmount;
    booking.walletDebitedAt = new Date();
    await saveBooking(req, booking);

    // 2. Dual-Deduction: Debit Pandit (astrologer) 20% platform service fee
    const sessionStartedAt = booking.sessionStartedAt ? new Date(booking.sessionStartedAt) : null;
    if (sessionStartedAt && !Number.isNaN(sessionStartedAt.getTime()) && booking.endedReason !== 'pandit_no_show') {
      const durationMinutes = Number(booking.durationMinutes || 0);
      const elapsedMinutes = Math.max(1, Math.ceil((endedAt.getTime() - sessionStartedAt.getTime()) / (60 * 1000)));
      const actualMinutes = Math.min(elapsedMinutes, durationMinutes);

      const pricePerMinute = Number(booking.pricePerMinute || 0);
      const panditDebitAmount = Math.round(actualMinutes * (pricePerMinute * 0.20) * 100) / 100;

      if (panditDebitAmount > 0) {
        console.log(`[Dual-Deduction] Finalizing session ${booking.bookingId}. Debiting Pandit ${booking.astrologerId} platform fee: ${panditDebitAmount}`);
        const { debitWallet } = require("../services/walletIntegrity");
        await debitWallet({
          userId: booking.astrologerId,
          amount: panditDebitAmount,
          source: 'consultation-fee',
          sourceId: booking.bookingId,
          description: `Platform service fee (20% of ${pricePerMinute}/min) for session ${booking.bookingId}`
        });
      }
    }

    return spendResult;
  } catch (error) {
    console.error('[bookings] Failed to debit wallet for completed session:', error);
    return null;
  }
}

async function buildSessionPayload(req, booking, participant) {
  const session = await syncExpiredSession(req, booking);
  const item = typeof booking?.toObject === "function" ? booking.toObject() : booking;

  return {
    booking: toSerializableBooking(item),
    participant: {
      role: participant.participantRole,
      name: participant.name,
      email: participant.email
    },
    session,
    messages: (item.chatMessages || []).map(toSerializableMessage)
  };
}

router.get("/:bookingId/session", async (req, res, next) => {
  try {
    const booking = await findBooking(req, req.params.bookingId);

    if (!booking) {
      return res.status(404).json({ message: "Booking was not found." });
    }

    const participant = await readParticipant(req, res, booking);
    if (!participant) return;

    res.json(await buildSessionPayload(req, booking, participant));
  } catch (error) {
    next(error);
  }
});

router.post("/:bookingId/join", async (req, res, next) => {
  try {
    const booking = await findBooking(req, req.params.bookingId);

    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking was not found." });
    }

    const participant = await readParticipant(req, res, booking);
    if (!participant) return;

    if (participant.participantRole !== "astrologer") {
      return res.status(403).json({ success: false, message: "Only the assigned pandit can join this session." });
    }

    ensureSessionFields(booking);

    const noShowResult = await autoEndIfPanditNoShow(req, booking);
    if (noShowResult.ended) {
      return res.status(409).json({
        success: false,
        message: "This session has already ended because the pandit did not join within 1 minute.",
        booking: toSerializableBooking(booking),
        session: sessionSnapshot(booking),
      });
    }

    const session = sessionSnapshot(booking);
    if (session.status === "completed") {
      clearPanditJoinTimeout(booking.bookingId);
      return res.status(409).json({
        success: false,
        message: "This session has already ended.",
        booking: toSerializableBooking(booking),
        session,
      });
    }

    if (!booking.panditJoinedAt) {
      booking.panditJoinedAt = new Date();
    }
    booking.status = booking.status === "confirmed" ? "active" : booking.status;
    await saveBooking(req, booking);
    clearPanditJoinTimeout(booking.bookingId);

    const io = req.app.get("io");
    io?.to(booking.bookingId).emit("consultation:pandit-joined", {
      bookingId: booking.bookingId,
      roomId: booking.bookingId,
      mode: booking.mode,
      panditJoinedAt: toIso(booking.panditJoinedAt),
    });

    res.json({
      success: true,
      message: "Pandit joined this consultation.",
      booking: toSerializableBooking(booking),
      session: sessionSnapshot(booking),
      messages: (booking.chatMessages || []).map(toSerializableMessage),
    });
  } catch (error) {
    next(error);
  }
});

router.post("/finalize", async (req, res, next) => {
  try {
    const session = readAuthSession(req);

    if (!session) {
      return res.status(401).json({ message: "Sign in to finalize this consultation session." });
    }

    const booking = await Booking.findOne({
      customerId: session.id,
      mode: { $in: ["chat", "call"] },
      status: { $ne: "completed" }
    }).sort({ createdAt: -1 });

    if (!booking) {
      return res.status(404).json({ message: "No active consultation session was found." });
    }

    const participant = await readParticipant(req, res, booking);
    if (!participant) return;

    ensureSessionFields(booking);
    if (booking.status !== "completed" || !booking.sessionEndsAt) {
      booking.sessionEndsAt = new Date();
    }
    booking.status = "completed";
    await saveBooking(req, booking);
    clearPanditJoinTimeout(booking.bookingId);

    const spendResult = await finalizeCompletedSession(req, booking);
    const debitAmount =
      booking.walletDebitedAmount || getWalletDebitAmount(booking, toDate(booking.sessionEndsAt) || new Date());

    res.json({
      message: "Consultation session finalized.",
      session: sessionSnapshot(booking),
      debitAmount,
      walletDebitedAmount: booking.walletDebitedAmount || null,
      walletDebitedAt: booking.walletDebitedAt || null,
      amountDebited: spendResult?.amountDebited ?? booking.walletDebitedAmount ?? null,
      wallet: spendResult?.wallet || spendResult || null
    });
  } catch (error) {
    next(error);
  }
});

router.post("/:bookingId/finalize", async (req, res, next) => {
  try {
    const booking = await findBooking(req, req.params.bookingId);

    if (!booking) {
      return res.status(404).json({ message: "Booking was not found." });
    }

    const participant = await readParticipant(req, res, booking);
    if (!participant) return;

    ensureSessionFields(booking);
    if (booking.status !== "completed" || !booking.sessionEndsAt) {
      booking.sessionEndsAt = new Date();
    }
    booking.status = "completed";
    await saveBooking(req, booking);
    clearPanditJoinTimeout(booking.bookingId);

    const spendResult = await finalizeCompletedSession(req, booking);
    const debitAmount =
      booking.walletDebitedAmount || getWalletDebitAmount(booking, toDate(booking.sessionEndsAt) || new Date());

    // Emit socket notifications to end session on both sides
    const io = req.app.get("io");
    if (io) {
      io.to(booking.bookingId).emit("consultation:ended", {
        bookingId: booking.bookingId,
        message: "The consultation has been ended."
      });
      io.to(booking.bookingId).emit("call:end", {
        bookingId: booking.bookingId,
        message: "The call has ended."
      });
    }

    res.json({
      message: "Consultation session finalized.",
      session: sessionSnapshot(booking),
      debitAmount,
      walletDebitedAmount: booking.walletDebitedAmount || null,
      walletDebitedAt: booking.walletDebitedAt || null,
      amountDebited: spendResult?.amountDebited ?? booking.walletDebitedAmount ?? null,
      wallet: spendResult?.wallet || spendResult || null
    });
  } catch (error) {
    next(error);
  }
});

router.post("/:bookingId/feedback", async (req, res, next) => {
  try {
    const booking = await findBooking(req, req.params.bookingId);

    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking was not found." });
    }

    const participant = await readParticipant(req, res, booking);
    if (!participant) return;

    if (participant.participantRole !== "customer") {
      return res.status(403).json({ success: false, message: "Only devotees can rate a consultation." });
    }

    const rating = normalizeFeedbackRating(req.body.rating);
    if (!rating) {
      return res.status(400).json({ success: false, message: "Select a rating from 1 to 5." });
    }

    const comment = String(req.body.comment || req.body.feedback || "").trim().slice(0, 1000);
    const previousRating = Number(booking.devoteeRating);

    ensureSessionFields(booking);
    if (booking.status !== "completed") {
      booking.sessionEndsAt = new Date();
      booking.status = "completed";
      await saveBooking(req, booking);
      await finalizeCompletedSession(req, booking);
    }

    booking.devoteeRating = rating;
    booking.devoteeFeedback = comment;
    booking.devoteeRatedAt = new Date();
    await saveBooking(req, booking);

    const profileRating = await applyPanditRatingFromBooking(booking, previousRating, rating);

    res.json({
      success: true,
      message: "Thanks for rating your consultation.",
      feedback: {
        rating: booking.devoteeRating,
        comment: booking.devoteeFeedback,
        ratedAt: toIso(booking.devoteeRatedAt),
      },
      profile: profileRating,
    });
  } catch (error) {
    next(error);
  }
});

router.post("/:bookingId/messages", async (req, res, next) => {
  try {
    const booking = await findBooking(req, req.params.bookingId);

    if (!booking) {
      return res.status(404).json({ message: "Booking was not found." });
    }

    const participant = await readParticipant(req, res, booking);
    if (!participant) return;

    const canProceed = await ensureWalletHasBalance(req, participant, res);
    if (!canProceed) {
      return;
    }

    if (booking.mode !== "chat") {
      return res.status(400).json({ message: "Messages are only available for chat sessions." });
    }

    const session = await syncExpiredSession(req, booking);
    if (session.status === "completed") {
      return res.status(403).json({ message: "This chat session has ended." });
    }

    const body = String(req.body.body || "").trim();

    if (!body) {
      return res.status(400).json({ message: "Enter a message to send." });
    }

    if (body.length > 1000) {
      return res.status(400).json({ message: "Messages must be 1000 characters or fewer." });
    }

    const message = {
      id: randomUUID(),
      senderId: participant.id,
      senderRole: participant.participantRole,
      senderName: participant.name,
      body,
      createdAt: new Date()
    };

    booking.chatMessages = [...(booking.chatMessages || []), message].slice(-150);
    await saveBooking(req, booking);

    res.status(201).json(await buildSessionPayload(req, booking, participant));
  } catch (error) {
    next(error);
  }
});

router.get("/:bookingId/signals", async (req, res, next) => {
  try {
    const booking = await findBooking(req, req.params.bookingId);

    if (!booking) {
      return res.status(404).json({ message: "Booking was not found." });
    }

    const participant = await readParticipant(req, res, booking);
    if (!participant) return;

    const canProceed = await ensureWalletHasBalance(req, participant, res);
    if (!canProceed) {
      return;
    }

    if (booking.mode !== "call") {
      return res.status(400).json({ message: "Call signaling is only available for call sessions." });
    }

    const session = await syncExpiredSession(req, booking);

    const item = typeof booking?.toObject === "function" ? booking.toObject() : booking;

    res.json({
      session,
      signals: (item.callSignals || []).map(toSerializableSignal)
    });
  } catch (error) {
    next(error);
  }
});

router.post("/:bookingId/signals", async (req, res, next) => {
  try {
    const booking = await findBooking(req, req.params.bookingId);

    if (!booking) {
      return res.status(404).json({ message: "Booking was not found." });
    }

    const participant = await readParticipant(req, res, booking);
    if (!participant) return;

    const canProceed = await ensureWalletHasBalance(req, participant, res);
    if (!canProceed) {
      return;
    }

    if (booking.mode !== "call") {
      return res.status(400).json({ message: "Call signaling is only available for call sessions." });
    }

    const session = await syncExpiredSession(req, booking);
    if (session.status === "completed") {
      return res.status(403).json({ message: "This call session has ended." });
    }

    const type = String(req.body.type || "").trim();

    if (!signalTypes.has(type)) {
      return res.status(400).json({ message: "Unsupported call signal type." });
    }

    const signal = {
      id: randomUUID(),
      senderRole: participant.senderRole || participant.participantRole,
      type,
      data: req.body.data || null,
      createdAt: new Date()
    };

    booking.callSignals = [...(booking.callSignals || []), signal].slice(-200);
    await saveBooking(req, booking);

    res.status(201).json({
      signal: toSerializableSignal(signal),
      session: sessionSnapshot(booking)
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

