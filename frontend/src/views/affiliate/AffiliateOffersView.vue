<template>
  <div class="tm-page">
    <div class="tm-bg-orbit"></div>
    <div class="tm-bg-grid"></div>

    <main class="tm-main">
        <section class="tm-card tm-library-head">
          <div class="tm-library-head__main">
            <p class="tm-kicker">🗂 Affiliate Social • Moje nabídky</p>

            <div class="tm-library-head__title-row">
              <div>
                <h1>Knihovna mých affiliate nabídek</h1>
                <p class="tm-subtitle tm-subtitle--compact">
                  Produkty z e-shopů, firem a dealerů připravené ke sdílení.
                </p>
              </div>

              <div class="tm-library-head__actions">
                <button
                  type="button"
                  class="tm-btn tm-btn-primary"
                  @click="goToAffiliateCenter"
                >
                  ➕ Vytvořit nabídku
                </button>
                <button
                  type="button"
                  class="tm-btn tm-btn-ghost"
                  :disabled="loading"
                  @click="reloadLibrary"
                >
                  {{ loading ? "Načítám…" : "🔄 Obnovit" }}
                </button>
              </div>
            </div>

            <div class="tm-library-strip">
              <span class="tm-library-pill"><strong>{{ totalOffers }}</strong><span>nabídek</span></span>
              <span class="tm-library-pill"><strong>{{ activeOffers }}</strong><span>aktivní</span></span>
              <span class="tm-library-pill"><strong>{{ formatNumber(totalClicks) }}</strong><span>kliků</span></span>
              <span class="tm-library-pill"><strong>{{ formatNumber(totalConversions) }}</strong><span>konverzí</span></span>
            </div>

            <p v-if="flashMessage" class="tm-flash" aria-live="polite">
              {{ flashMessage }}
            </p>
          </div>
        </section>
      <section class="tm-card tm-toolbar-card">
        <div class="tm-toolbar">
          <label class="tm-search">
            <span class="tm-search__icon">🔎</span>
            <input
              v-model.trim="query"
              type="text"
              class="tm-search__input"
              placeholder="Hledat název, partnera, doménu nebo typ obsahu…"
            />
          </label>

          <div class="tm-toolbar-controls">
            <select v-model="sourceFilter" class="tm-select">
              <option value="ALL">Všechny zdroje</option>
              <option v-for="src in availableSources" :key="src" :value="src">
                {{ src }}
              </option>
            </select>

            <select v-model="contentTypeFilter" class="tm-select">
              <option value="ALL">Všechny typy</option>
              <option value="PRODUCT">Produkty</option>
              <option value="VIDEO">Videa</option>
              <option value="DEAL">Dealy</option>
              <option value="BRANDED">Brand obsah</option>
            </select>

            <select v-model="sortMode" class="tm-select">
              <option value="NEWEST">Nejnovější</option>
              <option value="OLDEST">Nejstarší</option>
              <option value="BEST_COMMISSION">Nejvyšší výdělek</option>
              <option value="BEST_OPENS">Nejvíc opens</option>
              <option value="BEST_CLICKS">Nejvíc kliků</option>
              <option value="BEST_CONVERSIONS">Nejvíc konverzí</option>
              <option value="TITLE_ASC">A → Z</option>
            </select>
          </div>
        </div>

        <div class="tm-filter-chips">
          <button
            type="button"
            class="tm-chip"
            :class="{ 'tm-chip--active': contentTypeFilter === 'ALL' }"
            @click="contentTypeFilter = 'ALL'"
          >
            Vše
          </button>
          <button
            type="button"
            class="tm-chip"
            :class="{ 'tm-chip--active': contentTypeFilter === 'PRODUCT' }"
            @click="contentTypeFilter = 'PRODUCT'"
          >
            🛍 Produkty
          </button>
          <button
            type="button"
            class="tm-chip"
            :class="{ 'tm-chip--active': contentTypeFilter === 'VIDEO' }"
            @click="contentTypeFilter = 'VIDEO'"
          >
            🎬 Videa
          </button>
          <button
            type="button"
            class="tm-chip"
            :class="{ 'tm-chip--active': contentTypeFilter === 'DEAL' }"
            @click="contentTypeFilter = 'DEAL'"
          >
            🔥 Dealy
          </button>
          <button
            type="button"
            class="tm-chip"
            :class="{ 'tm-chip--active': contentTypeFilter === 'BRANDED' }"
            @click="contentTypeFilter = 'BRANDED'"
          >
            🚗 Brand obsah
          </button>
        </div>
      </section>

      <section
        v-if="errorMessage"
        class="tm-card tm-error-card"
        aria-live="polite"
      >
        <strong>Načtení knihovny se nepodařilo.</strong>
        <p>{{ errorMessage }}</p>
      </section>

      <section v-else-if="loading" class="tm-card tm-empty-card">
        <div class="tm-empty">
          <div class="tm-empty__icon">⏳</div>
          <h2>Načítám tvoje nabídky…</h2>
          <p>Čekám na reálná data z affiliate backendu.</p>
        </div>
      </section>

      <section
        v-else-if="visibleOffers.length === 0"
        class="tm-card tm-empty-card"
      >
        <div class="tm-empty">
          <div class="tm-empty__icon">🗃️</div>
          <h2>Žádné nabídky k zobrazení</h2>
          <p>
            Buď ještě nemáš žádný publikovaný affiliate obsah, nebo aktuální
            filtr nic nevrátil.
          </p>
          <button
            type="button"
            class="tm-btn tm-btn-primary"
            @click="goToAffiliateCenter"
          >
            ➕ Vytvořit nabídku
          </button>
        </div>
      </section>

      <section v-else class="tm-offers-grid">
        <article
          v-for="offer in visibleOffers"
          :key="offer.id"
          class="tm-card tm-offer-card"
        >
          <div
            class="tm-offer-media"
            :class="{ 'tm-offer-media--empty': !offer.mediaUrl }"
          >
            <img
              v-if="offer.mediaUrl"
              :src="offer.mediaUrl"
              :alt="offer.title"
              class="tm-offer-media__img"
            />
            <div v-else class="tm-offer-media__fallback">
              <span class="tm-offer-media__icon">
                {{
                  offer.contentType === "VIDEO"
                    ? "🎬"
                    : offer.contentType === "DEAL"
                      ? "🔥"
                      : offer.contentType === "BRANDED"
                        ? "🚗"
                        : "🛍️"
                }}
              </span>
              <strong>{{ offer.sourceName }}</strong>
              <span>{{ offer.domain || "externí zdroj" }}</span>
            </div>

            <div class="tm-offer-badges">
              <span class="tm-badge">{{ offer.statusLabel }}</span>
              <span class="tm-badge tm-badge--accent">{{
                offer.contentTypeLabel
              }}</span>
            </div>
          </div>

          <div class="tm-offer-body">
            <div class="tm-offer-head">
              <div>
                <h3 class="tm-offer-title">{{ offer.title || "Bez názvu" }}</h3>
                <p class="tm-offer-source">
                  {{ offer.sourceName }}
                  <span v-if="offer.domain">• {{ offer.domain }}</span>
                </p>
              </div>
              <span class="tm-offer-date">{{
                formatDateTime(offer.createdAt)
              }}</span>
            </div>

            <p class="tm-offer-desc">
              {{ offer.description || "Bez popisu." }}
            </p>

            <div class="tm-offer-meta">
              <span class="tm-meta-pill"
                >👁 {{ formatNumber(offer.stats.opens) }}</span
              >
              <span class="tm-meta-pill"
                >🖱 {{ formatNumber(offer.stats.clicks) }}</span
              >
              <span class="tm-meta-pill"
                >🛒 {{ formatNumber(offer.stats.conversions) }}</span
              >
              <span class="tm-meta-pill"
                >🔁 {{ formatNumber(offer.stats.shares) }}</span
              >
            </div>

            <div class="tm-offer-footer">
              <div class="tm-offer-pricing">
                <strong v-if="offer.priceNowLabel" class="tm-price-now">
                  {{ offer.priceNowLabel }}
                </strong>
                <span v-if="offer.priceWasLabel" class="tm-price-was">
                  {{ offer.priceWasLabel }}
                </span>
              </div>

              <div class="tm-offer-actions">
                <button
                  type="button"
                  class="tm-btn tm-btn-ghost"
                  @click="previewOffer(offer)"
                >
                  Náhled
                </button>
                <button
                  type="button"
                  class="tm-btn tm-btn-primary"
                  @click="openTarget(offer)"
                >
                  Otevřít cíl
                </button>
              </div>
            </div>

            <div class="tm-offer-disabled">
              <span
                >Úpravy / archivace / smazání / crosspost do Trezzo Social</span
              >
              <strong>zatím backend route nepotvrdil</strong>
            </div>
          </div>
        </article>
      </section>
    </main>
  </div>
</template>

<script setup>
import ENDPOINTS from "@/api/endpoints.js";
import httpClient from "@/services/httpClient.js";
import { computed, onMounted, ref } from "vue";
import { useRouter } from "vue-router";

const router = useRouter();

const loading = ref(false);
const errorMessage = ref("");
const flashMessage = ref("");

const query = ref("");
const sourceFilter = ref("ALL");
const contentTypeFilter = ref("ALL");
const sortMode = ref("NEWEST");

const offers = ref([]);

function setFlash(text) {
  flashMessage.value = String(text || "").trim();
  if (typeof window !== "undefined") {
    window.clearTimeout(setFlash._t);
    setFlash._t = window.setTimeout(() => {
      flashMessage.value = "";
    }, 2600);
  }
}

async function apiFetch(path, options = {}) {
  return await httpClient.request(path, options);
}

function normalizeContentType(item) {
  const postType = String(item?.postType || "").toUpperCase();
  if (
    postType === "FLASH_DEAL" ||
    postType === "DEALER_OFFER" ||
    postType === "PROMO"
  ) {
    return "DEAL";
  }
  if (postType === "PRODUCT_DROP" || postType === "AFFILIATE_SOCIAL_ORDER") {
    return "PRODUCT";
  }
  if (
    String(item?.sourcePlatform || "")
      .toLowerCase()
      .includes("youtube") ||
    String(item?.sourcePlatform || "")
      .toLowerCase()
      .includes("video")
  ) {
    return "VIDEO";
  }
  if (postType === "AFFILIATE_SOCIAL_CLICK") {
    return "BRANDED";
  }
  return "PRODUCT";
}

function normalizeOffer(item) {
  const stats = item?.stats && typeof item.stats === "object" ? item.stats : {};
  const sourceName =
    String(
      item?.merchantName ||
        item?.brand ||
        item?.sourcePlatform ||
        item?.merchantDomain ||
        "Externí zdroj",
    ).trim() || "Externí zdroj";

  const domain = String(item?.merchantDomain || "").trim();
  const mediaUrl =
    String(item?.imageUrl || "").trim() ||
    (Array.isArray(item?.gallery) && item.gallery.length
      ? String(item.gallery[0] || "").trim()
      : "");

  const contentType = normalizeContentType(item);

  return {
    id: String(item?.id || ""),
    createdAt: item?.createdAt || item?.publishedAt || null,
    status: item?.isActive === false ? "ARCHIVED" : "ACTIVE",
    statusLabel: item?.isActive === false ? "Archivovaná" : "Aktivní",
    isActive: item?.isActive !== false,
    title: String(item?.title || "").trim(),
    description: String(item?.description || "").trim(),
    sourceName,
    domain,
    contentType,
    contentTypeLabel:
      contentType === "VIDEO"
        ? "Video"
        : contentType === "DEAL"
          ? "Deal"
          : contentType === "BRANDED"
            ? "Brand obsah"
            : "Produkt",
    mediaUrl,
    currency:
      String(item?.currency || "CZK")
        .trim()
        .toUpperCase() || "CZK",
    targetUrl: String(item?.targetUrl || "").trim(),
    commissionRate:
      item?.commissionRate != null &&
      Number.isFinite(Number(item.commissionRate))
        ? Number(item.commissionRate)
        : null,
    priceNow:
      item?.priceNow != null && Number.isFinite(Number(item.priceNow))
        ? Number(item.priceNow)
        : null,
    priceWas:
      item?.priceWas != null && Number.isFinite(Number(item.priceWas))
        ? Number(item.priceWas)
        : null,
    priceNowLabel:
      item?.priceNow != null && Number(item.priceNow) > 0
        ? formatMoney(item.priceNow, item?.currency || "CZK")
        : "",
    priceWasLabel:
      item?.priceWas != null && Number(item.priceWas) > 0
        ? formatMoney(item.priceWas, item?.currency || "CZK")
        : "",
    stats: {
      opens: Number(stats?.opens || 0),
      clicks: Number(stats?.clicks || 0),
      conversions: Number(stats?.conversions || 0),
      shares: Number(stats?.shares || 0),
      commissionRevenue: Number(stats?.commissionRevenue || 0),
    },
  };
}

async function fetchLibrary() {
  loading.value = true;
  errorMessage.value = "";

  try {
    const path = `${ENDPOINTS.affiliate.me}/feed?limit=100`;
    const res = await apiFetch(path);
    const items = Array.isArray(res?.data?.items) ? res.data.items : [];

    offers.value = items
      .filter(
        (item) => String(item?.type || "").toUpperCase() === "SOCIAL_POST",
      )
      .map(normalizeOffer);
  } catch (err) {
    console.error("AffiliateOffersView fetchLibrary error:", err);
    errorMessage.value =
      err?.response?.data?.message ||
      err?.message ||
      "Nepodařilo se načíst knihovnu affiliate nabídek.";
    offers.value = [];
  } finally {
    loading.value = false;
  }
}

function formatNumber(value) {
  return new Intl.NumberFormat("cs-CZ").format(Number(value || 0));
}

function formatMoney(value, currency = "CZK") {
  const n = Number(value || 0);
  try {
    return new Intl.NumberFormat("cs-CZ", {
      style: "currency",
      currency: String(currency || "CZK").toUpperCase(),
      maximumFractionDigits: 0,
    }).format(n);
  } catch {
    return `${n} ${currency}`;
  }
}

function formatPercent(rate) {
  const n = Number(rate || 0) * 100;
  return `${new Intl.NumberFormat("cs-CZ", {
    maximumFractionDigits: 1,
  }).format(n)} %`;
}

function formatDateTime(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("cs-CZ", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(d);
}

const availableSources = computed(() => {
  const uniq = new Set();
  for (const item of offers.value) {
    const src = String(item?.sourceName || "").trim();
    if (src) uniq.add(src);
  }
  return Array.from(uniq).sort((a, b) => a.localeCompare(b, "cs"));
});

const visibleOffers = computed(() => {
  const q = String(query.value || "")
    .trim()
    .toLowerCase();
  let rows = [...offers.value];

  if (sourceFilter.value !== "ALL") {
    rows = rows.filter((item) => item.sourceName === sourceFilter.value);
  }

  if (contentTypeFilter.value !== "ALL") {
    rows = rows.filter((item) => item.contentType === contentTypeFilter.value);
  }

  if (q) {
    rows = rows.filter((item) =>
      [
        item.title,
        item.description,
        item.sourceName,
        item.domain,
        item.contentType,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(q),
    );
  }

  rows.sort((a, b) => {
    if (sortMode.value === "OLDEST") {
      return String(a.createdAt || "").localeCompare(String(b.createdAt || ""));
    }
    if (sortMode.value === "BEST_COMMISSION") {
      return (
        Number((b && b.stats && b.stats.commissionRevenue) || 0) -
        Number((a && a.stats && a.stats.commissionRevenue) || 0)
      );
    }
    if (sortMode.value === "BEST_OPENS") {
      return Number(b.stats?.opens || 0) - Number(a.stats?.opens || 0);
    }
    if (sortMode.value === "BEST_CLICKS") {
      return Number(b.stats?.clicks || 0) - Number(a.stats?.clicks || 0);
    }
    if (sortMode.value === "BEST_CONVERSIONS") {
      return (
        Number(b.stats?.conversions || 0) - Number(a.stats?.conversions || 0)
      );
    }
    if (sortMode.value === "TITLE_ASC") {
      return String(a.title || "").localeCompare(String(b.title || ""), "cs");
    }
    return String(b.createdAt || "").localeCompare(String(a.createdAt || ""));
  });

  return rows;
});

const totalOffers = computed(() => offers.value.length);
const totalClicks = computed(() =>
  offers.value.reduce((sum, item) => sum + Number(item.stats?.clicks || 0), 0),
);
const totalOpens = computed(() =>
  offers.value.reduce((sum, item) => sum + Number(item.stats?.opens || 0), 0),
);
const totalConversions = computed(() =>
  offers.value.reduce(
    (sum, item) => sum + Number(item.stats?.conversions || 0),
    0,
  ),
);

const activeOffers = computed(
  () => offers.value.filter((o) => o && o.isActive !== false).length,
);

const earningsByCurrency = computed(() => {
  const totals = new Map();

  for (const item of offers.value) {
    const currency =
      String((item && item.currency) || "CZK")
        .trim()
        .toUpperCase() || "CZK";

    const amount = Number(
      (item && item.stats && item.stats.commissionRevenue) || 0,
    );

    if (!Number.isFinite(amount) || amount === 0) continue;
    totals.set(currency, Number(totals.get(currency) || 0) + amount);
  }

  return Array.from(totals.entries())
    .map(([currency, amount]) => ({ currency, amount }))
    .sort((a, b) => a.currency.localeCompare(b.currency, "cs"));
});

function goToAffiliateCenter() {
  router.push({ path: "/affiliate" });
}

function reloadLibrary() {
  fetchLibrary();
}

function previewOffer(offer) {
  const url = String(offer?.mediaUrl || offer?.targetUrl || "").trim();
  if (!url || typeof window === "undefined") return;
  window.open(url, "_blank", "noopener,noreferrer");
}

function openTarget(offer) {
  const url = String(offer?.targetUrl || "").trim();
  if (!url || typeof window === "undefined") return;
  window.open(url, "_blank", "noopener,noreferrer");
}

onMounted(() => {
  fetchLibrary();
});
</script>

<style scoped>
.tm-page {
  min-height: 100vh;
  position: relative;
  overflow-x: hidden;
  color: #e5e7eb;
  font-family:
    system-ui,
    -apple-system,
    BlinkMacSystemFont,
    "Inter",
    sans-serif;
  background:
    radial-gradient(
      circle at 12% 8%,
      rgba(56, 189, 248, 0.18),
      transparent 28%
    ),
    radial-gradient(
      circle at 88% 10%,
      rgba(168, 85, 247, 0.18),
      transparent 30%
    ),
    radial-gradient(
      circle at 50% 85%,
      rgba(99, 102, 241, 0.14),
      transparent 34%
    ),
    linear-gradient(180deg, #040816 0%, #060b1f 42%, #090f26 72%, #070b1c 100%);
}

.tm-page *,
.tm-page *::before,
.tm-page *::after {
  box-sizing: border-box;
}

.tm-bg-orbit {
  position: fixed;
  inset: -30%;
  background:
    radial-gradient(
      circle at 10% 10%,
      rgba(34, 197, 94, 0.12),
      transparent 58%
    ),
    radial-gradient(
      circle at 85% 8%,
      rgba(59, 130, 246, 0.14),
      transparent 50%
    ),
    radial-gradient(circle at 20% 88%, rgba(236, 72, 153, 0.1), transparent 52%);
  opacity: 0.95;
  pointer-events: none;
  z-index: -2;
}

.tm-bg-grid {
  position: fixed;
  inset: 0;
  background-image:
    linear-gradient(rgba(148, 163, 184, 0.04) 1px, transparent 1px),
    linear-gradient(90deg, rgba(148, 163, 184, 0.04) 1px, transparent 1px);
  background-size: 26px 26px;
  opacity: 0.4;
  mix-blend-mode: soft-light;
  pointer-events: none;
  z-index: -1;
}

.tm-main {
  width: min(1440px, calc(100% - 28px));
  margin: 0 auto;
  padding: 1.1rem 0 2.1rem;
  display: grid;
  gap: 1rem;
}

.tm-card,
.tm-hero-card,
.tm-stat-card,
.tm-toolbar-card,
.tm-offer-card,
.tm-empty-card,
.tm-error-card {
  border: 1px solid rgba(255, 255, 255, 0.06);
  background:
    linear-gradient(180deg, rgba(14, 20, 34, 0.84), rgba(10, 15, 28, 0.78)),
    rgba(4, 8, 18, 0.56);
  box-shadow:
    0 10px 28px rgba(2, 6, 23, 0.2),
    inset 0 1px 0 rgba(255, 255, 255, 0.03);
  border-radius: 20px;
  backdrop-filter: blur(16px);
}

  .tm-library-head {
    padding: 1rem;
  }

  .tm-library-head__main {
    display: grid;
    gap: 0.8rem;
  }

  .tm-kicker {
    margin: 0;
    font-size: 0.8rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #67e8f9;
    font-weight: 800;
  }

  .tm-library-head__title-row {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    gap: 1rem;
    flex-wrap: wrap;
  }

  .tm-library-head h1 {
    margin: 0;
    font-size: clamp(1.55rem, 2.4vw, 2.3rem);
    line-height: 1.06;
    color: #f8fafc;
  }

  .tm-subtitle {
    margin: 0.65rem 0 0;
    max-width: 820px;
    color: #cbd5e1;
    line-height: 1.6;
  }

  .tm-subtitle--compact {
    font-size: 0.95rem;
  }

  .tm-library-head__actions {
    display: flex;
    gap: 0.75rem;
    flex-wrap: wrap;
    align-items: center;
  }

  .tm-library-strip {
    display: flex;
    gap: 0.65rem;
    overflow-x: auto;
    padding-bottom: 0.1rem;
    scrollbar-width: none;
  }

  .tm-library-strip::-webkit-scrollbar {
    display: none;
  }

  .tm-library-pill {
    min-width: 118px;
    padding: 0.7rem 0.85rem;
    border-radius: 16px;
    border: 1px solid rgba(148, 163, 184, 0.16);
    background: rgba(15, 23, 42, 0.72);
    display: inline-flex;
    flex-direction: column;
    gap: 0.14rem;
  }

  .tm-library-pill strong {
    color: #fff;
    font-size: 1rem;
    font-weight: 800;
    line-height: 1.1;
  }

  .tm-library-pill span {
    color: #93c5fd;
    font-size: 0.72rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }
.tm-toolbar-card {
  padding: 1rem;
}

.tm-toolbar {
  display: flex;
  gap: 0.9rem;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
}

.tm-search {
  position: relative;
  flex: 1 1 460px;
}

.tm-search__icon {
  position: absolute;
  left: 0.95rem;
  top: 50%;
  transform: translateY(-50%);
  font-size: 0.92rem;
}

.tm-search__input,
.tm-select {
  width: 100%;
  border-radius: 16px;
  border: 1px solid rgba(148, 163, 184, 0.18);
  background: rgba(15, 23, 42, 0.74);
  color: #e5eefc;
  font: inherit;
  padding: 0.85rem 1rem;
  outline: none;
}

.tm-search__input {
  padding-left: 2.55rem;
}

.tm-search__input:focus,
.tm-select:focus {
  border-color: rgba(56, 189, 248, 0.5);
  box-shadow: 0 0 0 3px rgba(56, 189, 248, 0.12);
}

.tm-toolbar-controls {
  display: flex;
  gap: 0.7rem;
  flex-wrap: wrap;
}

.tm-select {
  min-width: 180px;
}

.tm-filter-chips {
  display: flex;
  gap: 0.55rem;
  flex-wrap: wrap;
  margin-top: 0.9rem;
}

.tm-chip {
  border: 1px solid rgba(148, 163, 184, 0.16);
  background: rgba(15, 23, 42, 0.68);
  color: #dbeafe;
  border-radius: 999px;
  padding: 0.6rem 0.85rem;
  cursor: pointer;
  font: inherit;
}

.tm-chip--active {
  border-color: rgba(56, 189, 248, 0.5);
  color: #fff;
  background: rgba(8, 47, 73, 0.72);
}

.tm-flash {
  margin: 0.85rem 0 0;
  color: #bfdbfe;
}

.tm-error-card {
  padding: 1rem 1.1rem;
  color: #fecaca;
}

.tm-error-card p {
  margin: 0.35rem 0 0;
  color: #fecaca;
}

.tm-empty-card {
  padding: 2rem 1rem;
}

.tm-empty {
  display: grid;
  place-items: center;
  text-align: center;
  gap: 0.45rem;
}

.tm-empty__icon {
  font-size: 2rem;
}

.tm-empty h2 {
  margin: 0;
  color: #fff;
}

.tm-empty p {
  margin: 0;
  max-width: 720px;
  color: #cbd5e1;
}

.tm-offers-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
}

.tm-offer-card {
  overflow: hidden;
  transition:
    transform 180ms ease,
    box-shadow 180ms ease,
    border-color 180ms ease;
}

.tm-offer-card:hover {
  transform: translateY(-2px);
  border-color: rgba(96, 165, 250, 0.22);
  box-shadow:
    0 16px 40px rgba(2, 6, 23, 0.28),
    inset 0 1px 0 rgba(255, 255, 255, 0.05);
}

.tm-offer-media {
  position: relative;
  min-height: 240px;
  background:
    radial-gradient(
      circle at top right,
      rgba(99, 102, 241, 0.16),
      transparent 34%
    ),
    linear-gradient(180deg, rgba(18, 24, 40, 0.92), rgba(12, 18, 30, 0.88));
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}

.tm-offer-media__img {
  width: 100%;
  height: 240px;
  object-fit: cover;
  display: block;
}

.tm-offer-media--empty {
  display: grid;
  place-items: center;
}

.tm-offer-media__fallback {
  min-height: 220px;
  display: grid;
  place-items: center;
  text-align: center;
  gap: 0.3rem;
  color: #dbeafe;
  padding: 1rem;
}

.tm-offer-media__icon {
  font-size: 2rem;
}

.tm-offer-badges {
  position: absolute;
  left: 0.8rem;
  right: 0.8rem;
  top: 0.8rem;
  display: flex;
  gap: 0.45rem;
  flex-wrap: wrap;
}

.tm-badge {
  border-radius: 999px;
  padding: 0.36rem 0.65rem;
  font-size: 0.74rem;
  font-weight: 700;
  color: #fff;
  background: rgba(15, 23, 42, 0.78);
  border: 1px solid rgba(148, 163, 184, 0.16);
}

.tm-badge--accent {
  background: rgba(8, 47, 73, 0.86);
}

.tm-badge--money {
  display: none;
}

.tm-offer-body {
  padding: 1rem 1rem 1.05rem;
}

.tm-offer-head {
  display: flex;
  gap: 0.8rem;
  justify-content: space-between;
  align-items: flex-start;
}

.tm-offer-title {
  margin: 0;
  color: #fff;
  font-size: 1.05rem;
  line-height: 1.25;
}

.tm-offer-source,
.tm-offer-date,
.tm-offer-desc {
  color: #cbd5e1;
}

.tm-offer-source {
  margin: 0.28rem 0 0;
  font-size: 0.92rem;
}

.tm-offer-date {
  font-size: 0.78rem;
  white-space: nowrap;
}

.tm-offer-desc {
  margin: 0.85rem 0 0;
  line-height: 1.55;
  min-height: 72px;
}

.tm-offer-meta {
  display: flex;
  gap: 0.45rem;
  flex-wrap: wrap;
  margin-top: 0.85rem;
}

.tm-meta-pill {
  border-radius: 999px;
  padding: 0.4rem 0.65rem;
  font-size: 0.8rem;
  color: #dbeafe;
  background: rgba(15, 23, 42, 0.68);
  border: 1px solid rgba(148, 163, 184, 0.14);
}

.tm-offer-footer {
  margin-top: 0.95rem;
  padding-top: 0.9rem;
  border-top: 1px solid rgba(148, 163, 184, 0.12);
  display: flex;
  gap: 0.8rem;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
}

.tm-offer-pricing {
  display: flex;
  gap: 0.55rem;
  align-items: center;
  flex-wrap: wrap;
}

.tm-price-now {
  color: #fff;
  font-size: 1.02rem;
}

.tm-price-was {
  color: #94a3b8;
  text-decoration: line-through;
}

.tm-offer-actions {
  display: flex;
  gap: 0.55rem;
  flex-wrap: wrap;
}

.tm-offer-disabled {
  margin-top: 0.8rem;
  padding-top: 0.8rem;
  border-top: 1px dashed rgba(148, 163, 184, 0.14);
  color: #94a3b8;
  display: flex;
  gap: 0.35rem;
  flex-wrap: wrap;
  font-size: 0.84rem;
}

.tm-btn {
  appearance: none;
  border: 1px solid rgba(148, 163, 184, 0.18);
  background: rgba(15, 23, 42, 0.72);
  color: #fff;
  border-radius: 16px;
  padding: 0.82rem 1rem;
  cursor: pointer;
  font: inherit;
  font-weight: 700;
  transition:
    transform 0.18s ease,
    border-color 0.18s ease,
    background 0.18s ease;
}

.tm-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  border-color: rgba(96, 165, 250, 0.42);
}

.tm-btn:disabled {
  opacity: 0.6;
  cursor: default;
}

.tm-btn-primary {
  background: linear-gradient(
    135deg,
    rgba(37, 99, 235, 0.95),
    rgba(14, 165, 233, 0.92)
  );
  border-color: rgba(96, 165, 250, 0.42);
}

.tm-btn-ghost {
  background: rgba(15, 23, 42, 0.56);
}

@media (max-width: 1180px) {
  .tm-offers-grid,
  .tm-stats-grid,
  .tm-hero-card {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .tm-hero-card {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 760px) {
  .tm-main {
    width: min(100%, calc(100% - 20px));
  }

  .tm-offers-grid,
  .tm-stats-grid {
    grid-template-columns: 1fr;
  }

  .tm-toolbar {
    align-items: stretch;
  }

  .tm-toolbar-controls {
    width: 100%;
  }

  .tm-select {
    min-width: 0;
    flex: 1 1 100%;
  }

  .tm-offer-footer,
  .tm-offer-head {
    flex-direction: column;
    align-items: stretch;
  }
}

.tm-hero-card,
.tm-stat-card,
.tm-toolbar-card,
.tm-offer-card,
.tm-empty-card,
.tm-error-card {
  border: 1px solid rgba(255, 255, 255, 0.08);
  background:
    linear-gradient(180deg, rgba(20, 26, 44, 0.78), rgba(12, 18, 32, 0.72)),
    rgba(8, 12, 24, 0.54);
  box-shadow:
    0 14px 36px rgba(2, 6, 23, 0.24),
    inset 0 1px 0 rgba(255, 255, 255, 0.04);
  border-radius: 22px;
  backdrop-filter: blur(18px);
}

.tm-side-card {
  border-radius: 18px;
  border: 1px solid rgba(255, 255, 255, 0.07);
  background: linear-gradient(
    180deg,
    rgba(32, 38, 56, 0.62),
    rgba(16, 22, 36, 0.58)
  );
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.04);
}

.tm-stat-card {
  min-height: 132px;
  justify-content: space-between;
}

.tm-stat-card--earnings {
  gap: 0.65rem;
}

.tm-currency-stack {
  display: flex;
  flex-wrap: wrap;
  gap: 0.55rem;
  margin-top: 0.2rem;
}
.tm-currency-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  min-height: 42px;
  padding: 0.55rem 0.8rem;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background:
    linear-gradient(180deg, rgba(56, 189, 248, 0.12), rgba(168, 85, 247, 0.1)),
    rgba(15, 23, 42, 0.72);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.04);
}

.tm-currency-pill__code {
  font-size: 0.74rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  color: #93c5fd;
}

.tm-currency-pill__value {
  font-size: 0.96rem;
  font-weight: 800;
  color: #fff;
}

.tm-badge--money {
  display: none !important;
}
</style>
