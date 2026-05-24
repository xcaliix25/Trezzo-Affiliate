import { chromium } from "playwright";

function sanitizeText(value, max = 4000) {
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
    const u = new URL(raw);
    return /^https?:$/i.test(u.protocol) ? u.toString().slice(0, max) : "";
  } catch {
    return "";
  }
}

function absolutize(value, baseUrl) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  try {
    return sanitizeUrl(new URL(raw, baseUrl).toString(), 1000);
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

function parseMoneyLike(value) {
  if (value == null) return null;
  const raw = String(value).replace(/\s+/g, " ").trim();
  if (!raw) return null;

  const normalized = raw
    .replace(/[^0-9,.-]/g, "")
    .replace(/,(?=\d{1,2}\b)/g, ".")
    .replace(/,(?=\d{3}\b)/g, "")
    .replace(/(?<=\d)\.(?=\d{3}\b)/g, "");

  const n = Number(normalized);
  return Number.isFinite(n) ? n : null;
}

function normalizeCurrencyLike(value) {
  const raw = String(value || "")
    .trim()
    .toUpperCase();
  if (!raw) return "";
  if (/^(CZK|EUR|USD|GBP|PLN|HUF|RON)$/.test(raw)) return raw;
  if (/K[CČ]/.test(raw)) return "CZK";
  if (/Z[LŁ]/.test(raw)) return "PLN";
  if (/€/.test(raw)) return "EUR";
  if (/\$/.test(raw)) return "USD";
  if (/£/.test(raw)) return "GBP";
  return raw.slice(0, 12);
}

function sanitizeMerchantName(value) {
  return sanitizeText(value || "", 160);
}
function uniqUrls(items = []) {
  const out = [];
  const seen = new Set();
  for (const raw of Array.isArray(items) ? items : []) {
    const url = sanitizeUrl(raw, 1000);
    if (!url) continue;
    if (seen.has(url)) continue;
    seen.add(url);
    out.push(url);
  }
  return out;
}

function isBadImage(url = "") {
  const u = String(url || "").toLowerCase();
  if (!u) return true;

  if (/\/akam\/\d+\/pixel\b/i.test(u)) return true;
  if (/(?:^|[\/_.-])pixel(?:[\/_.-]|$)/i.test(u)) return true;
  if (/[?&](?:pixel|beacon|track|tracking)=/i.test(u)) return true;
  if (/\/footer\/social\//i.test(u)) return true;
  if (
    /instagram-default|facebook-default|linkedin-default|youtube-default/i.test(
      u,
    )
  )
    return true;
  if (/logo|icon|favicon|sprite|placeholder|avatar|badge|brandmark|qr|qrcode|app-qr|appstore|googleplay|google-play|navigation|menu|category|categorisation|placeholder|default/i.test(u))
    return true;
  if (
    /doubleclick|googletagmanager|google-analytics|analytics|hotjar|cookiebot/i.test(
      u,
    )
  )
    return true;
  if (/captcha-delivery|geo\.captcha|cloudflare|challenge/i.test(u))
    return true;
  if (/background-image|url\(|%7d|%7b|\{|\}|;\)|;left:|;top:/i.test(u))
    return true;
  if (/\/c\.js(?:[?#].*)?$/i.test(u)) return true;
  if (/\.(?:js|css)(?:[?#].*)?$/i.test(u)) return true;
  if (/^javascript:/i.test(u)) return true;
  if (/\.svg(?:[?#].*)?$/i.test(u)) return true;

  return false;
}

function isBadVideo(url = "") {
  const u = String(url || "").toLowerCase();
  if (!u) return true;
  if (/^javascript:/i.test(u)) return true;
  if (/\.(?:js|css|svg|jpg|jpeg|png|webp|gif)(?:[?#].*)?$/i.test(u)) return true;
  if (/captcha-delivery|geo\.captcha|cloudflare|challenge/i.test(u)) return true;
  if (/pixel|beacon|track|tracking|analytics|hotjar|cookiebot/i.test(u)) return true;
  if (/logo|icon|favicon|sprite|placeholder|avatar|badge|brandmark/i.test(u)) return true;
  return !(
    /\.(?:mp4|webm|mov|m4v|m3u8)(?:[?#].*)?$/i.test(u) ||
    /(?:video|videos|player|embed|media|stream|watch|reel|shorts)/i.test(u)
  );
}

function scoreImage(url = "", ctx = {}) {
  const u = String(url || "").toLowerCase();
  let score = 0;

  if (!u) return -9999;
  if (isBadImage(u)) return -999;

  if (/\.(jpg|jpeg|png|webp)(?:[?#].*)?$/i.test(u)) score += 40;
  if (/\/is\/image\//i.test(u)) score += 55;
  if (/\/content\/dam\//i.test(u)) score += 18;
  if (
    /(hero|gallery|vehicle|model|detail|image|offer|stock|cars|auto)/i.test(u)
  )
    score += 20;
  if (u.length > 90) score += 5;

  const pageUrl = String(ctx.pageUrl || "").toLowerCase();
  const title = String(ctx.title || "").toLowerCase();
  const merchantDomain = String(ctx.merchantDomain || "").toLowerCase();

  if (merchantDomain && u.includes(merchantDomain.replace(/^www\./, "")))
    score += 8;
  if (/stocklocator|vehicle|cars|auto|model/i.test(pageUrl)) score += 8;
  if (/bmw|audi|mercedes|tesla|skoda|ford|toyota/i.test(title)) score += 5;

  return score;
}

export async function resolveAffiliateUrlPreviewRendered(targetUrl) {
  const safe = sanitizeUrl(targetUrl, 1000);
  if (!safe) return null;

  let browser;
  let page;

  try {
    browser = await chromium.launch({
      headless: true,
      args: ["--disable-blink-features=AutomationControlled"],
    });

    page = await browser.newPage({
      userAgent:
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36",
      viewport: { width: 1440, height: 1200 },
      locale: "cs-CZ",
      extraHTTPHeaders: {
        "accept-language": "cs-CZ,cs;q=0.9,en;q=0.8",
      },
    });

    await page.goto(safe, {
      waitUntil: "domcontentloaded",
      timeout: 15000,
    });

    try {
      await page.waitForLoadState("networkidle", { timeout: 3000 });
    } catch {}

    try {
      await page.waitForTimeout(900);
    } catch {}

      const payload = await page.evaluate(() => {
        const pickText = (sel) => {
          const el = document.querySelector(sel);
          return el ? String(el.textContent || "").trim() : "";
        };

        const pickFirstText = (selectors = []) => {
          for (const sel of selectors) {
            const el = document.querySelector(sel);
            const txt = el
              ? String(el.textContent || "")
                  .replace(/\s+/g, " ")
                  .trim()
              : "";
            if (txt) return txt;
          }
          return "";
        };

        const pickAttr = (sel, attr) => {
          const el = document.querySelector(sel);
          return el ? String(el.getAttribute(attr) || "").trim() : "";
        };

        const safeJsonParse = (raw) => {
        try {
          return JSON.parse(raw);
        } catch {
          return null;
        }
      };

      const flattenJsonLd = (input, out = []) => {
        if (!input) return out;
        if (Array.isArray(input)) {
          input.forEach((x) => flattenJsonLd(x, out));
          return out;
        }
        if (typeof input === "object") {
          out.push(input);
          if (Array.isArray(input["@graph"])) {
            input["@graph"].forEach((x) => flattenJsonLd(x, out));
          }
        }
        return out;
      };

      const images = [];
      const videos = [];
      const seen = new Set();
      const seenVideo = new Set();

      const normalizeCollectedUrl = (v) => {
        const raw = String(v || "").trim();
        if (!raw) return "";

        const firstSrcsetPart = raw.split(",")[0] || "";
        const firstToken = firstSrcsetPart.trim().split(/\s+/)[0] || "";
        return firstToken.trim();
      };

      const push = (v) => {
        const s = normalizeCollectedUrl(v);
        if (!s) return;
        if (s === "about:blank") return;
        if (s.startsWith("data:")) return;
        if (shouldSkipUrl(s)) return;
        if (seen.has(s)) return;
        seen.add(s);
        images.push(s);
      };

      const pushVideo = (v) => {
        const s = normalizeCollectedUrl(v);
        if (!s) return;
        if (s === "about:blank") return;
        if (s.startsWith("data:")) return;
        if (shouldSkipUrl(s)) return;
        if (seenVideo.has(s)) return;
        seenVideo.add(s);
        videos.push(s);
      };

      const shouldSkipUrl = (v) => {
        const s = String(v || "")
          .trim()
          .toLowerCase();
        if (!s) return true;
        if (s.startsWith("data:")) return true;
        if (s.startsWith("javascript:")) return true;
        if (s.startsWith("blob:")) return true;
        if (s === "about:blank") return true;
        if (s.includes("googlemap-fallback")) return true;
        if (/captcha-delivery|geo\.captcha|cloudflare|challenge/i.test(s))
          return true;
        if (/background-image|url\(|%7d|%7b|\{|\}|;\)|;left:|;top:/i.test(s))
          return true;
        if (/\/c\.js(?:[?#].*)?$/i.test(s)) return true;
        if (/\.(?:js|css)(?:[?#].*)?$/i.test(s)) return true;
        return false;
      };

      const collectFromRoot = (root, depth = 0) => {
        if (!root || !root.querySelectorAll) return;
        if (depth > 8) return;

        root.querySelectorAll("img").forEach((img) => {
          [
            img.currentSrc,
            img.src,
            img.getAttribute("data-src"),
            img.getAttribute("data-lazy-src"),
            img.getAttribute("data-image"),
            img.getAttribute("data-zoom-image"),
            img.getAttribute("data-large_image"),
            img.getAttribute("data-original"),
              img.getAttribute("data-srcset"),
              img.getAttribute("data-background"),
              img.getAttribute("data-bg"),
              img.getAttribute("data-full"),
              img.getAttribute("data-fullscreen"),
              img.getAttribute("data-gallery"),
              img.getAttribute("data-carousel-image"),
          ].forEach((x) => {
            if (!shouldSkipUrl(x)) push(x);
          });
        });

        root.querySelectorAll("source").forEach((el) => {
          [el.src, el.getAttribute("src"), el.getAttribute("srcset")].forEach(
            (x) => {
              if (!shouldSkipUrl(x)) push(x);
            },
          );
        });

        root.querySelectorAll("video").forEach((el) => {
          [el.currentSrc, el.src].forEach((x) => {
            if (!shouldSkipUrl(x)) pushVideo(x);
          });
          [el.getAttribute("poster")].forEach((x) => {
            if (!shouldSkipUrl(x)) push(x);
          });
          el.querySelectorAll("source").forEach((source) => {
            [source.src, source.getAttribute("src")].forEach((x) => {
              if (!shouldSkipUrl(x)) pushVideo(x);
            });
          });
        });

        root.querySelectorAll("[style]").forEach((el) => {
          const style = String(el.getAttribute("style") || "");
          const m = style.match(/url\((["']?)(.*?)\1\)/i);
          if (m && m[2] && !shouldSkipUrl(m[2])) push(m[2]);
        });

        root.querySelectorAll("*").forEach((el) => {
          const names = el.getAttributeNames ? el.getAttributeNames() : [];
          for (const name of names) {
            if (
              !/(src|image|img|photo|media|poster|gallery|zoom|lazy|thumb|thumbnail)/i.test(
                name,
              )
            ) {
              continue;
            }
            const val = el.getAttribute(name);
            if (!shouldSkipUrl(val)) push(val);
          }
        });

        root.querySelectorAll("*").forEach((el) => {
          try {
            if (el.shadowRoot) collectFromRoot(el.shadowRoot, depth + 1);
          } catch {}
        });
      };

      collectFromRoot(document);

      [
        pickAttr('meta[property="og:image"]', "content"),
        pickAttr('meta[name="twitter:image"]', "content"),
        pickAttr('meta[property="twitter:image"]', "content"),
        pickAttr('meta[property="og:image:secure_url"]', "content"),
        pickAttr('meta[itemprop="image"]', "content"),
      ].forEach((x) => {
        if (!shouldSkipUrl(x)) push(x);
      });

      [
        pickAttr('meta[property="og:video"]', "content"),
        pickAttr('meta[property="og:video:url"]', "content"),
        pickAttr('meta[property="og:video:secure_url"]', "content"),
        pickAttr('meta[name="twitter:player"]', "content"),
        pickAttr('meta[name="twitter:player:stream"]', "content"),
      ].forEach((x) => {
        if (!shouldSkipUrl(x)) pushVideo(x);
      });

      const jsonLdNodes = Array.from(
        document.querySelectorAll('script[type="application/ld+json"]'),
      );

      const jsonLdObjects = [];
      jsonLdNodes.forEach((node) => {
        const parsed = safeJsonParse(String(node.textContent || "").trim());
        flattenJsonLd(parsed, jsonLdObjects);
      });

      let productNode = null;
      let offerNode = null;
      let brandName = "";
      let merchantName = "";
      let priceNow = null;
      let priceWas = null;
      let currency = "";
      let availability = "";
      let detectedKind = "unknown";

      for (const obj of jsonLdObjects) {
        const t = Array.isArray(obj["@type"])
          ? obj["@type"].join(",")
          : String(obj["@type"] || "");

        if (!productNode && /Product|ProductGroup/i.test(t)) {
          productNode = obj;
          detectedKind = "product";
        }
        if (!productNode && /Vehicle|Car/i.test(t)) {
          productNode = obj;
          detectedKind = "vehicle";
        }
        if (!offerNode && /Offer|AggregateOffer/i.test(t)) offerNode = obj;

        if (!merchantName) {
          merchantName = String(
            obj.seller?.name ||
              obj.store?.name ||
              obj.brand?.name ||
              obj.brand ||
              "",
          ).trim();
        }
      }

      if (productNode) {
        brandName = String(
          productNode.brand?.name || productNode.brand || "",
        ).trim();
        availability = String(productNode.offers?.availability || "").trim();

        [productNode.image, productNode.thumbnailUrl].forEach((x) => {
          if (Array.isArray(x)) x.forEach((u) => !shouldSkipUrl(u) && push(u));
          else if (!shouldSkipUrl(x)) push(x);
        });
      }

      const offers = productNode?.offers || offerNode || null;
      if (offers) {
        const firstOffer = Array.isArray(offers) ? offers[0] : offers;
        priceNow =
          firstOffer?.price ??
          firstOffer?.lowPrice ??
          firstOffer?.highPrice ??
          null;
        currency = String(firstOffer?.priceCurrency || "").trim();
        availability =
          availability || String(firstOffer?.availability || "").trim();
      }

      const visibleTitle = pickFirstText([
        "h1",
        "main h1",
        "article h1",
        "[class*=title i]",
        "[class*=name i]",
      ]);

      const metaTitle =
        pickAttr('meta[property="og:title"]', "content") ||
        pickAttr('meta[name="twitter:title"]', "content") ||
        pickAttr('meta[name="title"]', "content") ||
        "";

      const badVisibleTitle =
        /^(shop by category|výrobky|vyrobky|products|produkt|produkty|shop|obchod|home|homepage|domů|domu|audioknihy|zákazníci často nakupují|zakaznici casto nakupuji)$/i.test(
          String(visibleTitle || "").trim(),
        );

      const rawTitle =
        String(productNode?.name || "").trim() ||
        (badVisibleTitle ? "" : visibleTitle) ||
        String(metaTitle || "").trim() ||
        document.title ||
        merchantName ||
        brandName;

      const visibleDescription = pickFirstText([
        "[class*=description i]",
        "[class*=summary i]",
        "main p",
        "article p",
      ]);

      const rawDescription =
        String(productNode?.description || "").trim() ||
        visibleDescription ||
        "";

      const kindUrl = String(location.href || "").toLowerCase();
      const kindTitle = String(rawTitle || metaTitle || document.title || "").toLowerCase();
      if (detectedKind === "unknown") {
        if (/skoda|bmw|audi|mercedes|tesla|vehicle|car|modely|all-models|stocklocator/i.test(kindUrl + " " + kindTitle)) {
          detectedKind = "vehicle";
        } else if (/iphone|galaxy|samsung|apple|nike|adidas|playstation|ps5|xbox|air force|samba|kodiaq|product|produkt|shoes|phone|smartphone/i.test(kindUrl + " " + kindTitle)) {
          detectedKind = "product";
        } else if (/brand|promo|campaign|launch|overview|features|highlights/i.test(kindUrl + " " + kindTitle)) {
          detectedKind = "promo";
        }
      }

      return {
        finalUrl: location.href,
        title: rawTitle,
        description: rawDescription,
        images,
        videos,
        merchantName,
        brandName,
        priceNow,
        priceWas,
        currency,
        availability,
      kind: detectedKind,
        };
    });
    const finalUrl =
      sanitizeUrl(payload?.finalUrl || page.url() || safe, 1000) || safe;
    const merchantDomain = hostnameOf(finalUrl);
    const merchantName = sanitizeMerchantName(
      payload?.merchantName || payload?.brandName || merchantDomain || "",
    );

      const normalized = uniqUrls(
        (payload?.images || []).map((x) => absolutize(x, finalUrl)),
      );

      const normalizedVideos = uniqUrls(
        (payload?.videos || []).map((x) => absolutize(x, finalUrl)),
      ).filter((x) => !isBadVideo(x));

      const authLikeUrl =
        /\/login(?:[./?]|$)|\/register(?:[./?]|$)|login_scene=|refer_page_name=home|signin|sign-in|signup|sign-up|auth/i.test(
          finalUrl,
        );

      const authLikeTitle =
        /přihlášení|prihlaseni|registrace|register|sign in|signin|log in|login|account/i.test(
          payload?.title || "",
        );

      const ranked = normalized
        .filter((x) => !isBadImage(x))
        .filter((x) => {
          const u = String(x || "").toLowerCase();
          if (!u) return false;
          if (
            /paypal|login|signin|sign-in|signup|sign-up|register|account|avatar|icon|badge|sprite|flag|bgcountry|social|payment|captcha|challenge|qr|qrcode|app-qr|appstore|googleplay|google-play|navigation|menu|category|categorisation/i.test(
              u
            )
          ) return false;
          return true;
        })
        .map((url) => ({
          url,
          score: scoreImage(url, {
            pageUrl: finalUrl,
            title: payload?.title || "",
            merchantDomain,
          }),
        }))
        .sort((a, b) => b.score - a.score || b.url.length - a.url.length)
        .map((x) => x.url)
        .slice(0, 40);

      const primary = ranked[0] || "";
      const primaryVideo = normalizedVideos[0] || "";
      const mediaType = primaryVideo ? "video" : primary ? "image" : "none";
      const priceNow = parseMoneyLike(payload?.priceNow);
      const priceWas = parseMoneyLike(payload?.priceWas);
      const currency = normalizeCurrencyLike(payload?.currency);

      const cleanTitle = sanitizeText(payload?.title || merchantName || "", 180);
      const cleanDescription = sanitizeText(payload?.description || "", 4000);
      const hasPrice = priceNow != null || priceWas != null;
      const hasStrongImage = ranked.length > 0;
      const titleLc = String(cleanTitle || "").toLowerCase();
      const descLc = String(cleanDescription || "").toLowerCase();

      const looksBlocked =
        /please enable js|disable any ad blocker|enable javascript|security check|verify you are human|captcha|cloudflare|challenge|access denied|forbidden/i.test(
          cleanTitle + " " + cleanDescription,
        );

      const looksAuthWall =
        authLikeUrl ||
        authLikeTitle ||
        /přihlášení|prihlaseni|registrace|register|sign in|signin|log in|login|account/i.test(
          titleLc + " " + descLc,
        );

      const looksHomepage =
        !hasPrice &&
        (
          cleanTitle === merchantDomain ||
          cleanTitle === merchantName ||
          /explore the latest|shop on|free shipping|home page|official site|discover/i.test(
            cleanTitle,
          ) ||
          /one-stop destination|free returns|shop now|new arrivals/i.test(
            descLc,
          )
        );

      const looksWeakGeneric =
        !hasPrice &&
        (
          cleanTitle.length < 4 ||
          cleanTitle === merchantName ||
          cleanTitle === merchantDomain
        );

      const finalStatus = looksBlocked && !primaryVideo && !cleanTitle
        ? "BLOCKED"
        : looksAuthWall
          ? "LIMITED"
          : (looksHomepage || looksWeakGeneric) && !hasPrice && !hasStrongImage && !primaryVideo
            ? "LIMITED"
            : hasStrongImage || hasPrice || cleanTitle
              ? "READY"
              : "LIMITED";

      const finalBlockedReason = looksBlocked && !primaryVideo && !cleanTitle
        ? "blocked_or_challenge_page"
        : looksAuthWall
          ? "auth_wall_or_login_page"
          : looksHomepage
            ? "homepage_not_product"
            : looksWeakGeneric
              ? "weak_generic_page"
              : "";

      const finalConfidence = looksBlocked
        ? 0.12
        : looksAuthWall
          ? 0.18
          : (hasStrongImage || primaryVideo) && hasPrice && cleanTitle
            ? 0.93
            : ((hasStrongImage || primaryVideo) && cleanTitle) || hasPrice
              ? 0.72
              : cleanTitle
                ? 0.45
                : 0.2;

      return {
        finalUrl,
        title: cleanTitle,
        description: cleanDescription,
        imageUrl: finalStatus === "READY" ? primary : "",
        gallery: finalStatus === "READY" ? ranked : [],
        videoUrl: finalStatus === "READY" ? primaryVideo : "",
        posterUrl: finalStatus === "READY" ? primary : "",
        mediaType: finalStatus === "READY" ? mediaType : "none",
        merchantDomain,
        merchantName,
        kind: sanitizeText(payload?.kind || "unknown", 40),
        priceNow: finalStatus === "BLOCKED" ? null : priceNow,
        priceWas: finalStatus === "BLOCKED" ? null : priceWas,
        currency: finalStatus === "BLOCKED" ? "" : currency,
        availability: sanitizeText(payload?.availability || "", 120),
        meta: {
          extractionMode: "rendered",
          kind: sanitizeText(payload?.kind || "unknown", 40),
          status: finalStatus,
          blockedReason: finalBlockedReason,
          confidence: finalConfidence,
        },
      };
  } catch (err) {
    return {
      finalUrl: safe,
      title: hostnameOf(safe) || "Externi nabidka",
      description: "",
      imageUrl: "",
      gallery: [],
      videoUrl: "",
      posterUrl: "",
      mediaType: "none",
      merchantDomain: hostnameOf(safe),
      meta: {
        extractionMode: "rendered",
        status: "ERROR",
        blockedReason: sanitizeText(err?.message || "render_exception", 120),
        confidence: 0.15,
      },
    };
  } finally {
    try {
      if (page) await page.close();
    } catch {}
    try {
      if (browser) await browser.close();
    } catch {}
  }
}

export default {
  resolveAffiliateUrlPreviewRendered,
};
