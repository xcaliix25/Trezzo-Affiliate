// backend/models/affiliate/AffiliateCommission.js
// ----------------------------------------------------
// Konkrétní provize za objednávku / členství / digitál.
// ----------------------------------------------------

import mongoose from "mongoose";

const { Schema } = mongoose;

const AffiliateCommissionSchema = new Schema(
  {
    affiliateProfile: {
      type: Schema.Types.ObjectId,
      ref: "AffiliateProfile",
      required: true,
      index: true,
    },
    code: {
      type: String,
      required: true,
      index: true,
    },
    affiliateUser: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Kdo nakoupil
    buyerUser: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    // Odkud provize pochází
    sourceType: {
      type: String,
      enum: [
        "ORDER",
        "MEMBERSHIP",
        "DIGITAL",
        "OTHER",
        "AFFILIATE_SOCIAL_ORDER",
        "AFFILIATE_SOCIAL_CLICK_BONUS",
        "AFFILIATE_SOCIAL_MANUAL",
        "AFFILIATE_SOCIAL_PAYOUT",
      ],
      required: true,
    },
    sourceId: {
      type: Schema.Types.ObjectId,
      refPath: "sourceModel",
      default: null,
    },
    sourceModel: {
      type: String,
      default: null,
      // např. 'Order' / 'Membership' / 'DigitalOrder'
    },

    grossAmount: {
      type: Number,
      required: true,
    },
    commissionRate: {
      type: Number,
      required: true,
    },
    commissionAmount: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      default: "CZK",
    },

    // Stav provize
    status: {
      type: String,
      enum: ["PENDING", "APPROVED", "PAID", "CANCELLED"],
      default: "PENDING",
      index: true,
    },
    paidAt: {
      type: Date,
      default: null,
    },

    meta: {
      type: Object,
      default: {},
    },
  },
  {
    timestamps: true,
  },
);

AffiliateCommissionSchema.index({ status: 1, createdAt: -1 });
AffiliateCommissionSchema.index({ affiliateUser: 1, createdAt: -1 });

const AffiliateCommission = mongoose.model(
  "AffiliateCommission",
  AffiliateCommissionSchema,
);
export default AffiliateCommission;
