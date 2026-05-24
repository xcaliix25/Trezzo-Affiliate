import mongoose from "mongoose";

const { Schema } = mongoose;

const AFFILIATE_SOCIAL_POST_TYPES = [
  "AFFILIATE_SOCIAL_MANUAL",
  "AFFILIATE_SOCIAL_ORDER",
  "AFFILIATE_SOCIAL_CLICK",
  "FLASH_DEAL",
  "DEALER_OFFER",
  "PRODUCT_DROP",
  "PROMO",
];

const AFFILIATE_SOCIAL_POST_STATUS = [
  "DRAFT",
  "PUBLISHED",
  "ARCHIVED",
  "DISABLED",
];

const AFFILIATE_SOCIAL_POST_VISIBILITY = [
  "PUBLIC",
  "FOLLOWERS",
  "PRIVATE",
];

const urlField = {
  type: String,
  trim: true,
  maxlength: 1000,
  default: "",
};

const shortString = (max, def = "") => ({
  type: String,
  trim: true,
  maxlength: max,
  default: def,
});

const AffiliateSocialPostSchema = new Schema(
  {
    // ---- ownership / SSoT binding ----
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    creatorId: {
      type: Schema.Types.ObjectId,
      ref: "Creator",
      default: null,
      index: true,
    },
    affiliateProfileId: {
      type: Schema.Types.ObjectId,
      ref: "AffiliateProfile",
      required: true,
      index: true,
    },
    affiliateCode: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      maxlength: 40,
      index: true,
    },

    // ---- author snapshot for feed rendering ----
    author: {
      creatorHandle: shortString(120, ""),
      creatorName: shortString(160, ""),
      avatarUrl: urlField,
    },

    // ---- feed / publishing state ----
    postType: {
      type: String,
      enum: AFFILIATE_SOCIAL_POST_TYPES,
      default: "AFFILIATE_SOCIAL_MANUAL",
      index: true,
    },
    status: {
      type: String,
      enum: AFFILIATE_SOCIAL_POST_STATUS,
      default: "DRAFT",
      index: true,
    },
    visibility: {
      type: String,
      enum: AFFILIATE_SOCIAL_POST_VISIBILITY,
      default: "PUBLIC",
      index: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    publishedAt: {
      type: Date,
      default: null,
      index: true,
    },
    archivedAt: {
      type: Date,
      default: null,
    },

    // ---- merchant / offer snapshot ----
    merchant: {
      merchantName: shortString(160, ""),
      merchantDomain: shortString(240, ""),
      sourcePlatform: shortString(120, ""),
      brand: shortString(120, ""),
      sellerLabel: shortString(160, ""),
      disclosureLabel: shortString(40, "Affiliate"),
    },

    // ---- product / content snapshot ----
    content: {
      title: shortString(180, ""),
      description: {
        type: String,
        trim: true,
        maxlength: 4000,
        default: "",
      },
      category: shortString(120, ""),
      imageUrl: urlField,
      gallery: {
        type: [String],
        default: [],
      },
      targetUrl: urlField,
      externalId: shortString(160, ""),
      sku: shortString(120, ""),
    },

    // ---- pricing / commission ----
    pricing: {
      currency: {
        type: String,
        trim: true,
        uppercase: true,
        enum: ["CZK", "EUR", "USD"],
        default: "CZK",
      },
      priceNow: {
        type: Number,
        default: null,
        min: 0,
      },
      priceWas: {
        type: Number,
        default: null,
        min: 0,
      },
      discountPercent: {
        type: Number,
        default: null,
        min: 0,
        max: 100,
      },
      commissionRate: {
        type: Number,
        default: null,
        min: 0,
        max: 1,
      },
      commissionLabel: shortString(80, ""),
    },

    // ---- feed stats ----
    stats: {
      impressions: { type: Number, default: 0, min: 0 },
      opens: { type: Number, default: 0, min: 0 },
      clicks: { type: Number, default: 0, min: 0 },
      conversions: { type: Number, default: 0, min: 0 },
      grossRevenue: { type: Number, default: 0, min: 0 },
      commissionRevenue: { type: Number, default: 0, min: 0 },
      saves: { type: Number, default: 0, min: 0 },
      shares: { type: Number, default: 0, min: 0 },
    },

    // ---- moderation / extensibility ----
    tags: {
      type: [String],
      default: [],
    },
    meta: {
      type: Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  },
);

// ---- indexes for SaaS social feed ----
AffiliateSocialPostSchema.index({ userId: 1, createdAt: -1 });
AffiliateSocialPostSchema.index({ creatorId: 1, createdAt: -1 });
AffiliateSocialPostSchema.index({ affiliateProfileId: 1, createdAt: -1 });
AffiliateSocialPostSchema.index({ affiliateCode: 1, createdAt: -1 });

AffiliateSocialPostSchema.index({
  status: 1,
  visibility: 1,
  isActive: 1,
  publishedAt: -1,
});

AffiliateSocialPostSchema.index({
  "merchant.merchantDomain": 1,
  status: 1,
  publishedAt: -1,
});

AffiliateSocialPostSchema.index({
  "content.category": 1,
  status: 1,
  publishedAt: -1,
});

AffiliateSocialPostSchema.index({
  "content.title": "text",
  "content.description": "text",
  "merchant.merchantName": "text",
  "merchant.brand": "text",
  "author.creatorName": "text",
});

const AffiliateSocialPost =
  mongoose.models.AffiliateSocialPost ||
  mongoose.model("AffiliateSocialPost", AffiliateSocialPostSchema);

export default AffiliateSocialPost;
