const mongoose = require("mongoose");

const PanditPayoutSchema = new mongoose.Schema(
  {
    payoutId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    panditId: {
      type: String,
      required: true,
      index: true,
    },
    panditName: {
      type: String,
      default: "",
    },
    amount: {
      type: Number,
      required: true,
      min: 1,
    },
    paymentMethod: {
      type: String,
      enum: ["upi", "bank_transfer", "imps", "neft", "cash", "other"],
      default: "bank_transfer",
    },
    referenceId: {
      type: String,
      default: "",
    },
    notes: {
      type: String,
      default: "",
    },
    paidBy: {
      type: String,
      default: "Admin",
    },
    paidAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

PanditPayoutSchema.index({ panditId: 1, paidAt: -1 });

module.exports = PanditPayoutSchema;
