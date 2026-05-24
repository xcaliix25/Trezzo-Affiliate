function safeString(value) {
  return String(value || "").trim();
}

function safeUrl(value) {
  const raw = safeString(value);
  if (!raw) return "";
  try {
    const url = new URL(raw);
    return /^https?:$/i.test(url.protocol) ? url.toString() : "";
  } catch {
    return "";
  }
}

function lower(value) {
  return safeString(value).toLowerCase();
}

function uniqUrls(items = []) {
  const out = [];
  const seen = new Set();

  for (const raw of Array.isArray(items) ? items : []) {
    const url = safeUrl(raw);
    if (!url) continue;
    const key = url.trim();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(key);
  }

  return out;
}

export function scorePreviewImageCandidate(input = {}, ctx = {}) {
  const url = safeUrl(input.url || input.imageUrl || input.src || "");
  if (!url) return { url: "", score: -9999, reasons: ["empty_url"] };

  const u = lower(url);
  const reasons = [];
  let score = 0;

  const pathSignalsStrong = [
    "product",
    "products",
    "prod",
    "item",
    "items",
    "offer",
    "offers",
    "vehicle",
    "vehicles",
    "car",
    "cars",
    "auto",
    "stocklocator",
    "detail",
    "details",
    "gallery",
    "hero",
    "stage",
    "teaser",
    "media",
    "image",
    "images",
    "model",
    "models",
  ];

  const hardBadSignals = [
    "logo",
    "icon",
    "favicon",
    "sprite",
    "placeholder",
    "avatar",
    "badge",
    "brandmark",
    "instagram",
    "facebook",
    "twitter",
    "linkedin",
    "pinterest",
    "youtube",
    "whatsapp",
    "telegram",
  ];

  const softBadSignals = [
    "footer",
    "social",
    "share",
    "brand",
    "banner",
    "default",
  ];

  if (/\.(jpg|jpeg|png|webp)(?:[?#].*)?$/i.test(u)) {
    score += 45;
    reasons.push("raster_ext");
  }

  if (/\.svg(?:[?#].*)?$/i.test(u)) {
    score -= 90;
    reasons.push("svg_penalty");
  }

  for (const token of pathSignalsStrong) {
    if (u.includes(token)) {
      score += 14;
      reasons.push("path:" + token);
    }
  }

  for (const token of hardBadSignals) {
    if (u.includes(token)) {
      score -= 110;
      reasons.push("hard_bad:" + token);
    }
  }

  for (const token of softBadSignals) {
    if (u.includes(token)) {
      score -= 28;
      reasons.push("soft_bad:" + token);
    }
  }

  if (/\/footer\//i.test(u)) {
    score -= 120;
    reasons.push("footer_path");
  }

  if (/\/social\//i.test(u)) {
    score -= 120;
    reasons.push("social_path");
  }

  if (/\/content\/dam\//i.test(u)) {
    score += 6;
    reasons.push("dam_asset");
  }

  if (/stocklocator/i.test(u) && /(vehicle|detail|details|gallery|hero|stage|image)/i.test(u)) {
    score += 55;
    reasons.push("stocklocator_strong");
  }

  if (/bmw|audi|mercedes|skoda|volkswagen|porsche|toyota|ford|tesla/i.test(u)) {
    score += 6;
    reasons.push("auto_brand_context");
  }

  const title = lower(ctx.title || "");
  const merchantDomain = lower(ctx.merchantDomain || "");
  const pageUrl = lower(ctx.pageUrl || ctx.finalUrl || "");

  if (merchantDomain && u.includes(merchantDomain.replace(/^www\./, ""))) {
    score += 10;
    reasons.push("same_domain");
  }

  if (pageUrl && /stocklocator|vehicle|cars|auto|model|dealer/i.test(pageUrl)) {
    if (/vehicle|detail|details|gallery|hero|stage|model|cars|auto/i.test(u)) {
      score += 26;
      reasons.push("page_context_vehicle");
    }
  }

  if (title && /iphone|samsung|telefon|mobil|laptop|lednice|pračka|sluchátka/i.test(title)) {
    if (/product|prod|item|detail|gallery|hero|image/i.test(u)) {
      score += 20;
      reasons.push("page_context_product");
    }
  }

  const width = Number(input.width || 0);
  const height = Number(input.height || 0);

  if (Number.isFinite(width) && Number.isFinite(height) && width > 0 && height > 0) {
    const area = width * height;
    const ratio = width / height;

    if (area >= 200 * 200) {
      score += 20;
      reasons.push("min_area_ok");
    } else {
      score -= 35;
      reasons.push("min_area_bad");
    }

    if (area >= 600 * 600) {
      score += 18;
      reasons.push("large_area");
    }

    if (ratio > 0.45 && ratio < 2.4) {
      score += 10;
      reasons.push("usable_ratio");
    } else {
      score -= 12;
      reasons.push("weird_ratio");
    }
  }

  const alt = lower(input.alt || "");
  const nearbyText = lower(input.nearbyText || "");

  if (alt && /(product|offer|item|vehicle|car|model|gallery|image)/i.test(alt)) {
    score += 12;
    reasons.push("alt_good");
  }
  if (alt && /(logo|icon|instagram|facebook|youtube|linkedin)/i.test(alt)) {
    score -= 70;
    reasons.push("alt_bad");
  }

  if (nearbyText && /(product|offer|item|vehicle|car|model|gallery|image)/i.test(nearbyText)) {
    score += 10;
    reasons.push("nearby_good");
  }
  if (nearbyText && /(follow us|sledujte|instagram|facebook|youtube|linkedin|x.com|twitter)/i.test(nearbyText)) {
    score -= 70;
    reasons.push("nearby_bad");
  }

  if (u.length > 90) {
    score += 6;
    reasons.push("long_url_bonus");
  }

  return { url, score, reasons };
}

export function rankPreviewImageCandidates(items = [], ctx = {}) {
  const ranked = uniqUrls(items)
    .map((url) => scorePreviewImageCandidate({ url }, ctx))
    .sort((a, b) => b.score - a.score || b.url.length - a.url.length);

  return ranked;
}

export function selectPreviewImages(items = [], ctx = {}, limit = 12) {
  const ranked = rankPreviewImageCandidates(items, ctx);
  const usable = ranked.filter((row) => row.url && row.score > -40);
  return usable.slice(0, limit).map((row) => row.url);
}

export function shouldRejectPrimaryImage(url = "", ctx = {}) {
  const row = scorePreviewImageCandidate({ url }, ctx);
  if (!row.url) return true;
  if (row.score < 0) return true;

  const u = lower(row.url);

  if (/\/footer\//i.test(u)) return true;
  if (/\/social\//i.test(u)) return true;
  if (/(instagram|facebook|twitter|linkedin|pinterest|youtube)/i.test(u)) return true;
  if (/(logo|icon|favicon|sprite|avatar|badge|brandmark)/i.test(u)) return true;
  if (/\.svg(?:[?#].*)?$/i.test(u)) return true;

  return false;
}

export default {
  scorePreviewImageCandidate,
  rankPreviewImageCandidates,
  selectPreviewImages,
  shouldRejectPrimaryImage,
};
