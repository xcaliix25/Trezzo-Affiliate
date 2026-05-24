// backend/models/affiliate/AffiliateProfile.js
// ----------------------------------------------------
// Základní affiliate profil uživatele (referral kód,
// sazba, agregované statistiky, stav).
// ----------------------------------------------------

import mongoose from 'mongoose'
import crypto from 'crypto'
import { ENV } from "../../env/ssotEnv.js";

const { Schema } = mongoose

const AffiliateProfileSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    code: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    // Defaultní provizní sazba – lze přepsat na úrovni uživatele
    commissionRate: {
      type: Number,
      default: () => {
        const envRate = Number(ENV.AFFILIATE_DEFAULT_RATE || 0.1)
        return Number.isFinite(envRate) ? envRate : 0.1
      },
      min: 0,
      max: 1
    },
    status: {
      type: String,
      enum: ['ACTIVE', 'PAUSED', 'BANNED'],
      default: 'ACTIVE',
      index: true
    },

    // Agregované statistiky (kvůli rychlému přehledu)
    stats: {
      totalClicks: { type: Number, default: 0 },
      totalUniqueClicks: { type: Number, default: 0 },
      totalLeads: { type: Number, default: 0 }, // např. registrace
      totalOrders: { type: Number, default: 0 },
      totalRevenue: { type: Number, default: 0 }, // obrat, z kterého se počítají provize
      totalCommission: { type: Number, default: 0 }, // kumulovaná provize
      currency: { type: String, default: 'CZK' }
    },

    // Volitelné poznámky / tagy pro admina
    note: { type: String, default: '' },
    tags: [{ type: String }]
  },
  {
    timestamps: true
  }
)

// ----------------------------------------------------
// Helper: generování unikátního affiliate kódu
// ----------------------------------------------------

AffiliateProfileSchema.statics.generateUniqueCode = async function () {
  const AffiliateProfile = this

  while (true) {
    const raw = crypto.randomBytes(4).toString('hex').toUpperCase() // např. "A3F1C9D0"
    const candidate = `TM${raw}` // např. "TMA3F1C9D0"

    const exists = await AffiliateProfile.findOne({ code: candidate }).lean()
    if (!exists) return candidate
  }
}

const AffiliateProfile = mongoose.model('AffiliateProfile', AffiliateProfileSchema)
export default AffiliateProfile
