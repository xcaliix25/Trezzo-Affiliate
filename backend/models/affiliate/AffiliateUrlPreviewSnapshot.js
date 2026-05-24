import mongoose from "mongoose";

const { Schema } = mongoose;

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

const AffiliateUrlPreviewSnapshotSchema = new Schema(
  {
    sourceUrl: {
      ...urlField,
      required: true,
      index: true,
    },
    sourceUrlHash: {
      type: String,
      trim: true,
      maxlength: 128,
      required: true,
      unique: true,
      index: true,
    },

    finalUrl: urlField,
    finalUrlHash: {
      type: String,
      trim: true,
      maxlength: 128,
      default: "",
      index: true,
    },

    merchantDomain: shortString(240, ""),
    title: shortString(180, ""),
    description: {
      type: String,
      trim: true,
      maxlength: 4000,
      default: "",
    },

    imageUrl: urlField,
    gallery: {
      type: [String],
      default: [],
    },

    kind: {
      type: String,
      enum: [
        "product",
        "vehicle",
        "article",
        "promo",
        "store",
        "blocked",
        "unknown",
      ],
      default: "unknown",
      index: true,
    },

    extractionMode: {
      type: String,
      enum: [
        "html_meta",
        "jsonld",
        "inline_json",
        "app_state",
        "rendered",
        "blocked",
        "fallback",
        "unknown",
      ],
      default: "unknown",
      index: true,
    },

    status: {
      type: String,
      enum: ["READY", "BLOCKED", "ERROR"],
      default: "READY",
      index: true,
    },

    blockedReason: shortString(120, ""),
    confidence: {
      type: Number,
      default: 0,
      min: 0,
      max: 1,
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
    currency: {
      type: String,
      trim: true,
      uppercase: true,
      maxlength: 12,
      default: "",
    },

    brand: shortString(120, ""),
    model: shortString(160, ""),
    availability: shortString(120, ""),

    rawSignals: {
      type: [String],
      default: [],
    },

    fetchMeta: {
      httpStatus: { type: Number, default: 0 },
      contentType: shortString(200, ""),
      contentLength: { type: Number, default: 0, min: 0 },
      fetchedAt: { type: Date, default: Date.now, index: true },
      lastUsedAt: { type: Date, default: Date.now, index: true },
      hitCount: { type: Number, default: 0, min: 0 },
    },

    expiresAt: {
      type: Date,
      required: true,
      index: true,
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

AffiliateUrlPreviewSnapshotSchema.index(
  { merchantDomain: 1, status: 1, updatedAt: -1 },
  { name: "merchant_status_updatedAt" },
);

AffiliateUrlPreviewSnapshotSchema.index(
  { kind: 1, extractionMode: 1, updatedAt: -1 },
  { name: "kind_mode_updatedAt" },
);

AffiliateUrlPreviewSnapshotSchema.index(
  { "fetchMeta.lastUsedAt": -1 },
  { name: "lastUsedAt_desc" },
);

AffiliateUrlPreviewSnapshotSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0, name: "ttl_expiresAt" },
);

const AffiliateUrlPreviewSnapshot = mongoose.model(
  "AffiliateUrlPreviewSnapshot",
  AffiliateUrlPreviewSnapshotSchema,
);

export default AffiliateUrlPreviewSnapshot;
