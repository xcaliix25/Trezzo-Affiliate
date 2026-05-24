import { chromium } from "playwright";

export async function resolveAffiliateUrlPreviewRendered(url) {
  let browser;

  try {
    browser = await chromium.launch({
      headless: true,
    });

    const context = await browser.newContext({
      userAgent:
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36",
    });

    const page = await context.newPage();

    await page.goto(url, {
      waitUntil: "domcontentloaded",
      timeout: 30000,
    });

    // ⚡ počkej na JS (stocklocator apod.)
    await page.waitForTimeout(3000);

    const data = await page.evaluate(() => {
      const getImages = () => {
        const imgs = Array.from(document.querySelectorAll("img"));

        return imgs
          .map((img) => img.src || "")
          .filter((src) => src && src.startsWith("http"))
          .slice(0, 20);
      };

      return {
        title: document.title || "",
        images: getImages(),
      };
    });

    return {
      finalUrl: url,
      title: data.title,
      description: "",
      imageUrl: data.images[0] || "",
      gallery: data.images,
      merchantDomain: "",
      priceNow: null,
      priceWas: null,
      currency: "",
      meta: {
        kind: "rendered",
        extractionMode: "rendered",
        status: "READY",
        blockedReason: "",
        confidence: data.images.length ? 0.85 : 0.4,
      },
    };
  } catch (err) {
    return {
      finalUrl: url,
      title: "",
      description: "",
      imageUrl: "",
      gallery: [],
      merchantDomain: "",
      priceNow: null,
      priceWas: null,
      currency: "",
      meta: {
        kind: "rendered",
        extractionMode: "rendered",
        status: "ERROR",
        blockedReason: err?.message || "render_error",
        confidence: 0.1,
      },
    };
  } finally {
    if (browser) {
      try {
        await browser.close();
      } catch {}
    }
  }
}

export default {
  resolveAffiliateUrlPreviewRendered,
};
