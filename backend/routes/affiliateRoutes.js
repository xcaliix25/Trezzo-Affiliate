import express from "express";
import { requireAuth } from "../middleware/authMiddleware.js";
import { requireEntitlement } from "../middleware/monetizationSSoT.js";

import AffiliateProfile from "../models/affiliate/AffiliateProfile.js";
import AffiliateClick from "../models/affiliate/AffiliateClick.js";
import AffiliateCommission from "../models/affiliate/AffiliateCommission.js";
import AffiliateSocialPost from "../models/affiliate/AffiliateSocialPost.js";
import { creditWallet } from "../controllers/walletController.js";
import { resolveAffiliateUrlPreview } from "../services/affiliate/affiliateUrlPreviewService.js";

// ---------------------------
// Helpers
// ---------------------------
function pickIp(req) {
  return (
    (req.headers["x-forwarded-for"] || "").split(",")[0].trim() ||
    req.socket?.remoteAddress ||
    null
  );
}

function normalizeAffiliateCurrency(value) {
  const cur = String(value || "")
    .trim()
    .toUpperCase();

  if (!cur) return "";

  const aliases = {
    KČ: "CZK",
    KC: "CZK",
    Kč: "CZK",
    EURA: "EUR",
    EURO: "EUR",
    EUROS: "EUR",
    DOLLAR: "USD",
    DOLLARS: "USD",
  };

  const normalized = aliases[cur] || cur;

  const allowed = new Set([
    "CZK",
    "EUR",
    "USD",
    "GBP",
    "CHF",
    "PLN",
    "HUF",
    "RON",
    "SEK",
    "NOK",
    "DKK",
    "CAD",
    "AUD",
    "NZD",
    "JPY",
    "CNY",
    "AED",
  ]);

  return allowed.has(normalized) ? normalized : "";
}

function roundMoney(value) {
  return Math.round(Number(value || 0) * 100) / 100;
}

async function ensureMyAffiliateProfile(userId) {
  let profile = await AffiliateProfile.findOne({ user: userId });

  if (!profile) {
    const code = await AffiliateProfile.generateUniqueCode();

    profile = await AffiliateProfile.create({
      user: userId,
      code,
      commissionRate: 0.1,
      status: "ACTIVE",
    });
  }

  return profile;
}

async function resolveAffiliateActorSnapshot(req, userId) {
  let creatorDoc = null;
  let userDoc = null;

  try {
    const CreatorModule = await import("../models/Creator.js");
    const Creator = CreatorModule?.default;
    if (Creator && userId) {
      creatorDoc = await Creator.findOne({ userId, status: "ACTIVE" })
        .select("_id slug displayName profile")
        .lean();
    }
  } catch {}

  try {
    const UserModule = await import("../models/User.js");
    const User = UserModule?.default;
    if (User && userId) {
      userDoc = await User.findOne({ _id: userId })
        .select("handle username slug displayName name avatarUrl profile")
        .lean();
    }
  } catch {}

  const creatorProfile =
    creatorDoc && creatorDoc.profile && typeof creatorDoc.profile === "object"
      ? creatorDoc.profile
      : {};
  const userProfile =
    userDoc && userDoc.profile && typeof userDoc.profile === "object"
      ? userDoc.profile
      : {};

  const creatorHandle =
    String(
      creatorDoc?.slug ||
        userDoc?.handle ||
        userDoc?.username ||
        userDoc?.slug ||
        "",
    )
      .trim()
      .toLowerCase() || null;

  const creatorName =
    String(
      creatorDoc?.displayName ||
        userDoc?.displayName ||
        userDoc?.name ||
        req.user?.displayName ||
        req.user?.name ||
        "",
    ).trim() || "Uživatel";

  const avatarUrl =
    String(
      creatorProfile?.avatarUrl ||
        userProfile?.avatarUrl ||
        userDoc?.avatarUrl ||
        "",
    ).trim() || "";

  return {
    creatorId: creatorDoc?._id || null,
    author: {
      creatorHandle,
      creatorName,
      avatarUrl,
    },
  };
}

/* TM_AFF_FEED_CREATOR_HYDRATION_V1 */
async function hydrateAffiliateFeedAuthor(doc) {
  const baseDoc = doc && typeof doc === "object" ? doc : {};
  const baseAuthor =
    baseDoc.author && typeof baseDoc.author === "object" ? baseDoc.author : {};

  const hasAuthorName = String(baseAuthor?.creatorName || "").trim().length > 0;
  const hasAuthorHandle =
    String(baseAuthor?.creatorHandle || "").trim().length > 0;
  const hasAuthorAvatar = String(baseAuthor?.avatarUrl || "").trim().length > 0;

  if (hasAuthorName && hasAuthorHandle && hasAuthorAvatar) {
    return baseDoc;
  }

  let creatorDoc = null;
  let userDoc = null;

  try {
    const CreatorModule = await import("../models/Creator.js");
    const Creator = CreatorModule?.default;

    if (Creator) {
      if (baseDoc?.creatorId) {
        creatorDoc = await Creator.findById(baseDoc.creatorId)
          .select("_id userId slug displayName profile")
          .lean();
      }

      if (!creatorDoc && baseDoc?.userId) {
        creatorDoc = await Creator.findOne({
          userId: baseDoc.userId,
          status: "ACTIVE",
        })
          .select("_id userId slug displayName profile")
          .lean();
      }
    }
  } catch {}

  try {
    const UserModule = await import("../models/User.js");
    const User = UserModule?.default;
    const effectiveUserId = baseDoc?.userId || creatorDoc?.userId || null;

    if (User && effectiveUserId) {
      userDoc = await User.findOne({ _id: effectiveUserId })
        .select("handle username slug displayName name avatarUrl profile")
        .lean();
    }
  } catch {}

  const creatorProfile =
    creatorDoc?.profile && typeof creatorDoc.profile === "object"
      ? creatorDoc.profile
      : {};
  const userProfile =
    userDoc?.profile && typeof userDoc.profile === "object"
      ? userDoc.profile
      : {};

  const creatorHandle =
    String(
      baseAuthor?.creatorHandle ||
        creatorDoc?.slug ||
        userDoc?.handle ||
        userDoc?.username ||
        userDoc?.slug ||
        "",
    )
      .trim()
      .toLowerCase() || "";

  const creatorName =
    String(
      baseAuthor?.creatorName ||
        creatorDoc?.displayName ||
        userDoc?.displayName ||
        userDoc?.name ||
        "",
    ).trim() || "Uživatel";

  const avatarUrl =
    String(
      baseAuthor?.avatarUrl ||
        creatorProfile?.avatarUrl ||
        userProfile?.avatarUrl ||
        userDoc?.avatarUrl ||
        "",
    ).trim() || "";

  return {
    ...baseDoc,
    author: {
      ...baseAuthor,
      creatorHandle,
      creatorName,
      avatarUrl,
    },
  };
}
/* /TM_AFF_FEED_CREATOR_HYDRATION_V1 */

function sanitizeText(value, max = 1000) {
  return String(value || "")
    .trim()
    .slice(0, max);
}

function sanitizeUrl(value, max = 1000) {
  const s = String(value || "")
    .trim()
    .slice(0, max);
  if (!s) return "";
  if (!/^https?:\/\//i.test(s)) return "";
  return s;
}

function normalizePostCurrency(value) {
  return normalizeAffiliateCurrency(value || "CZK");
}

function toMoneyOrNull(value) {
  if (value === "" || value == null) return null;
  const n = Number(value);
  if (!Number.isFinite(n)) return null;
  return roundMoney(n);
}

function toRate01OrNull(value) {
  if (value === "" || value == null) return null;
  const n = Number(value);
  if (!Number.isFinite(n)) return null;
  if (n > 1) return Math.max(0, Math.min(1, n / 100));
  return Math.max(0, Math.min(1, n));
}

function toPercentIntOrNull(value) {
  if (value === "" || value == null) return null;
  const n = Number(value);
  if (!Number.isFinite(n)) return null;
  return Math.max(0, Math.min(100, Math.round(n)));
}

function deriveDiscountPercent(priceNow, priceWas, fallback = null) {
  if (fallback != null) return toPercentIntOrNull(fallback);
  if (
    Number.isFinite(Number(priceNow)) &&
    Number.isFinite(Number(priceWas)) &&
    Number(priceWas) > Number(priceNow) &&
    Number(priceWas) > 0
  ) {
    return Math.max(
      0,
      Math.min(
        100,
        Math.round(
          ((Number(priceWas) - Number(priceNow)) / Number(priceWas)) * 100,
        ),
      ),
    );
  }
  return null;
}

function hostnameOf(url) {
  try {
    const u = new URL(String(url || "").trim());
    return String(u.hostname || "").replace(/^www\./i, "");
  } catch {
    return "";
  }
}

function decodeHtmlEntities(value) {
  return String(value || "")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#x2F;/gi, "/")
    .replace(/&#47;/gi, "/")
    .replace(/&nbsp;/gi, " ");
}

function stripHtml(value) {
  return decodeHtmlEntities(String(value || "").replace(/<[^>]*>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

function pickWorkingPreviewImages(items = []) {
  const seen = new Set();

  const score = (url) => {
    const u = String(url || "").toLowerCase();
    let s = 0;

    if (!u) return -9999;

    if (/\.(jpg|jpeg|png|webp)(?:[?#].*)?$/i.test(u)) s += 40;
    if (/(product|products|prod|item|items|vehicle|vehicles|car|cars|auto|stock|stocklocator|gallery|detail|hero|media|image|images|offer|offers)/i.test(u)) s += 28;
    if (/\b(og-image|share|social)\b/.test(u)) s += 8;

    if (/(logo|icon|favicon|sprite|placeholder|avatar|badge|brandmark)/i.test(u)) s -= 80;
    if (/banner/i.test(u)) s -= 20;
    if (/\.svg(?:[?#].*)?$/i.test(u)) s -= 60;

    if (/bmw/i.test(u) && /(logo|brand)/i.test(u)) s -= 120;

    return s;
  };

  const ranked = [];

  for (const raw of Array.isArray(items) ? items : []) {
    const url = sanitizeUrl(raw, 1000);
    if (!url) continue;

    const key = url.trim();
    if (!key || seen.has(key)) continue;
    seen.add(key);

    ranked.push({ url: key, score: score(key) });
  }

  ranked.sort((a, b) => b.score - a.score || b.url.length - a.url.length);

  return ranked.map((x) => x.url).slice(0, 12);
}

function mapAffiliateSocialPostToFeedItem(doc) {
  const merchant =
    doc?.merchant && typeof doc.merchant === "object" ? doc.merchant : {};
  const content =
    doc?.content && typeof doc.content === "object" ? doc.content : {};
  const pricing =
    doc?.pricing && typeof doc.pricing === "object" ? doc.pricing : {};
  const author =
    doc?.author && typeof doc.author === "object" ? doc.author : {};
  const stats = doc?.stats && typeof doc.stats === "object" ? doc.stats : {};

  return {
    id: String(doc?._id || ""),
    type: "SOCIAL_POST",
    postType: doc?.postType || "AFFILIATE_SOCIAL_MANUAL",
    createdAt: doc?.publishedAt || doc?.createdAt || null,
    publishedAt: doc?.publishedAt || null,
    visibility: doc?.visibility || "PUBLIC",
    status: doc?.status || "DRAFT",
    isActive: !!doc?.isActive,

    affiliateCode: doc?.affiliateCode || "",

    authorName: author?.creatorName || "Uživatel",
    authorHandle: author?.creatorHandle || "",
    authorAvatarUrl: author?.avatarUrl || "",

    merchantName: merchant?.merchantName || "",
    merchantDomain:
      merchant?.merchantDomain || hostnameOf(content?.targetUrl || ""),
    sourcePlatform: merchant?.sourcePlatform || "",
    brand: merchant?.brand || "",
    sellerLabel: merchant?.sellerLabel || "",
    disclosureLabel: merchant?.disclosureLabel || "Affiliate",

    title: content?.title || "",
    description: content?.description || "",
    category: content?.category || "",
    imageUrl: content?.imageUrl || "",
    gallery: Array.isArray(content?.gallery) ? content.gallery : [],
    targetUrl: content?.targetUrl || "",
    externalId: content?.externalId || "",
    sku: content?.sku || "",

    currency: pricing?.currency || "CZK",
    priceNow: pricing?.priceNow ?? null,
    priceWas: pricing?.priceWas ?? null,
    discountPercent: pricing?.discountPercent ?? null,
    commissionRate: pricing?.commissionRate ?? null,
    commissionLabel: pricing?.commissionLabel || "",

    stats: {
      impressions: Number(stats?.impressions || 0),
      opens: Number(stats?.opens || 0),
      clicks: Number(stats?.clicks || 0),
      conversions: Number(stats?.conversions || 0),
      grossRevenue: Number(stats?.grossRevenue || 0),
      commissionRevenue: Number(stats?.commissionRevenue || 0),
      saves: Number(stats?.saves || 0),
      shares: Number(stats?.shares || 0),
    },

    meta: doc?.meta && typeof doc.meta === "object" ? doc.meta : {},
  };
}

// ---------------------------
// PUBLIC ROUTER
// ---------------------------
export const publicAffiliateRouter = express.Router();

publicAffiliateRouter.get("/overview", (req, res) => {
  res.json({
    ok: true,
    scope: "public",
    feature: "affiliate",
    ts: new Date().toISOString(),
  });
});

publicAffiliateRouter.get("/resolve/:code", async (req, res, next) => {
  try {
    const code = String(req.params.code || "").trim();

    if (!code) {
      return res
        .status(400)
        .json({ ok: false, error: { code: "missing_code" } });
    }

    return res.json({
      ok: true,
      scope: "public",
      code,
      resolved: null,
      ts: new Date().toISOString(),
    });
  } catch (err) {
    next(err);
  }
});

publicAffiliateRouter.get("/track-click", async (req, res, next) => {
  try {
    const ref = String(req.query.ref || "").trim();
    const rawTarget = String(req.query.target || "").trim();

    if (!ref) {
      return res
        .status(400)
        .json({ ok: false, error: { code: "missing_ref" } });
    }

    const target = (() => {
      if (!rawTarget) return "";
      try {
        const u = new URL(rawTarget);
        return /^https?:$/i.test(u.protocol) ? u.toString() : "";
      } catch {
        return "";
      }
    })();

    const profile = await AffiliateProfile.findOne({
      code: ref,
      status: "ACTIVE",
    }).lean();

    if (!profile) {
      if (target) return res.redirect(302, target);
      return res.json({ ok: true, tracked: false });
    }

    await AffiliateClick.create({
      affiliateProfile: profile._id,
      code: profile.code,
      user: null,
      landingUrl: req.originalUrl || "",
      referer: req.headers.referer || "",
      userAgent: req.headers["user-agent"] || "",
      ipAddress: pickIp(req),
      sessionId: req.cookies?.sessionId || null,
    });

    await AffiliateProfile.updateOne(
      { _id: profile._id },
      { $inc: { "stats.totalClicks": 1 } },
    );

    if (target) {
      res.set("Cache-Control", "no-store");
      return res.redirect(302, target);
    }

    return res.json({ ok: true, tracked: true });
  } catch (err) {
    next(err);
  }
});

// ---------------------------
// PRIVATE ROUTER
// ---------------------------
const router = express.Router();

router.use(requireAuth);

router.get("/overview", (req, res) => {
  res.json({
    ok: true,
    scope: "private",
    feature: "affiliate",
    plan: req.user.plan || req.user.accountType || "FREE",
    ts: new Date().toISOString(),
  });
});

router.get("/me", async (req, res, next) => {
  try {
    const userId = req.user?._id || req.user?.id;

    if (!userId) {
      return res.status(401).json({ ok: false });
    }

    const profile = await ensureMyAffiliateProfile(userId);
    const commissions = await AffiliateCommission.find({
      affiliateUser: userId,
    })
      .sort({ createdAt: -1 })
      .limit(200)
      .lean();

    const totalPending = commissions
      .filter((c) => c.status === "PENDING")
      .reduce((s, c) => s + Number(c.commissionAmount || 0), 0);

    const totalApproved = commissions
      .filter((c) => c.status === "APPROVED")
      .reduce((s, c) => s + Number(c.commissionAmount || 0), 0);

    const totalPaid = commissions
      .filter((c) => c.status === "PAID")
      .reduce((s, c) => s + Number(c.commissionAmount || 0), 0);

    return res.json({
      ok: true,
      data: {
        code: profile.code,
        status: profile.status,
        commissionRate: profile.commissionRate,
        stats: {
          totalClicks: profile.stats?.totalClicks || 0,
          totalUniqueClicks: profile.stats?.totalUniqueClicks || 0,
          totalLeads: profile.stats?.totalLeads || 0,
          totalOrders: profile.stats?.totalOrders || 0,
          totalRevenue: profile.stats?.totalRevenue || 0,
          totalCommission: profile.stats?.totalCommission || 0,
          currency: profile.stats?.currency || "CZK",
          totalPending,
          totalApproved,
          totalPaid,
        },
      },
      meta: {
        plan: req.user?.plan || "FREE",
        ts: new Date().toISOString(),
      },
    });
  } catch (err) {
    next(err);
  }
});
router.get("/me/feed", async (req, res, next) => {
  try {
    const userId = req.user?._id || req.user?.id;
    if (!userId) return res.status(401).json({ ok: false });

    const rawLimit = Number(req.query.limit || 50);
    const limit = Math.max(
      1,
      Math.min(100, Number.isFinite(rawLimit) ? rawLimit : 50),
    );

    const profile = await ensureMyAffiliateProfile(userId);
    const actor = await resolveAffiliateActorSnapshot(req, userId);

    const [commissions, clicks, posts] = await Promise.all([
      AffiliateCommission.find({ affiliateUser: userId })
        .sort({ createdAt: -1 })
        .limit(limit)
        .lean(),
      AffiliateClick.find({ affiliateProfile: profile._id })
        .sort({ createdAt: -1 })
        .limit(limit)
        .lean(),
      AffiliateSocialPost.find({
        userId,
        status: "PUBLISHED",
        isActive: true,
      })
        .sort({ publishedAt: -1, createdAt: -1 })
        .limit(limit)
        .lean(),
    ]);

    function pickTargetUrl(meta = {}, fallback = "") {
      return (
        meta.targetUrl ||
        meta.offerUrl ||
        meta.sourceUrl ||
        meta.url ||
        meta.landingUrl ||
        fallback ||
        ""
      );
    }

    function pickSource(meta = {}, fallback = "") {
      return (
        meta.merchantName ||
        meta.shopName ||
        meta.brand ||
        meta.domain ||
        fallback ||
        "Externí zdroj"
      );
    }

    function pickTitle(meta = {}, fallback = "") {
      return (
        meta.title ||
        meta.offerTitle ||
        meta.productTitle ||
        meta.campaignTitle ||
        fallback ||
        ""
      );
    }

    function pickDescription(meta = {}, fallback = "") {
      return (
        meta.description ||
        meta.caption ||
        meta.text ||
        meta.summary ||
        fallback ||
        ""
      );
    }

    const hydratedPosts = await Promise.all(
      posts.map((doc) => hydrateAffiliateFeedAuthor(doc)),
    );

    const postItems = hydratedPosts.map((doc) =>
      mapAffiliateSocialPostToFeedItem(doc),
    );

    const commissionItems = commissions.map((c, idx) => {
      const meta = c?.meta && typeof c.meta === "object" ? c.meta : {};
      return {
        id: String(c?._id || c?.id || `commission-${idx}`),
        authorName: actor?.author?.creatorName || "Uživatel",
        authorHandle: actor?.author?.creatorHandle || "",
        authorAvatarUrl: actor?.author?.avatarUrl || "",
        type: "COMMISSION",
        createdAt: c?.createdAt || null,
        source: pickSource(meta, c?.sourceModel || c?.sourceType || ""),
        sourceType: c?.sourceType || "AFFILIATE_SOCIAL_ORDER",
        title: pickTitle(meta, ""),
        description: pickDescription(meta, "Komerční nabídka s provizí."),
        amount: Number(c?.commissionAmount || 0),
        grossAmount: Number(c?.grossAmount || 0),
        commissionRate: Number(c?.commissionRate || 0),
        currency: normalizeAffiliateCurrency(
          c?.currency || profile?.stats?.currency || "CZK",
        ),
        status: c?.status || "PENDING",
        targetUrl: pickTargetUrl(meta, ""),
        meta,
      };
    });

    const clickItems = clicks.map((c, idx) => {
      const meta = c?.meta && typeof c.meta === "object" ? c.meta : {};
      return {
        id: String(c?._id || c?.id || `click-${idx}`),
        authorName: actor?.author?.creatorName || "Uživatel",
        authorHandle: actor?.author?.creatorHandle || "",
        authorAvatarUrl: actor?.author?.avatarUrl || "",
        type: "CLICK",
        createdAt: c?.createdAt || null,
        source: pickSource(meta, c?.referer || c?.landingUrl || ""),
        sourceType: meta.sourceType || "AFFILIATE_SOCIAL_CLICK",
        title: pickTitle(meta, ""),
        description: pickDescription(
          meta,
          "Externí komerční obsah připravený ke sdílení.",
        ),
        amount:
          meta.clickBonusAmount != null
            ? Number(meta.clickBonusAmount || 0)
            : null,
        grossAmount:
          meta.grossAmount != null ? Number(meta.grossAmount || 0) : null,
        commissionRate:
          meta.commissionRate != null ? Number(meta.commissionRate || 0) : null,
        currency: normalizeAffiliateCurrency(
          meta.currency || profile?.stats?.currency || "CZK",
        ),
        status: meta.status || "TRACKED",
        targetUrl: pickTargetUrl(meta, c?.landingUrl || ""),
        meta,
      };
    });

    const items = [...postItems, ...commissionItems, ...clickItems]
      .sort((a, b) =>
        String(b?.createdAt || "").localeCompare(String(a?.createdAt || "")),
      )
      .slice(0, limit);

    return res.json({
      ok: true,
      data: {
        items,
        total: items.length,
      },
      meta: {
        plan: req.user?.plan || req.user?.accountType || "FREE",
        ts: new Date().toISOString(),
        currency: normalizeAffiliateCurrency(profile?.stats?.currency || "CZK"),
        limit,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.get("/me/profile", async (req, res, next) => {
  try {
    const userId = req.user?._id || req.user?.id;
    if (!userId) return res.status(401).json({ ok: false });

    const profile = await ensureMyAffiliateProfile(userId);
    const commissions = await AffiliateCommission.find({
      affiliateUser: userId,
    })
      .sort({ createdAt: -1 })
      .limit(200)
      .lean();

    const totalPending = commissions
      .filter((c) => c.status === "PENDING")
      .reduce((s, c) => s + Number(c.commissionAmount || 0), 0);

    const totalApproved = commissions
      .filter((c) => c.status === "APPROVED")
      .reduce((s, c) => s + Number(c.commissionAmount || 0), 0);

    const totalPaid = commissions
      .filter((c) => c.status === "PAID")
      .reduce((s, c) => s + Number(c.commissionAmount || 0), 0);

    return res.json({
      ok: true,
      data: {
        code: profile.code,
        status: profile.status,
        commissionRate: profile.commissionRate,
        stats: {
          totalClicks: profile.stats?.totalClicks || 0,
          totalUniqueClicks: profile.stats?.totalUniqueClicks || 0,
          totalLeads: profile.stats?.totalLeads || 0,
          totalOrders: profile.stats?.totalOrders || 0,
          totalRevenue: profile.stats?.totalRevenue || 0,
          totalCommission: profile.stats?.totalCommission || 0,
          currency: profile.stats?.currency || "CZK",
          totalPending,
          totalApproved,
          totalPaid,
        },
      },
      meta: { plan: req.user?.plan || "FREE", ts: new Date().toISOString() },
    });
  } catch (err) {
    next(err);
  }
});
// GET /api/affiliate/me/dashboard  (alias – FE compat)
router.get("/me/dashboard", async (req, res, next) => {
  try {
    const userId = req.user?._id || req.user?.id;
    if (!userId) return res.status(401).json({ ok: false });

    const profile = await ensureMyAffiliateProfile(userId);
    const commissions = await AffiliateCommission.find({
      affiliateUser: userId,
    })
      .sort({ createdAt: -1 })
      .limit(200)
      .lean();

    const totalPending = commissions
      .filter((c) => c.status === "PENDING")
      .reduce((s, c) => s + Number(c.commissionAmount || 0), 0);

    const totalApproved = commissions
      .filter((c) => c.status === "APPROVED")
      .reduce((s, c) => s + Number(c.commissionAmount || 0), 0);

    const totalPaid = commissions
      .filter((c) => c.status === "PAID")
      .reduce((s, c) => s + Number(c.commissionAmount || 0), 0);

    return res.json({
      ok: true,
      data: {
        code: profile.code,
        status: profile.status,
        commissionRate: profile.commissionRate,
        stats: {
          totalClicks: profile.stats?.totalClicks || 0,
          totalUniqueClicks: profile.stats?.totalUniqueClicks || 0,
          totalLeads: profile.stats?.totalLeads || 0,
          totalOrders: profile.stats?.totalOrders || 0,
          totalRevenue: profile.stats?.totalRevenue || 0,
          totalCommission: profile.stats?.totalCommission || 0,
          currency: profile.stats?.currency || "CZK",
          totalPending,
          totalApproved,
          totalPaid,
        },
      },
      meta: { plan: req.user?.plan || "FREE", ts: new Date().toISOString() },
    });
  } catch (err) {
    next(err);
  }
});

router.get("/preview", async (req, res, next) => {
  try {
    const userId = req.user?._id || req.user?.id;
    if (!userId) return res.status(401).json({ ok: false });

    const targetUrl = sanitizeUrl(
      req.query.url || req.query.targetUrl || "",
      1000,
    );
    if (!targetUrl) {
      return res.status(400).json({
        ok: false,
        error: { code: "INVALID_PREVIEW_URL", message: "Chybí platná url." },
      });
    }

    const preview = await resolveAffiliateUrlPreview(targetUrl);

    return res.json({
      ok: true,
      data: {
        targetUrl: sanitizeUrl(
          (preview && preview.finalUrl) || targetUrl,
          1000,
        ),
        title: sanitizeText((preview && preview.title) || "", 180),
        description: sanitizeText((preview && preview.description) || "", 4000),
        imageUrl: sanitizeUrl((preview && preview.imageUrl) || "", 1000),
        gallery: Array.isArray(preview?.gallery)
          ? preview.gallery
              .map((x) => sanitizeUrl(x, 1000))
              .filter(Boolean)
              .slice(0, 12)
          : [],
        merchantDomain: sanitizeText(
          (preview && preview.merchantDomain) || hostnameOf(targetUrl),
          240,
        ),
        priceNow:
          preview?.priceNow != null ? toMoneyOrNull(preview.priceNow) : null,
        priceWas:
          preview?.priceWas != null ? toMoneyOrNull(preview.priceWas) : null,
        currency: normalizeAffiliateCurrency(preview?.currency || ""),
        discountPercent: deriveDiscountPercent(
          preview?.priceNow,
          preview?.priceWas,
          null,
        ),
      },
      meta: { ts: new Date().toISOString() },
    });
  } catch (err) {
    next(err);
  }
});

router.post("/posts", async (req, res, next) => {
  try {
    const userId = req.user?._id || req.user?.id;
    if (!userId) return res.status(401).json({ ok: false });

    const profile = await ensureMyAffiliateProfile(userId);
    const actor = await resolveAffiliateActorSnapshot(req, userId);

    const body = req.body || {};
    const rawTargetUrl = sanitizeUrl(
      body.targetUrl || body.url || body.offerUrl || body.sourceUrl,
      1000,
    );
    const preview = rawTargetUrl
      ? await resolveAffiliateUrlPreview(rawTargetUrl)
      : null;

    const targetUrl = sanitizeUrl(
      (preview && preview.finalUrl) || rawTargetUrl,
      1000,
    );
    const title = sanitizeText(
      body.title || (preview && preview.title) || "",
      180,
    );
    const description = sanitizeText(
      body.description || (preview && preview.description) || "",
      4000,
    );

    if (!targetUrl || !title) {
      return res.status(400).json({
        ok: false,
        error: {
          code: "INVALID_SOCIAL_POST_INPUT",
          message: "Chybí targetUrl/url nebo title.",
        },
      });
    }

    const merchantName = sanitizeText(
      body.merchantName || body.shopName || body.brand,
      160,
    );
    const merchantDomain = sanitizeText(
      body.merchantDomain || hostnameOf(targetUrl),
      240,
    );
    const sourcePlatform = sanitizeText(body.sourcePlatform, 120);
    const brand = sanitizeText(body.brand, 120);
    const sellerLabel = sanitizeText(body.sellerLabel, 160);
    const disclosureLabel = sanitizeText(
      body.disclosureLabel || "Affiliate",
      40,
    );

    const bodyGallery = Array.isArray(body.gallery)
      ? body.gallery
          .map((x) => sanitizeUrl(x, 1000))
          .filter(Boolean)
          .slice(0, 12)
      : [];

    const previewGallery = Array.isArray(preview?.gallery)
      ? preview.gallery
          .map((x) => sanitizeUrl(x, 1000))
          .filter(Boolean)
          .slice(0, 12)
      : [];

    const imageUrl = sanitizeUrl(
      body.imageUrl ||
        body.thumbnailUrl ||
        previewGallery[0] ||
        (preview && preview.imageUrl),
      1000,
    );

    const gallery = (
      bodyGallery.length
        ? bodyGallery
        : previewGallery.length
          ? previewGallery
          : imageUrl
            ? [imageUrl]
            : []
    ).slice(0, 12);

    const postType = sanitizeText(
      body.postType || body.category || "AFFILIATE_SOCIAL_MANUAL",
      80,
    ).toUpperCase();
    const safePostType = [
      "AFFILIATE_SOCIAL_MANUAL",
      "AFFILIATE_SOCIAL_ORDER",
      "AFFILIATE_SOCIAL_CLICK",
      "FLASH_DEAL",
      "DEALER_OFFER",
      "PRODUCT_DROP",
      "PROMO",
    ].includes(postType)
      ? postType
      : "AFFILIATE_SOCIAL_MANUAL";

    const visibility = sanitizeText(
      body.visibility || "PUBLIC",
      20,
    ).toUpperCase();
    const safeVisibility = ["PUBLIC", "FOLLOWERS", "PRIVATE"].includes(
      visibility,
    )
      ? visibility
      : "PUBLIC";

    const currency = normalizePostCurrency(
      body.currency || (preview && preview.currency) || "",
    );
    const priceNow = toMoneyOrNull(
      body.priceNow != null && body.priceNow !== ""
        ? body.priceNow
        : preview?.priceNow,
    );
    const priceWas = toMoneyOrNull(
      body.priceWas != null && body.priceWas !== ""
        ? body.priceWas
        : preview?.priceWas,
    );
    const discountPercent = deriveDiscountPercent(
      priceNow,
      priceWas,
      body.discountPercent != null && body.discountPercent !== ""
        ? body.discountPercent
        : null,
    );
    const commissionRate = toRate01OrNull(body.commissionRate);
    const commissionLabel =
      commissionRate != null
        ? `Provize ${Math.round(Number(commissionRate) * 1000) / 10} %`
        : sanitizeText(body.commissionLabel, 80);

    const doc = await AffiliateSocialPost.create({
      userId,
      creatorId: actor?.creatorId || null,
      affiliateProfileId: profile._id,
      affiliateCode: profile.code,

      author: {
        creatorHandle: actor?.author?.creatorHandle || "",
        creatorName: actor?.author?.creatorName || "Uživatel",
        avatarUrl: actor?.author?.avatarUrl || "",
      },

      postType: safePostType,
      status: "PUBLISHED",
      visibility: safeVisibility,
      isActive: true,
      publishedAt: new Date(),

      merchant: {
        merchantName,
        merchantDomain,
        sourcePlatform,
        brand,
        sellerLabel,
        disclosureLabel,
      },

      content: {
        title,
        description,
        category: sanitizeText(
          body.productCategory ||
            body.contentCategory ||
            body.categoryLabel ||
            "",
          120,
        ),
        imageUrl,
        gallery,
        targetUrl,
        externalId: sanitizeText(body.externalId, 160),
        sku: sanitizeText(body.sku, 120),
      },

      pricing: {
        currency,
        priceNow,
        priceWas,
        discountPercent,
        commissionRate,
        commissionLabel,
      },

      meta: {
        ...(body.meta && typeof body.meta === "object" ? body.meta : {}),
        createdFrom: "affiliate_social_composer",
        rawTargetUrl,
        urlPreview: preview || null,
      },
    });

    return res.status(201).json({
      ok: true,
      data: {
        item: mapAffiliateSocialPostToFeedItem(doc),
      },
      meta: {
        ts: new Date().toISOString(),
      },
    });
  } catch (err) {
    next(err);
  }
});

router.get("/feed", async (req, res, next) => {
  try {
    const rawLimit = Number(req.query.limit || 20);
    const limit = Math.max(
      1,
      Math.min(100, Number.isFinite(rawLimit) ? rawLimit : 20),
    );

    const visibilityRaw = sanitizeText(
      req.query.visibility || "PUBLIC",
      20,
    ).toUpperCase();
    const visibility =
      visibilityRaw === "ALL"
        ? "ALL"
        : ["PUBLIC", "FOLLOWERS", "PRIVATE"].includes(visibilityRaw)
          ? visibilityRaw
          : "PUBLIC";

    const q = {
      status: "PUBLISHED",
      isActive: true,
    };

    if (visibility !== "ALL") {
      q.visibility = visibility;
    }

    const docs = await AffiliateSocialPost.find(q)
      .sort({ publishedAt: -1, createdAt: -1 })
      .limit(limit)
      .lean();

    const hydratedDocs = await Promise.all(
      docs.map((doc) => hydrateAffiliateFeedAuthor(doc)),
    );

    const items = hydratedDocs.map((doc) =>
      mapAffiliateSocialPostToFeedItem(doc),
    );

    return res.json({
      ok: true,
      data: {
        items,
        total: items.length,
      },
      meta: {
        limit,
        visibility,
        ts: new Date().toISOString(),
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post("/register-conversion", async (req, res, next) => {
  try {
    const {
      affiliateCode,
      buyerUserId,
      sourceType,
      sourceId,
      sourceModel,
      grossAmount,
      currency,
      description,
      meta,
    } = req.body || {};

    const cleanCode = String(affiliateCode || "")
      .trim()
      .toUpperCase();
    const cleanSourceType = String(sourceType || "")
      .trim()
      .toUpperCase();
    const cleanSourceId = sourceId ? String(sourceId).trim() : null;
    const cleanSourceModel = sourceModel ? String(sourceModel).trim() : null;
    const cleanCurrency = normalizeAffiliateCurrency(currency);
    const cleanGross = roundMoney(grossAmount);

    if (
      !cleanCode ||
      !cleanSourceType ||
      !Number.isFinite(cleanGross) ||
      cleanGross <= 0
    ) {
      return res.status(400).json({
        ok: false,
        error: {
          code: "INVALID_CONVERSION_INPUT",
          message:
            "Chybí affiliateCode, sourceType nebo platná částka grossAmount.",
        },
      });
    }

    const profile = await AffiliateProfile.findOne({
      code: cleanCode,
      status: "ACTIVE",
    });

    if (!profile) {
      return res.status(404).json({
        ok: false,
        error: {
          code: "AFFILIATE_PROFILE_NOT_FOUND",
          message: "Affiliate profil pro tento kód nebyl nalezen.",
        },
      });
    }

    if (cleanSourceId) {
      const existing = await AffiliateCommission.findOne({
        code: cleanCode,
        sourceType: cleanSourceType,
        sourceId: cleanSourceId,
      }).lean();

      if (existing) {
        return res.json({
          ok: true,
          duplicated: true,
          data: {
            commissionId: existing._id,
            code: cleanCode,
            status: existing.status,
            amount: existing.commissionAmount,
            currency: existing.currency || cleanCurrency,
          },
          meta: {
            ts: new Date().toISOString(),
          },
        });
      }
    }

    const rate = Number(profile.commissionRate || 0.1);
    const roundedCommission = roundMoney(cleanGross * rate);

    const commission = await AffiliateCommission.create({
      affiliateProfile: profile._id,
      code: profile.code,
      affiliateUser: profile.user,
      buyerUser: buyerUserId || null,
      sourceType: cleanSourceType,
      sourceId: cleanSourceId || null,
      sourceModel: cleanSourceModel || null,
      grossAmount: cleanGross,
      commissionRate: rate,
      commissionAmount: roundedCommission,
      currency: cleanCurrency,
      status: "PAID",
      paidAt: new Date(),
      meta: {
        ...(meta && typeof meta === "object" ? meta : {}),
        description: description || null,
        creditMode: "wallet_auto_credit",
      },
    });

    await AffiliateProfile.updateOne(
      { _id: profile._id },
      {
        $inc: {
          "stats.totalOrders": 1,
          "stats.totalRevenue": cleanGross,
          "stats.totalCommission": roundedCommission,
        },
        $set: {
          "stats.currency": cleanCurrency,
        },
      },
    );

    const walletResult = await creditWallet({
      user: { _id: profile.user },
      amount: roundedCommission,
      currency: cleanCurrency,
      category: "affiliate_commission",
      description:
        description ||
        `Affiliate provize za ${cleanSourceType}${cleanSourceId ? " #" + cleanSourceId : ""}`,
      meta: {
        affiliateCode: profile.code,
        affiliateProfileId: String(profile._id),
        affiliateCommissionId: String(commission._id),
        sourceType: cleanSourceType,
        sourceId: cleanSourceId,
        sourceModel: cleanSourceModel,
      },
      affiliateId: String(profile._id),
    });

    return res.status(201).json({
      ok: true,
      data: {
        commissionId: commission._id,
        walletTransactionId: walletResult?.transaction?._id || null,
        code: profile.code,
        amount: roundedCommission,
        currency: cleanCurrency,
        status: commission.status,
      },
      meta: {
        sourceType: cleanSourceType,
        ts: new Date().toISOString(),
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post("/payout", requireEntitlement("AFFILIATE_PAYOUT"), (req, res) => {
  res.json({
    ok: true,
    status: "queued",
    ts: new Date().toISOString(),
  });
});

router.post("/rotate", async (req, res, next) => {
  try {
    const userId = req.user?._id || req.user?.id;

    if (!userId) return res.status(401).json({ ok: false });

    const profile = await ensureMyAffiliateProfile(userId);

    const nextCode = await AffiliateProfile.generateUniqueCode();

    await AffiliateProfile.updateOne(
      { _id: profile._id },
      {
        $set: {
          code: nextCode,
          lastRotatedAt: new Date(),
        },
      },
    );

    return res.json({ ok: true, data: { code: nextCode } });
  } catch (err) {
    next(err);
  }
});

router.get("/my-events", async (req, res, next) => {
  try {
    const userId = req.user?._id || req.user?.id;

    if (!userId) return res.status(401).json({ ok: false });

    const profile = await ensureMyAffiliateProfile(userId);

    const clicks = await AffiliateClick.find({ affiliateProfile: profile._id })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    const commissions = await AffiliateCommission.find({
      affiliateUser: userId,
    })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    const timeline = [
      ...clicks.map((c) => ({
        id: String(c._id),
        type: "CLICK",
        at: c.createdAt,
        sourceType: "AFFILIATE_LINK",
        title: "Klik na sdílený odkaz",
        description:
          c.referer || c.landingUrl || "Návštěvník otevřel tvůj sdílený odkaz.",
        amount: null,
        currency: null,
        status: "tracked",
        meta: {
          landingUrl: c.landingUrl || "",
          referer: c.referer || "",
          userAgent: c.userAgent || "",
        },
      })),
      ...commissions.map((c) => ({
        id: String(c._id),
        type: "COMMISSION",
        at: c.createdAt,
        sourceType: c.sourceType || "OTHER",
        title: "Připsaná provize",
        description:
          c.meta?.description || c.description || "Provize za sdílený obsah.",
        amount: Number(c.commissionAmount || 0),
        currency: c.currency || "CZK",
        status: String(c.status || "").toLowerCase() || "paid",
        grossAmount: Number(c.grossAmount || 0),
        commissionRate: Number(c.commissionRate || 0),
        meta: {
          sourceId: c.sourceId || null,
          sourceModel: c.sourceModel || null,
          affiliateCode: c.code || null,
        },
      })),
    ].sort((a, b) => new Date(b.at) - new Date(a.at));

    return res.json({
      ok: true,
      data: { code: profile.code, timeline },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
