// backend/models/affiliate/AffiliateClick.js
// ----------------------------------------------------
// Záznam kliknutí na affiliate link (pro statistiky).
// ----------------------------------------------------

import mongoose from 'mongoose'

const { Schema } = mongoose

const AffiliateClickSchema = new Schema(
  {
    affiliateProfile: {
      type: Schema.Types.ObjectId,
      ref: 'AffiliateProfile',
      required: true,
      index: true
    },
    code: {
      type: String,
      required: true,
      index: true
    },
    // Volitelně: user, pokud víme (přihlášený)
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    landingUrl: String,
    referer: String,
    userAgent: String,
    ipAddress: String,

    // sessionId / fingerprint / cokoliv navíc
    sessionId: String,
    meta: {
      type: Object,
      default: {}
    }
  },
  {
    timestamps: true
  }
)

AffiliateClickSchema.index({ code: 1, createdAt: -1 })

const AffiliateClick = mongoose.model('AffiliateClick', AffiliateClickSchema)
export default AffiliateClick
