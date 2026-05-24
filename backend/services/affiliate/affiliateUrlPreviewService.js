import AffiliateUrlPreviewSnapshot from "../../models/affiliate/AffiliateUrlPreviewSnapshot.js";
import { createHash } from "crypto";
import { resolveAffiliateUrlPreviewRendered } from "./affiliateUrlPreviewRendered.js";
import {
  selectPreviewImages,
  shouldRejectPrimaryImage,
} from "./affiliateUrlPreviewScorer.js";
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

function sanitizeText(value, max = 1000) {
  return String(value || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

function sanitizeUrl(value, max = 1000) {
  const raw = String(value || "")
    .trim()
    .slice(0, max);
  if (!raw) return "";
  try {
    const url = new URL(raw);
    return /^https?:$/i.test(url.protocol) ? url.toString().slice(0, max) : "";
  } catch {
    return "";
  }
}

function hostnameOf(url) {
  try {
    return new URL(String(url || "")).hostname.replace(/^www\./i, "");
  } catch {
    return "";
  }
}

function decodeHtmlEntities(value) {
  return String(value || "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">");
}

function stripHtml(value) {
  return decodeHtmlEntities(String(value || "").replace(/<[^>]*>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

function hashPreviewUrl(value) {
  return createHash("sha256")
    .update(String(value || "").trim())
    .digest("hex");
}

function plusDays(date, days) {
  const d = new Date(date || Date.now());
  d.setDate(d.getDate() + Number(days || 0));
  return d;
}

function sanitizeGallery(items = []) {
  return Array.isArray(items)
    ? items
        .map((x) => sanitizeUrl(x, 1000))
        .filter(Boolean)
        .slice(0, 12)
    : [];
}

function isJsDrivenPage(html) {
  return /stocklocator|__NEXT_DATA__|__NUXT__|window.__|epaas|frontend-components|__APOLLO_STATE__|__INITIAL_STATE__|webpackChunk|ytInitialData|SIGI_STATE|__remixContext|shop-state|product-state|lazy-hydration|hydration|apollo-state/i.test(
    html || "",
  );
}

function isJsHeavyPreviewHost(pageUrl) {
  const host = hostnameOf(pageUrl || "");
  return /(temu|allegro|shein|aliexpress|youtube|youtu.be|tiktok|instagram|facebook|fbcdn|pinterest)/i.test(
    host || "",
  );
}

function isHardRejectedImageUrl(value) {
  const u = sanitizeUrl(value, 1000).toLowerCase();
  if (!u) return true;

  return (
    /\/akam\/\d+\/pixel\b/i.test(u) ||
    /(?:^|[\/_\-.])pixel(?:[\/_\-.]|$)/i.test(u) ||
    /[?&](?:pixel|beacon|track|tracking)=/i.test(u) ||
    /\/footer\/social\//i.test(u) ||
    /instagram-default|facebook-default|linkedin-default|youtube-default/i.test(
      u,
    ) ||
    /doubleclick|googletagmanager|google-analytics|analytics|hotjar|cookiebot/i.test(
      u,
    )
  );
}

function isPreviewNoiseUrl(value) {
  const u = sanitizeUrl(value, 1000).toLowerCase();
  if (!u) return false;

  if (isHardRejectedImageUrl(u)) return true;
  if (/captcha-delivery|geo\.captcha|cloudflare|challenge/i.test(u))
    return true;
  if (/background-image|url\(|%7d|%7b|\{|\}|;\)|;left:|;top:/i.test(u))
    return true;
  if (/\/c\.js(?:[?#].*)?$/i.test(u)) return true;
  if (/\.(?:js|css)(?:[?#].*)?$/i.test(u)) return true;

  return false;
}

function isPreviewNoiseText(value) {
  const s = sanitizeText(value || "", 4000).toLowerCase();
  if (!s) return false;

  if (/please enable js/i.test(s)) return true;
  if (/disable any ad blocker/i.test(s)) return true;
  if (/enable javascript/i.test(s)) return true;
  if (/security check/i.test(s)) return true;
  if (/verify you are human/i.test(s)) return true;
  if (/captcha/i.test(s)) return true;
  if (/cloudflare/i.test(s)) return true;
  if (/challenge/i.test(s)) return true;

  return false;
}

function shouldBypassCachedPreview(doc) {
  if (!doc) return true;

  const imageUrl = sanitizeUrl(doc.imageUrl || "", 1000);
  const gallery = Array.isArray(doc.gallery) ? doc.gallery : [];
  const title = sanitizeText(doc.title || "", 500);
  const description = sanitizeText(doc.description || "", 4000);
  const httpStatus = Number(doc.fetchMeta?.httpStatus || 0);
  const rawSignals = Array.isArray(doc.rawSignals)
    ? doc.rawSignals.map(String)
    : [];
  const blockedReason = sanitizeText(
    doc.blockedReason || doc.meta?.blockedReason || "",
    240,
  );
  const merchantDomain = sanitizeText(doc.merchantDomain || "", 240);
  const extractionMode = sanitizeText(doc.extractionMode || "", 80);
  const status = sanitizeText(
    doc.meta?.status || doc.status || "",
    40,
  ).toLowerCase();

  const titleLc = title.toLowerCase();
  const descLc = description.toLowerCase();
  const merchantLc = merchantDomain.toLowerCase();

  const hasPrice =
    doc.priceNow != null ||
    doc.priceWas != null ||
    !!sanitizeText(doc.currency || "", 24);

  const hasNoiseImage =
    isPreviewNoiseUrl(imageUrl) || gallery.some((x) => isPreviewNoiseUrl(x));

  const hasNoiseText =
    isPreviewNoiseText(title) ||
    isPreviewNoiseText(description) ||
    isPreviewNoiseText(blockedReason);

  const hasBlockedSignals = rawSignals.some((x) =>
    /blocked_html|blocked_status|captcha|challenge|cloudflare/i.test(x),
  );

  const titleLooksLikeDomain =
    !!title && !!merchantDomain && titleLc === merchantLc;

  const noCommercialSignal = !imageUrl && gallery.length === 0 && !hasPrice;

  const looksHomepageLike =
    titleLc === merchantLc ||
    /explore the latest|shop on|free shipping|official site|discover/i.test(
      titleLc,
    ) ||
    /one-stop destination|free returns|shop now|new arrivals/i.test(descLc);

  if (hasNoiseImage) return true;
  if (hasNoiseText) return true;
  if (hasBlockedSignals) return true;
  if ((status === "blocked" || status === "limited") && !hasPrice) return true;
  if (looksHomepageLike && !hasPrice) return true;
  if (httpStatus >= 400 && (titleLooksLikeDomain || noCommercialSignal))
    return true;
  if (extractionMode === "rendered" && httpStatus >= 400) return true;

  return false;
}

function snapshotToPreview(doc) {
  if (!doc || typeof doc !== "object") return null;

  const finalUrl = sanitizeUrl(doc.finalUrl || doc.sourceUrl || "", 1000);
  const title = sanitizeText(doc.title || "", 180);
  const description = sanitizeText(doc.description || "", 4000);
  const merchantDomain = sanitizeText(doc.merchantDomain || "", 240);

  const rankedGallery = selectPreviewImages(
    [doc.imageUrl || "", ...sanitizeGallery(doc.gallery)],
    {
      title,
      merchantDomain,
      pageUrl: finalUrl,
      finalUrl,
    },
    12,
  ).filter((url) => !isPreviewNoiseUrl(url));

  const primaryImage = shouldRejectPrimaryImage(rankedGallery[0] || "", {
    title,
    merchantDomain,
    pageUrl: finalUrl,
    finalUrl,
  })
    ? ""
    : rankedGallery[0] || "";

  return {
    finalUrl,
    title,
    description,
    imageUrl: primaryImage,
    gallery: rankedGallery,
    videoUrl: sanitizeUrl(doc.videoUrl || "", 1000),
    posterUrl: sanitizeUrl(doc.posterUrl || primaryImage || "", 1000),
    mediaType: sanitizeText(
      doc.mediaType ||
        (doc.videoUrl ? "video" : primaryImage ? "image" : "none"),
      20,
    ),
    merchantDomain: merchantDomain || hostnameOf(finalUrl),
    priceNow:
      doc.priceNow != null && Number.isFinite(Number(doc.priceNow))
        ? roundMoney(Number(doc.priceNow))
        : null,
    priceWas:
      doc.priceWas != null && Number.isFinite(Number(doc.priceWas))
        ? roundMoney(Number(doc.priceWas))
        : null,
    currency: normalizeAffiliateCurrency(doc.currency || ""),
    meta: {
      kind: sanitizeText(doc.kind || "unknown", 40),
      extractionMode: sanitizeText(doc.extractionMode || "unknown", 40),
      status: sanitizeText(
        doc?.blockedReason ||
          (Array.isArray(doc?.rawSignals) &&
            doc.rawSignals.some((x) =>
              /blocked_html|blocked_status|captcha|challenge|cloudflare/i.test(
                String(x || ""),
              ),
            )) ||
          Number(doc?.fetchMeta?.httpStatus || 0) === 403 ||
          Number(doc?.fetchMeta?.httpStatus || 0) === 429
          ? "BLOCKED"
          : doc.status || "READY",
        20,
      ),
      blockedReason: sanitizeText(doc.blockedReason || "", 120),
      confidence:
        doc.confidence != null && Number.isFinite(Number(doc.confidence))
          ? Math.max(0, Math.min(1, Number(doc.confidence)))
          : 0,
      cacheHit: true,
      fetchedAt: doc.fetchMeta?.fetchedAt || null,
      lastUsedAt: doc.fetchMeta?.lastUsedAt || null,
      hitCount:
        doc.fetchMeta?.hitCount != null &&
        Number.isFinite(Number(doc.fetchMeta.hitCount))
          ? Number(doc.fetchMeta.hitCount)
          : 0,
    },
  };
}

async function loadPreviewSnapshot(targetUrl) {
  return null; // TM_TMP_DISABLE_PREVIEW_CACHE
}

async function savePreviewSnapshot(sourceUrl, preview) {
  const safeSourceUrl = sanitizeUrl(sourceUrl, 1000);
  if (!safeSourceUrl || !preview || typeof preview !== "object") return;

  const finalUrl =
    sanitizeUrl(preview.finalUrl || safeSourceUrl, 1000) || safeSourceUrl;
  const title = sanitizeText(preview.title || "", 180);
  const description = sanitizeText(preview.description || "", 4000);
  const imageUrl = sanitizeUrl(preview.imageUrl || "", 1000);
  const gallery = sanitizeGallery(preview.gallery);
  const videoUrl = sanitizeUrl(preview.videoUrl || "", 1000);
  const posterUrl = sanitizeUrl(preview.posterUrl || imageUrl || "", 1000);
  const mediaType = (() => {
    const raw = String(preview.mediaType || "")
      .trim()
      .toLowerCase();
    if (["image", "video", "none"].includes(raw)) return raw;
    return videoUrl ? "video" : imageUrl || gallery.length ? "image" : "none";
  })();
  const merchantDomain = sanitizeText(
    preview.merchantDomain || hostnameOf(finalUrl) || "",
    240,
  );
  const priceNow =
    preview.priceNow != null && Number.isFinite(Number(preview.priceNow))
      ? roundMoney(Number(preview.priceNow))
      : null;
  const priceWas =
    preview.priceWas != null && Number.isFinite(Number(preview.priceWas))
      ? roundMoney(Number(preview.priceWas))
      : null;
  const currency = normalizeAffiliateCurrency(preview.currency || "");
  const metaIn =
    preview.meta && typeof preview.meta === "object" ? preview.meta : {};

  const kind = (() => {
    const raw = String(metaIn.kind || "")
      .trim()
      .toLowerCase();
    if (
      [
        "product",
        "vehicle",
        "article",
        "promo",
        "store",
        "blocked",
        "unknown",
      ].includes(raw)
    )
      return raw;
    return title || priceNow != null || gallery.length ? "product" : "unknown";
  })();

  const extractionMode = (() => {
    const raw = String(metaIn.extractionMode || "")
      .trim()
      .toLowerCase();
    if (
      [
        "html_meta",
        "jsonld",
        "inline_json",
        "app_state",
        "rendered",
        "blocked",
        "fallback",
        "unknown",
      ].includes(raw)
    )
      return raw;
    return "html_meta";
  })();

  const blockedReason = sanitizeText(metaIn.blockedReason || "", 120);
  const rawSignals = Array.isArray(metaIn.rawSignals)
    ? metaIn.rawSignals
        .map((x) => sanitizeText(x, 80))
        .filter(Boolean)
        .slice(0, 20)
    : [];
  const metaStatus = String(metaIn.status || "")
    .trim()
    .toUpperCase();
  const metaHttpStatus =
    metaIn.httpStatus != null && Number.isFinite(Number(metaIn.httpStatus))
      ? Number(metaIn.httpStatus)
      : 0;
  const hasBlockedSignals = rawSignals.some((x) =>
    /blocked_html|blocked_status|captcha|challenge|cloudflare/i.test(x),
  );
  const status =
    blockedReason ||
    metaStatus === "BLOCKED" ||
    hasBlockedSignals ||
    metaHttpStatus === 403 ||
    metaHttpStatus === 429
      ? "BLOCKED"
      : "READY";
  const confidence =
    metaIn.confidence != null && Number.isFinite(Number(metaIn.confidence))
      ? Math.max(0, Math.min(1, Number(metaIn.confidence)))
      : status === "BLOCKED"
        ? 0.2
        : gallery.length || title
          ? 0.7
          : 0.35;

  const now = new Date();
  const expiresAt = plusDays(now, status === "BLOCKED" ? 1 : 7);

  const sourceUrlHash = hashPreviewUrl(safeSourceUrl);
  const finalUrlHash = finalUrl ? hashPreviewUrl(finalUrl) : "";

  await AffiliateUrlPreviewSnapshot.updateOne(
    { sourceUrlHash },
    {
      $set: {
        sourceUrl: safeSourceUrl,
        sourceUrlHash,
        finalUrl,
        finalUrlHash,
        merchantDomain,
        title,
        description,
        imageUrl,
        gallery,
        videoUrl,
        posterUrl,
        mediaType,
        kind,
        extractionMode,
        status,
        blockedReason,
        confidence,
        priceNow,
        priceWas,
        currency,
        rawSignals,
        fetchMeta: {
          httpStatus:
            metaIn.httpStatus != null &&
            Number.isFinite(Number(metaIn.httpStatus))
              ? Number(metaIn.httpStatus)
              : 0,
          contentType: sanitizeText(metaIn.contentType || "", 200),
          contentLength:
            metaIn.contentLength != null &&
            Number.isFinite(Number(metaIn.contentLength))
              ? Number(metaIn.contentLength)
              : 0,
          fetchedAt: now,
          lastUsedAt: now,
          hitCount:
            metaIn.hitCount != null && Number.isFinite(Number(metaIn.hitCount))
              ? Number(metaIn.hitCount)
              : 1,
        },
        expiresAt,
        meta: {
          ...metaIn,
          cacheHit: false,
        },
      },
      $setOnInsert: {
        createdAt: now,
      },
    },
    { upsert: true },
  );
}

function pickWorkingPreviewImages(items = []) {
  const seen = new Set();

  const score = (url) => {
    const u = String(url || "").toLowerCase();
    let s = 0;

    if (!u) return -9999;

    if (/\.(jpg|jpeg|png|webp)(?:[?#].*)?$/i.test(u)) s += 40;
    if (
      /(product|products|prod|item|items|vehicle|vehicles|car|cars|auto|stock|stocklocator|gallery|detail|hero|media|image|images|offer|offers)/i.test(
        u,
      )
    )
      s += 28;
    if (/\b(og-image|share|social)\b/.test(u)) s += 8;

    if (
      /(logo|icon|favicon|sprite|placeholder|avatar|badge|brandmark)/i.test(u)
    )
      s -= 80;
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

export async function resolveAffiliateUrlPreview(targetUrl) {
  const safe = sanitizeUrl(targetUrl, 1000);
  if (!safe) return null;

  const cached = await loadPreviewSnapshot(safe);
  if (cached) return cached;

  try {
    const controller = new AbortController();
    const fetchTimeout = setTimeout(() => controller.abort(), 12000);

    const res = await fetch(safe, {
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "user-agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36",
        accept:
          "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
        "accept-language": "cs-CZ,cs;q=0.9,en;q=0.8",
      },
    });
    clearTimeout(fetchTimeout);

    const finalUrl = sanitizeUrl(res.url || safe, 1000) || safe;
    const httpStatus = Number(res.status || 0);
    const contentType = sanitizeText(
      res.headers.get("content-type") || "",
      200,
    );

    const html = String((await res.text()) || "").slice(0, 800000);
    const contentLength = html.length;

    const absolutize = (url) => {
      try {
        return new URL(String(url || "").trim(), finalUrl).toString();
      } catch (err) {
        console.error("[affiliate preview error]", {
          targetUrl: safe,
          message: err?.message || String(err),
          stack: err?.stack || "",
        });
        return "";
      }
    };

    const firstMatch = (regex) => {
      const m = html.match(regex);
      return m && m[1] ? stripHtml(m[1]) : "";
    };

    const collect = (regex, mapper = (x) => x) => {
      const out = [];
      let m;
      while ((m = regex.exec(html)) !== null) {
        const raw = m[1] ? String(m[1]).trim() : "";
        const v = mapper(raw);
        if (v) out.push(v);
      }
      regex.lastIndex = 0;
      return out;
    };

    const normalizePrice = (value) => {
      if (value == null) return null;
      if (typeof value === "number" && Number.isFinite(value)) {
        return roundMoney(value);
      }

      const raw = String(value || "")
        .replace(/\u00a0/g, " ")
        .replace(/&nbsp;/gi, " ")
        .replace(/\s+/g, " ")
        .trim();

      if (!raw) return null;

      const cleaned = raw
        .replace(/[^\d,.\-]/g, "")
        .replace(/,(?=\d{3}\b)/g, "")
        .replace(/\.(?=\d{3}\b)/g, "");

      const commaCount = (cleaned.match(/,/g) || []).length;
      const dotCount = (cleaned.match(/\./g) || []).length;

      let normalized = cleaned;

      if (commaCount === 1 && dotCount === 0) {
        normalized = cleaned.replace(",", ".");
      } else if (commaCount > 1 && dotCount === 0) {
        normalized = cleaned.replace(/,/g, "");
      } else if (dotCount > 1 && commaCount === 0) {
        normalized = cleaned.replace(/\./g, "");
      } else if (commaCount === 1 && dotCount === 1) {
        if (cleaned.lastIndexOf(",") > cleaned.lastIndexOf(".")) {
          normalized = cleaned.replace(/\./g, "").replace(",", ".");
        } else {
          normalized = cleaned.replace(/,/g, "");
        }
      } else {
        normalized = cleaned.replace(/,/g, "");
      }

      const n = Number(normalized);
      return Number.isFinite(n) ? roundMoney(n) : null;
    };

    const tryPushImage = (bucket, url) => {
      const v = absolutize(url);
      if (v) bucket.push(v);
    };

    const titleMeta =
      firstMatch(
        /<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["'][^>]*>/i,
      ) ||
      firstMatch(
        /<meta[^>]+name=["']twitter:title["'][^>]+content=["']([^"']+)["'][^>]*>/i,
      ) ||
      firstMatch(
        /<meta[^>]+name=["']title["'][^>]+content=["']([^"']+)["'][^>]*>/i,
      ) ||
      firstMatch(/<title[^>]*>(.*?)<\/title>/i);

    const descriptionMeta =
      firstMatch(
        /<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["'][^>]*>/i,
      ) ||
      firstMatch(
        /<meta[^>]+name=["']twitter:description["'][^>]+content=["']([^"']+)["'][^>]*>/i,
      ) ||
      firstMatch(
        /<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["'][^>]*>/i,
      );

    const metaImages = [
      ...collect(
        /<meta[^>]+property=["']og:image(?::url)?["'][^>]+content=["']([^"']+)["'][^>]*>/gi,
        absolutize,
      ),
      ...collect(
        /<meta[^>]+name=["']twitter:image(?::src)?["'][^>]+content=["']([^"']+)["'][^>]*>/gi,
        absolutize,
      ),
      ...collect(
        /<meta[^>]+itemprop=["']image["'][^>]+content=["']([^"']+)["'][^>]*>/gi,
        absolutize,
      ),
      ...collect(
        /<link[^>]+rel=["']image_src["'][^>]+href=["']([^"']+)["'][^>]*>/gi,
        absolutize,
      ),
    ];

    const imgTagImages = [
      ...collect(/<img[^>]+src=["\x27]([^"\x27]+)["\x27][^>]*>/gi, absolutize),
      ...collect(
        /<img[^>]+data-src=["\x27]([^"\x27]+)["\x27][^>]*>/gi,
        absolutize,
      ),
      ...collect(
        /<img[^>]+data-lazy-src=["\x27]([^"\x27]+)["\x27][^>]*>/gi,
        absolutize,
      ),
      ...collect(
        /<img[^>]+data-image=["\x27]([^"\x27]+)["\x27][^>]*>/gi,
        absolutize,
      ),
      ...collect(
        /<img[^>]+data-zoom-image=["\x27]([^"\x27]+)["\x27][^>]*>/gi,
        absolutize,
      ),
      ...collect(
        /<img[^>]+data-large_image=["\x27]([^"\x27]+)["\x27][^>]*>/gi,
        absolutize,
      ),
      ...collect(
        /<img[^>]+data-original=["\x27]([^"\x27]+)["\x27][^>]*>/gi,
        absolutize,
      ),
    ];

    const srcsetImages = collect(
      /(?:srcset|data-srcset)=["\x27]([^"\x27]+)["\x27]/gi,
      (raw) => {
        const first = String(raw || "").split(",")[0] || "";
        const url = first.trim().split(/\s+/)[0] || "";
        return absolutize(url);
      },
    );

    const scriptImageCandidates = [
      ...(html.match(
        /https?:\/\/[^"' ]+\.(jpg|jpeg|png|webp)(?:\?[^"' ]*)?/gi,
      ) || []),
      ...(html.match(
        /https?:\/\/[^"' ]+\/is\/image\/[^"' )\\]+(?:\?[^"' )\\]*)?/gi,
      ) || []),
      ...(html.match(
        /https?:\/\/[^"' ]+\/content\/dam\/[^"' )\\]+(?:\?[^"' )\\]*)?/gi,
      ) || []),
      ...collect(/"image"\s*:\s*"(https?:\\\/\\\/[^\"]+)"/gi, (x) =>
        absolutize(String(x || "").replace(/\\\//g, "/")),
      ),
      ...collect(/"imageUrl"\s*:\s*"(https?:\\\/\\\/[^\"]+)"/gi, (x) =>
        absolutize(String(x || "").replace(/\\\//g, "/")),
      ),
      ...collect(/"primaryImage"\s*:\s*"(https?:\\\/\\\/[^\"]+)"/gi, (x) =>
        absolutize(String(x || "").replace(/\\\//g, "/")),
      ),
      ...collect(/"thumbnailUrl"\s*:\s*"(https?:\\\/\\\/[^\"]+)"/gi, (x) =>
        absolutize(String(x || "").replace(/\\\//g, "/")),
      ),
      ...collect(
        new RegExp(
          String.raw`"(?:image|imageUrl|primaryImage|thumbnailUrl|heroImage|galleryImage|mainImage)"\s*:\s*"([^"]*\\/is\\/image\\/[^"]+)"`,
          "gi",
        ),
        (x) => absolutize(String(x || "").replace(/\\\//g, "/")),
      ),
      ...collect(
        new RegExp(
          String.raw`"(?:image|imageUrl|primaryImage|thumbnailUrl|heroImage|galleryImage|mainImage)"\s*:\s*"([^"]*\\/content\\/dam\\/[^"]+)"`,
          "gi",
        ),
        (x) => absolutize(String(x || "").replace(/\\\//g, "/")),
      ),
    ]
      .map((x) => absolutize(String(x || "").replace(/\\\//g, "/")))
      .filter(Boolean)
      .filter((url) => {
        const u = String(url || "").toLowerCase();

        if (!u) return false;
        if (
          /(logo|icon|favicon|sprite|placeholder|avatar|instagram|facebook|twitter|linkedin|pinterest|youtube|whatsapp|telegram)/i.test(
            u,
          )
        )
          return false;
        if (/\.svg(?:[?#].*)?$/i.test(u)) return false;
        if (/\b(share|social|brand|badge)\b/i.test(u)) return false;
        if (/\/akam\/\d+\/pixel\b/i.test(u)) return false;
        if (/(?:^|[\/_\-.])pixel(?:[\/_\-.]|$)/i.test(u)) return false;

        if (/(\/is\/image\/|\/content\/dam\/)/i.test(u)) return true;

        if (
          /(product|products|prod|item|items|vehicle|vehicles|car|cars|auto|stock|stocklocator|gallery|detail|hero|media|image|images|offer|offers)/i.test(
            u,
          )
        )
          return true;

        return u.length > 80;
      });

    const scriptTitleCandidates = [
      ...collect(/"name"\s*:\s*"([^\"]+)"/gi, (x) =>
        stripHtml(String(x || "").trim()),
      ),
      ...collect(/"title"\s*:\s*"([^\"]+)"/gi, (x) =>
        stripHtml(String(x || "").trim()),
      ),
      ...collect(/"headline"\s*:\s*"([^\"]+)"/gi, (x) =>
        stripHtml(String(x || "").trim()),
      ),
    ].filter(Boolean);

    const scriptDescriptionCandidates = [
      ...collect(/"description"\s*:\s*"([^\"]+)"/gi, (x) =>
        stripHtml(String(x || "").trim()),
      ),
      ...collect(/"perex"\s*:\s*"([^\"]+)"/gi, (x) =>
        stripHtml(String(x || "").trim()),
      ),
      ...collect(/"summary"\s*:\s*"([^\"]+)"/gi, (x) =>
        stripHtml(String(x || "").trim()),
      ),
    ].filter(Boolean);

    const paragraphDescription =
      collect(/<p[^>]*>([\s\S]*?)<\/p>/gi, (x) =>
        stripHtml(String(x || "").trim()),
      ).find((x) => x && x.length >= 40) || "";

    const scriptJsonBlocks = collect(
      /<script[^>]+type=["\x27]application\/ld\+json["\x27][^>]*>([\s\S]*?)<\/script>/gi,
      (x) => String(x || "").trim(),
    );

    let jsonLdTitle = "";
    let jsonLdDescription = "";
    let jsonLdPriceNow = null;
    let jsonLdPriceWas = null;
    let jsonLdCurrency = "";
    const jsonLdImages = [];

    const inspectJsonLdNode = (node) => {
      if (!node) return;

      if (Array.isArray(node)) {
        for (const item of node) inspectJsonLdNode(item);
        return;
      }

      if (typeof node !== "object") return;

      if (!jsonLdTitle && typeof node.name === "string") {
        jsonLdTitle = stripHtml(node.name);
      }

      if (!jsonLdDescription && typeof node.description === "string") {
        jsonLdDescription = stripHtml(node.description);
      }

      if (typeof node.image === "string") {
        tryPushImage(jsonLdImages, node.image);
      } else if (Array.isArray(node.image)) {
        for (const img of node.image) {
          if (typeof img === "string") tryPushImage(jsonLdImages, img);
          else if (
            img &&
            typeof img === "object" &&
            typeof img.url === "string"
          ) {
            tryPushImage(jsonLdImages, img.url);
          }
        }
      } else if (node.image && typeof node.image === "object") {
        if (typeof node.image.url === "string")
          tryPushImage(jsonLdImages, node.image.url);
        if (typeof node.image.contentUrl === "string")
          tryPushImage(jsonLdImages, node.image.contentUrl);
      }

      const offers = node.offers;
      const inspectOffer = (offer) => {
        if (!offer || typeof offer !== "object") return;

        if (jsonLdPriceNow == null) {
          jsonLdPriceNow =
            normalizePrice(offer.price) ??
            normalizePrice(offer.lowPrice) ??
            normalizePrice(offer.priceSpecification?.price);
        }

        if (!jsonLdCurrency) {
          jsonLdCurrency = sanitizeText(
            offer.priceCurrency ||
              offer.priceSpecification?.priceCurrency ||
              "",
            12,
          );
        }

        const high =
          normalizePrice(offer.highPrice) ??
          normalizePrice(offer.priceSpecification?.maxPrice);

        if (
          jsonLdPriceWas == null &&
          high != null &&
          jsonLdPriceNow != null &&
          high > jsonLdPriceNow
        ) {
          jsonLdPriceWas = high;
        }
      };

      if (offers) {
        if (Array.isArray(offers)) {
          for (const offer of offers) inspectOffer(offer);
        } else {
          inspectOffer(offers);
        }
      }

      for (const value of Object.values(node)) {
        if (value && typeof value === "object") inspectJsonLdNode(value);
      }
    };

    for (const raw of scriptJsonBlocks) {
      try {
        const parsed = JSON.parse(raw);
        inspectJsonLdNode(parsed);
      } catch {}
    }

    const inlinePriceCandidates = [
      ...collect(/"price"\s*:\s*"([^"]+)"/gi, (x) => x),
      ...collect(/"price"\s*:\s*([0-9]+(?:[.,][0-9]+)?)/gi, (x) => x),
      ...collect(/"salePrice"\s*:\s*"([^"]+)"/gi, (x) => x),
      ...collect(/"salePrice"\s*:\s*([0-9]+(?:[.,][0-9]+)?)/gi, (x) => x),
      ...collect(/"currentPrice"\s*:\s*"([^"]+)"/gi, (x) => x),
      ...collect(/"currentPrice"\s*:\s*([0-9]+(?:[.,][0-9]+)?)/gi, (x) => x),
      ...collect(/"priceValue"\s*:\s*"([^"]+)"/gi, (x) => x),
      ...collect(/"priceValue"\s*:\s*([0-9]+(?:[.,][0-9]+)?)/gi, (x) => x),
    ]
      .map((x) => normalizePrice(x))
      .filter((x) => x != null);

    const inlineComparePriceCandidates = [
      ...collect(/"compareAtPrice"\s*:\s*"([^"]+)"/gi, (x) => x),
      ...collect(/"compareAtPrice"\s*:\s*([0-9]+(?:[.,][0-9]+)?)/gi, (x) => x),
      ...collect(/"originalPrice"\s*:\s*"([^"]+)"/gi, (x) => x),
      ...collect(/"originalPrice"\s*:\s*([0-9]+(?:[.,][0-9]+)?)/gi, (x) => x),
      ...collect(/"regularPrice"\s*:\s*"([^"]+)"/gi, (x) => x),
      ...collect(/"regularPrice"\s*:\s*([0-9]+(?:[.,][0-9]+)?)/gi, (x) => x),
      ...collect(/"oldPrice"\s*:\s*"([^"]+)"/gi, (x) => x),
      ...collect(/"oldPrice"\s*:\s*([0-9]+(?:[.,][0-9]+)?)/gi, (x) => x),
      ...collect(/"listPrice"\s*:\s*"([^"]+)"/gi, (x) => x),
      ...collect(/"listPrice"\s*:\s*([0-9]+(?:[.,][0-9]+)?)/gi, (x) => x),
      ...collect(/"strikeThroughPrice"\s*:\s*"([^"]+)"/gi, (x) => x),
      ...collect(
        /"strikeThroughPrice"\s*:\s*([0-9]+(?:[.,][0-9]+)?)/gi,
        (x) => x,
      ),
    ]
      .map((x) => normalizePrice(x))
      .filter((x) => x != null);

    const inlineCurrencyCandidates = [
      ...collect(/"priceCurrency"\s*:\s*"([^"]+)"/gi, (x) => x),
      ...collect(/"currency"\s*:\s*"([^"]+)"/gi, (x) => x),
      ...collect(/€/g, () => "EUR"),
      ...collect(/\$/g, () => "USD"),
      ...collect(/£/g, () => "GBP"),
      ...collect(/Kč|CZK/gi, () => "CZK"),
      ...collect(/CHF/gi, () => "CHF"),
      ...collect(/PLN|zł/gi, () => "PLN"),
      ...collect(/HUF|Ft/gi, () => "HUF"),
    ]
      .map((x) => normalizeAffiliateCurrency(x))
      .filter(Boolean);

    const h1Title = firstMatch(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
    const h2Title = firstMatch(/<h2[^>]*>([\s\S]*?)<\/h2>/i);

    const visiblePriceCandidates = [
      ...collect(
        />\s*([0-9]{1,3}(?:[\s.,][0-9]{3})*(?:[.,][0-9]{1,2})?)\s*(Kč|CZK|€|EUR|\$|USD|£|GBP|CHF|PLN|zł|HUF|Ft)\s*</gi,
        (x) => x,
      ),
      ...collect(
        />\s*(Kč|CZK|€|EUR|\$|USD|£|GBP|CHF|PLN|zł|HUF|Ft)\s*([0-9]{1,3}(?:[\s.,][0-9]{3})*(?:[.,][0-9]{1,2})?)\s*</gi,
        (x) => x,
      ),
      ...collect(
        /\b([0-9]{1,3}(?:[\s.,][0-9]{3})*(?:[.,][0-9]{1,2})?)\s*(Kč|CZK|€|EUR|\$|USD|£|GBP|CHF|PLN|zł|HUF|Ft)\b/gi,
        (x) => x,
      ),
    ]
      .map((x) => normalizePrice(x))
      .filter((x) => x != null && x > 0);

    const visibleCurrencyCandidates = [
      ...collect(
        />\s*[0-9][^<]{0,24}(Kč|CZK|€|EUR|\$|USD|£|GBP|CHF|PLN|zł|HUF|Ft)\s*</gi,
        (x) => x,
      ),
      ...collect(
        /\b(Kč|CZK|€|EUR|\$|USD|£|GBP|CHF|PLN|zł|HUF|Ft)\b/gi,
        (x) => x,
      ),
    ]
      .map((x) => normalizeAffiliateCurrency(x))
      .filter(Boolean);

    const title = sanitizeText(
      jsonLdTitle ||
        titleMeta ||
        h1Title ||
        h2Title ||
        scriptTitleCandidates[0] ||
        hostnameOf(finalUrl) ||
        "",
      180,
    );

    const description = sanitizeText(
      jsonLdDescription ||
        descriptionMeta ||
        scriptDescriptionCandidates[0] ||
        paragraphDescription ||
        "",
      4000,
    );

    const allImages = selectPreviewImages(
      [
        ...jsonLdImages,
        ...scriptImageCandidates,
        ...srcsetImages,
        ...imgTagImages,
        ...metaImages,
      ],
      {
        title,
        merchantDomain: hostnameOf(finalUrl),
        pageUrl: finalUrl,
        finalUrl,
      },
      12,
    );

    const filteredImages = allImages.filter(
      (url) => !isHardRejectedImageUrl(url),
    );

    const primaryImage = shouldRejectPrimaryImage(filteredImages[0] || "", {
      title,
      merchantDomain: hostnameOf(finalUrl),
      pageUrl: finalUrl,
      finalUrl,
    })
      ? ""
      : filteredImages[0] || "";

    const priceNow =
      jsonLdPriceNow != null
        ? jsonLdPriceNow
        : (inlinePriceCandidates.find((x) => x != null && x > 0) ??
          visiblePriceCandidates.find((x) => x != null && x > 0) ??
          null);

    const fallbackPriceWas = [
      ...inlineComparePriceCandidates,
      ...visiblePriceCandidates,
    ].find((x) => priceNow != null && x != null && x > priceNow);

    const priceWas =
      jsonLdPriceWas != null && priceNow != null && jsonLdPriceWas > priceNow
        ? jsonLdPriceWas
        : fallbackPriceWas != null
          ? fallbackPriceWas
          : null;

    const currency = normalizeAffiliateCurrency(
      jsonLdCurrency ||
        inlineCurrencyCandidates[0] ||
        visibleCurrencyCandidates[0] ||
        "",
    );

    const blockedSignals = [];
    if (
      /captcha|enable js|enable javascript|disable any ad blocker|forbidden|access denied/i.test(
        html,
      )
    ) {
      blockedSignals.push("blocked_html");
    }
    if (httpStatus === 403 || httpStatus === 429) {
      blockedSignals.push("blocked_status");
    }

    const preview = {
      finalUrl,
      title,
      description,
      imageUrl: primaryImage,
      gallery: filteredImages,
      merchantDomain: hostnameOf(finalUrl),
      priceNow,
      priceWas,
      currency,
      meta: {
        kind:
          priceNow != null || priceWas != null
            ? /(bmw|audi|mercedes|auto|stocklocator|vehicle|cars)/i.test(
                finalUrl,
              )
              ? "vehicle"
              : "product"
            : "unknown",
        extractionMode:
          jsonLdImages.length || jsonLdTitle || jsonLdDescription
            ? "jsonld"
            : scriptImageCandidates.length || scriptTitleCandidates.length
              ? "inline_json"
              : metaImages.length || titleMeta || descriptionMeta
                ? "html_meta"
                : blockedSignals.length
                  ? "blocked"
                  : "fallback",
        status: blockedSignals.length ? "BLOCKED" : "READY",
        blockedReason: blockedSignals.length ? blockedSignals.join(",") : "",
        confidence:
          allImages.length && title ? 0.82 : title || description ? 0.58 : 0.3,
        rawSignals: blockedSignals,
        httpStatus,
        contentType,
        contentLength,
      },
    };

    // TM_JS_PAGE_FALLBACK_V1
    const hasUniversalProductSignals =
      priceNow != null ||
      priceWas != null ||
      !!currency ||
      /""\s*:\s*"Product"|\bog:type\b[^>]+product|itemprop=["']price["']|priceCurrency|availability|sku|gtin|mpn|add to cart|add-to-cart|basket|cart|checkout|purchase|koupit|do košíku|do kosiku|vložit do košíku|vlozit do kosiku/i.test(
        html,
      );

    const looksWeakPreviewCard =
      preview.meta.kind === "unknown" ||
      preview.meta.extractionMode === "fallback" ||
      preview.meta.extractionMode === "blocked" ||
      preview.meta.status === "BLOCKED" ||
      !primaryImage ||
      filteredImages.length === 0 ||
      (!hasUniversalProductSignals && !priceNow && !priceWas && !currency);

    const shouldTryRenderedFallback =
      isJsDrivenPage(html) ||
      isJsHeavyPreviewHost(finalUrl) ||
      looksWeakPreviewCard;

    if (shouldTryRenderedFallback) {
      const rendered = await resolveAffiliateUrlPreviewRendered(finalUrl);

      if (
        rendered &&
        ((Array.isArray(rendered.gallery) && rendered.gallery.length > 0) ||
          rendered.imageUrl ||
          rendered.videoUrl ||
          rendered.title ||
          rendered.description)
      ) {
        preview.imageUrl = rendered.imageUrl || preview.imageUrl || "";
        preview.gallery =
          Array.isArray(rendered.gallery) && rendered.gallery.length > 0
            ? rendered.gallery.slice(0, 12)
            : preview.gallery;
        preview.title = rendered.title || preview.title;
        preview.description = rendered.description || preview.description;
        preview.merchantDomain =
          rendered.merchantDomain || preview.merchantDomain;
        preview.videoUrl = rendered.videoUrl || preview.videoUrl || "";
        preview.posterUrl =
          rendered.posterUrl ||
          rendered.imageUrl ||
          preview.posterUrl ||
          preview.imageUrl ||
          "";
        preview.mediaType =
          rendered.mediaType ||
          (preview.videoUrl ? "video" : preview.imageUrl ? "image" : "none");

        const prevMeta =
          preview.meta && typeof preview.meta === "object" ? preview.meta : {};
        const renderedMeta =
          rendered.meta && typeof rendered.meta === "object"
            ? rendered.meta
            : {};

        const mergedRawSignals = [
          ...(Array.isArray(prevMeta.rawSignals) ? prevMeta.rawSignals : []),
          ...(Array.isArray(renderedMeta.rawSignals)
            ? renderedMeta.rawSignals
            : []),
        ]
          .map((x) => sanitizeText(x, 80))
          .filter(Boolean)
          .filter((x, i, arr) => arr.indexOf(x) === i)
          .slice(0, 20);

        const renderedHasStrongSignals =
          !!rendered.imageUrl ||
          !!rendered.videoUrl ||
          (Array.isArray(rendered.gallery) && rendered.gallery.length > 0) ||
          rendered.priceNow != null ||
          rendered.priceWas != null ||
          !!sanitizeText(rendered.currency || "", 24);

        const mergedBlockedReason = sanitizeText(
          renderedHasStrongSignals
            ? renderedMeta.blockedReason || ""
            : prevMeta.blockedReason || renderedMeta.blockedReason || "",
          120,
        );

        const mergedStatus = (() => {
          const prevStatus = String(prevMeta.status || "")
            .trim()
            .toUpperCase();
          const nextStatus = String(renderedMeta.status || "")
            .trim()
            .toUpperCase();

          if (renderedHasStrongSignals && nextStatus === "READY")
            return "READY";
          if (nextStatus === "BLOCKED") return "BLOCKED";
          if (prevStatus === "BLOCKED") return "BLOCKED";
          if (nextStatus === "LIMITED") return "LIMITED";
          if (prevStatus === "LIMITED") return "LIMITED";
          if (nextStatus === "READY" || prevStatus === "READY") return "READY";
          return "READY";
        })();

        preview.meta = {
          ...prevMeta,
          ...renderedMeta,
          rawSignals: mergedRawSignals,
          status: mergedStatus,
          blockedReason: mergedBlockedReason,
          confidence:
            renderedMeta.confidence != null
              ? renderedMeta.confidence
              : prevMeta.confidence,
          fallback: {
            type: "rendered_shadow_dom",
            domain: hostnameOf(finalUrl),
          },
        };
      } else {
        preview.meta.status = "LIMITED";
        preview.meta.blockedReason = "js_required";
        preview.meta.fallback = {
          type: "no_images_js_page",
          domain: hostnameOf(finalUrl),
        };
      }
    }
    const isBadAffiliateMediaUrl = (value) => {
      const u = sanitizeUrl(value || "", 1000).toLowerCase();
      if (!u) return true;
      if (isPreviewNoiseUrl(u)) return true;
      if (
        /cross-domain-bridge|usercentrics|inputtools|\/tia\.png|product-rec\/recommended-for-you|\/fragments\/product-rec|app-qr|qrcode|qr-code|\/bannery\/|banner|cookie|consent|tracking|\/languages\/|web-static\/languages|flag|vlajka/i.test(
          u,
        )
      )
        return true;
      return false;
    };

    const isUsableAffiliateImageUrl = (value) => {
      const u = sanitizeUrl(value || "", 1000);
      if (!u || isBadAffiliateMediaUrl(u)) return false;
      return (
        /\.(?:jpg|jpeg|png|webp)(?:[?#].*)?$/i.test(u) ||
        /\/is\/image\/|\/content\/dam\/|\/foto\/|\/image\/|\/images\//i.test(u)
      );
    };

    const cleanedGallery = Array.isArray(preview.gallery)
      ? preview.gallery.filter((x) => isUsableAffiliateImageUrl(x)).slice(0, 12)
      : [];

    const cleanedPrimary = isUsableAffiliateImageUrl(preview.imageUrl || "")
      ? sanitizeUrl(preview.imageUrl || "", 1000)
      : "";

    preview.gallery = cleanedGallery;
    preview.imageUrl = cleanedPrimary || cleanedGallery[0] || "";
    preview.videoUrl = sanitizeUrl(preview.videoUrl || "", 1000);
    preview.posterUrl = (() => {
      const rawPoster = sanitizeUrl(
        preview.posterUrl || preview.imageUrl || "",
        1000,
      );
      if (isUsableAffiliateImageUrl(rawPoster)) return rawPoster;
      if (isUsableAffiliateImageUrl(preview.imageUrl || ""))
        return preview.imageUrl || "";
      return "";
    })();
    preview.mediaType = preview.videoUrl
      ? "video"
      : preview.imageUrl
        ? "image"
        : "none";

    const previewHasNoiseText =
      isPreviewNoiseText(preview.title || "") ||
      isPreviewNoiseText(preview.description || "") ||
      isPreviewNoiseText(preview.meta?.blockedReason || "");

    const previewHasBlockedSignals =
      /blocked_html|blocked_status|captcha|challenge|cloudflare/i.test(
        String(preview.meta?.blockedReason || ""),
      ) ||
      (Array.isArray(preview.meta?.rawSignals) &&
        preview.meta.rawSignals.some((x) =>
          /blocked_html|blocked_status|captcha|challenge|cloudflare/i.test(
            String(x || ""),
          ),
        ));

    const finalTitle = sanitizeText(preview.title || "", 180);
    const finalDescription = sanitizeText(preview.description || "", 4000);
    const finalTitleLc = finalTitle.toLowerCase();
    const finalDescLc = finalDescription.toLowerCase();
    const finalMerchant = sanitizeText(
      preview.merchantDomain || hostnameOf(finalUrl),
      240,
    ).toLowerCase();

    const finalHasPrice = preview.priceNow != null || preview.priceWas != null;
    const finalHasMedia =
      !!sanitizeUrl(preview.imageUrl || "", 1000) ||
      !!sanitizeUrl(preview.videoUrl || "", 1000) ||
      (Array.isArray(preview.gallery) && preview.gallery.length > 0);

    const looksBlockedText =
      /please enable js|disable any ad blocker|enable javascript|security check|verify you are human|captcha|cloudflare|challenge|access denied|forbidden|ověření zabezpečení|overeni zabezpeceni/i.test(
        finalTitle + " " + finalDescription,
      );

    const looksAuthWall =
      /auth_wall_or_login_page|js_required/i.test(
        String(preview.meta?.blockedReason || ""),
      ) ||
      /login|sign in|signin|register|registrace|přihlášení|prihlaseni|ověření zabezpečení|overeni zabezpeceni/i.test(
        finalTitleLc + " " + finalDescLc,
      );

    const looksHomepageLike =
      !finalHasMedia &&
      (finalTitleLc === finalMerchant ||
        /explore the latest|shop on|free shipping|official site|discover/i.test(
          finalTitleLc,
        ) ||
        /one-stop destination|free returns|shop now|new arrivals/i.test(
          finalDescLc,
        ));

    const looksWeakGeneric =
      !finalHasPrice &&
      !finalHasMedia &&
      (finalTitleLc.length < 4 || finalTitleLc === finalMerchant);

    const finalUrlLc = String(finalUrl || "").toLowerCase();
    const finalLooksProductUrl =
      /\/p\/|\/produkt|\/product|\/products|\/item|\/items|\/detail|\/offer|\/offers|\/dp\/|sku|catalog|katalog|\.html(?:[?#]|$)|\.htm(?:[?#]|$)/i.test(
        finalUrlLc,
      );

    const finalLooksCommercialTitle =
      /iphone|samsung|galaxy|nike|adidas|playstation|ps5|xbox|bmw|audi|mercedes|zetor|křeslo|kreslo|telefon|mobil|notebook|tv|televize|boty|tenisky|produkt|model|edition|gb|tb/i.test(
        finalTitleLc,
      );

    const finalLooksGenericStoreTitle =
      /^(výrobky|vyrobky|products|produkt|produkty|shop|obchod|home|homepage|domů|domu|shop by category|audioknihy|zákazníci často nakupují|zakaznici casto nakupuji|doporučeno pro vás|doporuceno pro vas|objevte a nakonfigurujte si všechny modely bmw\.?|alza\\.cz|datart\\.cz|zalando\\.cz|ikea\\.com)$/i.test(
        finalTitle,
      );

    const finalLooksHomepageUrl = /^https?:\/\/[^/]+\/?(?:[?#].*)?$/.test(
      finalUrl || "",
    );

    const looksFakePage =
      /page not found|access denied|error|not available|blocked|unfortunately we are unable/i.test(
        finalTitle + " " + finalDescription,
      );

    const finalKind = String(preview.meta?.kind || preview.kind || "")
      .trim()
      .toLowerCase();

    const finalKindProductLike =
      ["product", "vehicle", "promo"].includes(finalKind);

    const hasStrongProductSignals =
      !looksFakePage &&
      (
        finalHasPrice ||
        (finalKindProductLike && finalHasMedia) ||
        (finalHasMedia && finalLooksCommercialTitle) ||
        (finalHasMedia && finalLooksProductUrl)
      );

    const finalProductConfidence = hasStrongProductSignals;

    const finalLooksOnlyStore =
      !hasStrongProductSignals &&
      (
        finalLooksGenericStoreTitle ||
        finalLooksHomepageUrl ||
        !finalProductConfidence
      );

    if (
      looksFakePage ||
      (previewHasBlockedSignals &&
        !finalHasMedia &&
        !finalHasPrice &&
        finalTitleLc.length < 4) ||
      (looksBlockedText && !finalHasPrice)
    ) {
      preview.imageUrl = "";
      preview.gallery = [];
      preview.videoUrl = "";
      preview.posterUrl = "";
      preview.mediaType = "none";
      preview.priceNow = null;
      preview.priceWas = null;
      preview.currency = "";
      preview.meta = {
        ...(preview.meta || {}),
        status: "BLOCKED",
        blockedReason: sanitizeText(
          preview.meta?.blockedReason ||
            (previewHasBlockedSignals
              ? "blocked_preview_signals"
              : "blocked_or_challenge_page"),
          120,
        ),
        confidence:
          preview.meta?.confidence != null
            ? Math.min(Number(preview.meta.confidence) || 0, 0.12)
            : 0.12,
      };
    } else if (
      looksAuthWall ||
      finalLooksOnlyStore ||
      ((looksHomepageLike || looksWeakGeneric) && !finalProductConfidence)
    ) {
      // TM_AFFILIATE_UNIVERSAL_PREVIEW_FALLBACK_V7
      preview.meta = {
        ...(preview.meta || {}),
        status: "LIMITED",
        blockedReason: sanitizeText(
          looksAuthWall
            ? preview.meta?.blockedReason || "auth_wall_or_login_page"
            : "",
          120,
        ),
        confidence:
          preview.meta?.confidence != null
            ? Math.max(Number(preview.meta.confidence) || 0, 0.35)
            : 0.35,
        fallback: {
          type: looksAuthWall ? "auth_wall_preview_card" : "universal_url_card",
          domain: hostnameOf(finalUrl),
        },
      };
      // /TM_AFFILIATE_UNIVERSAL_PREVIEW_FALLBACK_V7
    }

    await savePreviewSnapshot(safe, preview);
    return preview;
  } catch (err) {
    const errMsg = sanitizeText(err?.message || "exception", 180);
    const fallback = {
      finalUrl: safe,
      title: hostnameOf(safe) || "Externi nabidka",
      description: "",
      imageUrl: "",
      gallery: [],
      videoUrl: "",
      posterUrl: "",
      mediaType: "none",
      merchantDomain: hostnameOf(safe),
      priceNow: null,
      priceWas: null,
      currency: "",
      meta: {
        kind: "unknown",
        extractionMode: "fallback",
        status: /abort|timeout/i.test(errMsg) ? "LIMITED" : "ERROR",
        blockedReason: errMsg,
        confidence: /abort|timeout/i.test(errMsg) ? 0.35 : 0.15,
        rawSignals: [errMsg],
        fallback: /abort|timeout/i.test(errMsg)
          ? { type: "universal_url_card", domain: hostnameOf(safe) }
          : null,
      },
    };

    try {
      await savePreviewSnapshot(safe, fallback);
    } catch {}

    return fallback;
  }
}

export default {
  resolveAffiliateUrlPreview,
};
