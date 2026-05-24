// backend/controllers/affiliate/affiliateController.js
// ----------------------------------------------------
// Affiliate logika:
// - uživatelský profil + dashboard,
// - tracking kliků,
// - registrace konverzí (objednávky, členství, digitál),
// - admin přehled partnerů a provizí.
// ----------------------------------------------------

import AffiliateProfile from '../../models/affiliate/AffiliateProfile.js'
import AffiliateClick from '../../models/affiliate/AffiliateClick.js'
import AffiliateCommission from '../../models/affiliate/AffiliateCommission.js'
import User from '../../models/User.js'

// Pokud máš vlastní error handler, klidně použij next(err).
// Tady vracím standardizované JSON odpovědi.

// Helper: získání IP adresy
import { ENV } from "../../env/ssotEnv.js";
function getIpAddress (req) {
  return (
    req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
    req.socket?.remoteAddress ||
    null
  )
}

// Helper: základní provizní sazba (fallback)
function getDefaultRate () {
  const envRate = Number(ENV.AFFILIATE_DEFAULT_RATE || 0.1)
  return Number.isFinite(envRate) ? envRate : 0.1
}

// ----------------------------------------------------
// 1) GET /api/affiliate/me/profile
// Vrátí nebo vytvoří affiliate profil pro přihlášeného.
// ----------------------------------------------------
export const getOrCreateMyAffiliateProfile = async (req, res, next) => {
  try {
    const userId = req.user._id

    let profile = await AffiliateProfile.findOne({ user: userId })

    if (!profile) {
      const code = await AffiliateProfile.generateUniqueCode()

      profile = await AffiliateProfile.create({
        user: userId,
        code,
        commissionRate: getDefaultRate()
      })
    }

    res.json({
      success: true,
      profile
    })
  } catch (err) {
    next(err)
  }
}

// ----------------------------------------------------
// 2) GET /api/affiliate/me/dashboard
// Detailní přehled pro AffiliateDashboard.vue
// ----------------------------------------------------
export const getMyAffiliateDashboard = async (req, res, next) => {
  try {
    const userId = req.user._id

    const profile = await AffiliateProfile.findOne({ user: userId }).lean()
    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Affiliate profil zatím neexistuje.'
      })
    }

    // Základní agregace provizí
    const commissions = await AffiliateCommission.find({
      affiliateUser: userId
    })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean()

    const totalPending = commissions
      .filter(c => c.status === 'PENDING')
      .reduce((sum, c) => sum + Number(c.commissionAmount || 0), 0)

    const totalApproved = commissions
      .filter(c => c.status === 'APPROVED')
      .reduce((sum, c) => sum + Number(c.commissionAmount || 0), 0)

    const totalPaid = commissions
      .filter(c => c.status === 'PAID')
      .reduce((sum, c) => sum + Number(c.commissionAmount || 0), 0)

    // Kliky za posledních 30 dní (pro graf)
    const since = new Date()
    since.setDate(since.getDate() - 30)

    const clicksTimeline = await AffiliateClick.aggregate([
      {
        $match: {
          affiliateProfile: profile._id,
          createdAt: { $gte: since }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      {
        $sort: {
          '_id.year': 1,
          '_id.month': 1,
          '_id.day': 1
        }
      }
    ])

    const commissionsTimeline = await AffiliateCommission.aggregate([
      {
        $match: {
          affiliateUser: userId,
          createdAt: { $gte: since }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' }
          },
          commissionAmount: { $sum: '$commissionAmount' }
        }
      },
      {
        $sort: {
          '_id.year': 1,
          '_id.month': 1,
          '_id.day': 1
        }
      }
    ])

    res.json({
      success: true,
      profile,
      stats: {
        // rychlé přehledové statistiky z profilu + spočtené
        totalClicks: profile.stats?.totalClicks || 0,
        totalUniqueClicks: profile.stats?.totalUniqueClicks || 0,
        totalLeads: profile.stats?.totalLeads || 0,
        totalOrders: profile.stats?.totalOrders || 0,
        totalRevenue: profile.stats?.totalRevenue || 0,
        totalCommission: profile.stats?.totalCommission || 0,
        currency: profile.stats?.currency || 'CZK',
        totalPending,
        totalApproved,
        totalPaid
      },
      recentCommissions: commissions,
      charts: {
        clicksTimeline,
        commissionsTimeline
      }
    })
  } catch (err) {
    next(err)
  }
}

// ----------------------------------------------------
// 3) GET /api/affiliate/track-click?ref=CODE
// Veřejný endpoint – loguje klik na affiliate link.
// ----------------------------------------------------
export const trackAffiliateClick = async (req, res, next) => {
  try {
    const { ref } = req.query
    if (!ref) {
      return res.status(400).json({
        success: false,
        message: 'Chybí parametr ref.'
      })
    }

    const profile = await AffiliateProfile.findOne({
      code: ref,
      status: 'ACTIVE'
    })

    if (!profile) {
      // Nevracíme 404, aby to neodhalovalo kódy – jen no-op.
      return res.json({ success: true, tracked: false })
    }

    const ip = getIpAddress(req)
    const userAgent = req.headers['user-agent'] || ''
    const landingUrl = `${req.protocol}://${req.get('host')}${req.originalUrl}`
    const referer = req.headers.referer || ''

    await AffiliateClick.create({
      affiliateProfile: profile._id,
      code: profile.code,
      user: req.user?._id || null, // pokud je přihlášený
      landingUrl,
      referer,
      userAgent,
      ipAddress: ip,
      sessionId: req.cookies?.sessionId || null
    })

    // Inkrementace agregovaných statistik
    await AffiliateProfile.updateOne(
      { _id: profile._id },
      {
        $inc: {
          'stats.totalClicks': 1
        }
      }
    )

    res.json({
      success: true,
      tracked: true
    })
  } catch (err) {
    next(err)
  }
}

// ----------------------------------------------------
// 4) POST /api/affiliate/register-conversion
// Volej z místa, kde máš potvrzenou platbu (ORDER /
// MEMBERSHIP / DIGITAL). Tohle endpoint si můžeš
// volat i interně z controlleru (přes service).
// ----------------------------------------------------
export const registerAffiliateConversion = async (req, res, next) => {
  try {
    const {
      affiliateCode,
      buyerUserId,
      sourceType, // 'ORDER' | 'MEMBERSHIP' | 'DIGITAL' | 'OTHER'
      sourceId,
      sourceModel,
      grossAmount,
      currency
    } = req.body

    if (!affiliateCode || !grossAmount || !sourceType) {
      return res.status(400).json({
        success: false,
        message: 'Chybí affiliateCode, grossAmount nebo sourceType.'
      })
    }

    const profile = await AffiliateProfile.findOne({
      code: affiliateCode,
      status: 'ACTIVE'
    })

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Affiliate profil pro daný kód nenalezen nebo není aktivní.'
      })
    }

    const affiliateUserId = profile.user
    const buyerUser = buyerUserId || null
    const rate =
      typeof profile.commissionRate === 'number'
        ? profile.commissionRate
        : getDefaultRate()

    const commissionAmount = Number(grossAmount) * rate
    const finalCurrency = currency || profile.stats?.currency || 'CZK'

    const commission = await AffiliateCommission.create({
      affiliateProfile: profile._id,
      code: profile.code,
      affiliateUser: affiliateUserId,
      buyerUser: buyerUser,
      sourceType,
      sourceId: sourceId || null,
      sourceModel: sourceModel || null,
      grossAmount,
      commissionRate: rate,
      commissionAmount,
      currency: finalCurrency,
      status: 'PENDING', // můžeš změnit na APPROVED rovnou po zaplacení
      meta: {}
    })

    // Zápis do agregovaných statistik
    await AffiliateProfile.updateOne(
      { _id: profile._id },
      {
        $inc: {
          'stats.totalOrders': 1,
          'stats.totalRevenue': Number(grossAmount),
          'stats.totalCommission': commissionAmount
        },
        $set: {
          'stats.currency': finalCurrency
        }
      }
    )

    // TODO: Tady můžeš volat svůj walletService, pokud chceš
    // hned připsat provizi jako PENDING/LOCKED:
    //
    // await creditAffiliateCommissionToWallet({
    //   userId: affiliateUserId,
    //   commissionId: commission._id,
    //   amount: commissionAmount,
    //   currency: finalCurrency
    // })

    res.status(201).json({
      success: true,
      commission
    })
  } catch (err) {
    next(err)
  }
}

// ----------------------------------------------------
// 5) ADMIN: GET /api/affiliate/admin/overview
// Souhrnný přehled pro AdminAffiliate.vue
// ----------------------------------------------------
export const getAdminAffiliateOverview = async (req, res, next) => {
  try {
    // Základní agregace provizí
    const totalByStatus = await AffiliateCommission.aggregate([
      {
        $group: {
          _id: '$status',
          total: { $sum: '$commissionAmount' },
          count: { $sum: 1 }
        }
      }
    ])

    const totals = {
      PENDING: { count: 0, total: 0 },
      APPROVED: { count: 0, total: 0 },
      PAID: { count: 0, total: 0 },
      CANCELLED: { count: 0, total: 0 }
    }

    for (const row of totalByStatus) {
      if (totals[row._id]) {
        totals[row._id].count = row.count
        totals[row._id].total = row.total
      }
    }

    // Počet affiliate partnerů
    const partnersCount = await AffiliateProfile.countDocuments()

    // Partneri s nejvyššími provizemi
    const topPartners = await AffiliateCommission.aggregate([
      {
        $group: {
          _id: '$affiliateUser',
          commissionTotal: { $sum: '$commissionAmount' },
          ordersCount: { $sum: 1 }
        }
      },
      { $sort: { commissionTotal: -1 } },
      { $limit: 10 }
    ])

    // Připojíme info o uživateli
    const topPartnerIds = topPartners.map(p => p._id)
    const usersMap = {}
    if (topPartnerIds.length > 0) {
      const users = await User.find({ _id: { $in: topPartnerIds } })
        .select('_id name email')
        .lean()
      for (const u of users) {
        usersMap[String(u._id)] = u
      }
    }

    const topPartnersWithUsers = topPartners.map(p => ({
      ...p,
      user: usersMap[String(p._id)] || null
    }))

    res.json({
      success: true,
      partnersCount,
      totals,
      topPartners: topPartnersWithUsers
    })
  } catch (err) {
    next(err)
  }
}

// ----------------------------------------------------
// 6) ADMIN: GET /api/affiliate/admin/partners
// Seznam affiliate profilů (search + pagination).
// ----------------------------------------------------
export const getAdminAffiliatePartners = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 20,
      status,
      search
    } = req.query

    const pageNum = Math.max(Number(page) || 1, 1)
    const pageSize = Math.min(Math.max(Number(limit) || 20, 1), 100)

    const filter = {}

    if (status) {
      filter.status = status
    }

    if (search) {
      // hledání v kódu
      filter.$or = [{ code: new RegExp(search, 'i') }]
    }

    const [items, total] = await Promise.all([
      AffiliateProfile.find(filter)
        .populate('user', 'name email')
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * pageSize)
        .limit(pageSize)
        .lean(),
      AffiliateProfile.countDocuments(filter)
    ])

    res.json({
      success: true,
      items,
      pagination: {
        page: pageNum,
        limit: pageSize,
        total,
        totalPages: Math.ceil(total / pageSize)
      }
    })
  } catch (err) {
    next(err)
  }
}

// ----------------------------------------------------
// 7) ADMIN: GET /api/affiliate/admin/commissions
// Seznam provizí (filtry + pagination).
// ----------------------------------------------------
export const getAdminAffiliateCommissions = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 50,
      status,
      sourceType,
      code
    } = req.query

    const pageNum = Math.max(Number(page) || 1, 1)
    const pageSize = Math.min(Math.max(Number(limit) || 50, 1), 200)

    const filter = {}
    if (status) filter.status = status
    if (sourceType) filter.sourceType = sourceType
    if (code) filter.code = code

    const [items, total] = await Promise.all([
      AffiliateCommission.find(filter)
        .populate('affiliateUser', 'name email')
        .populate('buyerUser', 'name email')
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * pageSize)
        .limit(pageSize)
        .lean(),
      AffiliateCommission.countDocuments(filter)
    ])

    res.json({
      success: true,
      items,
      pagination: {
        page: pageNum,
        limit: pageSize,
        total,
        totalPages: Math.ceil(total / pageSize)
      }
    })
  } catch (err) {
    next(err)
  }
}

// ----------------------------------------------------
// 8) ADMIN: PATCH /api/affiliate/admin/commissions/:id/status
// Změna stavu provize (např. APPROVED → PAID).
// ----------------------------------------------------
export const updateAffiliateCommissionStatus = async (req, res, next) => {
  try {
    const { id } = req.params
    const { status } = req.body

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Chybí status.'
      })
    }

    const allowed = ['PENDING', 'APPROVED', 'PAID', 'CANCELLED']
    if (!allowed.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Neplatný status.'
      })
    }

    const commission = await AffiliateCommission.findById(id)
    if (!commission) {
      return res.status(404).json({
        success: false,
        message: 'Provize nenalezena.'
      })
    }

    commission.status = status
    if (status === 'PAID' && !commission.paidAt) {
      commission.paidAt = new Date()
    }

    await commission.save()

    // TODO: pokud máš peněženku napojenou na status PAID,
    // tady můžeš propsat reálnou výplatu (např. wallet payout).

    res.json({
      success: true,
      commission
    })
  } catch (err) {
    next(err)
  }
}
