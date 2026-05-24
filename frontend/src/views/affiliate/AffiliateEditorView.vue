<template>
  <section class="aff-studio">
    <div class="aff-studio__bg"></div>

    <header class="aff-topbar">
      <div class="aff-topbar__left">
        <button
          type="button"
          class="aff-iconBtn aff-iconBtn--ghost"
          @click="router.push({ name: 'AffiliateCenter' })"
        >
          ←
        </button>

        <div class="aff-topbar__titles">
          <p class="aff-topbar__eyebrow">Trezzo Affiliate</p>
          <h1>Affiliate Studio</h1>
          <p class="aff-topbar__lead">
            Reálné studio pro produktové posty, reels promo i audio promo — ve
            stylu Trezzo feedu.
          </p>
        </div>
      </div>

      <div class="aff-topbar__actions">
        <button type="button" class="aff-btn aff-btn--ghost" @click="resetForm">
          Reset
        </button>
        <button
          type="button"
          class="aff-btn aff-btn--ghost"
          @click="fillProductDemo"
        >
          Demo produkt
        </button>
        <button
          type="button"
          class="aff-btn aff-btn--ghost"
          @click="fillReelDemo"
        >
          Demo reels
        </button>
        <button
          type="button"
          class="aff-btn"
          @click="simulatePublish"
          :disabled="publishSubmitting"
        >
          <span v-if="publishSubmitting">Publikuji…</span>
          <span v-else>Publikovat do feedu</span>
        </button>
      </div>

      <div
        v-if="publishError || publishSuccess"
        class="aff-publishNotice"
        :class="{ 'is-error': !!publishError, 'is-success': !!publishSuccess }"
      >
        {{ publishError || publishSuccess }}
      </div>
    </header>

    <div class="aff-workspace">
      <aside class="aff-leftRail">
        <section class="aff-panel aff-rail">
          <button
            v-for="item in railItems"
            :key="item.key"
            type="button"
            class="aff-rail__item"
            :class="{ 'is-active': activePanel === item.key }"
            @click="activePanel = item.key"
          >
            <span class="aff-rail__emoji">{{ item.emoji }}</span>
            <span class="aff-rail__label">{{ item.label }}</span>
          </button>
        </section>

        <section class="aff-panel aff-miniStats">
          <div class="aff-miniStats__row">
            <span>Media mode</span>
            <strong>{{ mediaModeLabel }}</strong>
          </div>
          <div class="aff-miniStats__row">
            <span>Gallery items</span>
            <strong>{{ preview.gallery.length }}</strong>
          </div>
          <div class="aff-miniStats__row">
            <span>CTA</span>
            <strong>{{ preview.ctaText }}</strong>
          </div>
        </section>
      </aside>

      <main class="aff-stageArea">
        <section class="aff-panel aff-sourceBar">
          <div class="aff-sourceBar__top">
            <div>
              <p class="aff-sectionEyebrow">Source</p>
              <h2>URL → nabídka → finální affiliate karta</h2>
            </div>
          </div>

          <div class="aff-sourceBar__main">
            <label class="aff-sourceField">
              <span>Zdrojová URL nabídky</span>
              <input
                v-model.trim="form.targetUrl"
                type="url"
                placeholder="https://www.datart.cz/..."
              />
            </label>

            <div class="aff-sourceBar__quickMeta">
              <div class="aff-quickMetaCard">
                <span>Merchant</span>
                <strong>{{ preview.merchantName || "Externí zdroj" }}</strong>
              </div>
              <div class="aff-quickMetaCard">
                <span>Doména</span>
                <strong>{{ preview.merchantDomain || "—" }}</strong>
              </div>
              <div class="aff-quickMetaCard">
                <span>Cena</span>
                <strong>{{ preview.priceNowLabel || "—" }}</strong>
              </div>
              <div class="aff-quickMetaCard">
                <span>Provize</span>
                <strong>{{ preview.commissionLabel || "—" }}</strong>
              </div>
            </div>
          </div>
        </section>

        <section class="aff-stageGrid">
          <div class="aff-panel aff-canvasWrap aff-canvasWrap--studio">
            <div class="aff-canvasTopbar">
              <div>
                <p class="aff-sectionEyebrow">Working stage</p>
                <h3>Finální náhled promo karty</h3>
              </div>

              <div class="aff-canvasMeta">
                <span class="aff-metaChip">{{ preview.mediaTypeLabel }}</span>
                <span
                  v-if="preview.discountLabel"
                  class="aff-metaChip aff-metaChip--hot"
                >
                  {{ preview.discountLabel }}
                </span>
                <span v-if="preview.priceNowLabel" class="aff-metaChip">
                  {{ preview.priceNowLabel }}
                </span>
                <span
                  v-if="preview.commissionLabel"
                  class="aff-metaChip aff-metaChip--green"
                >
                  {{ preview.commissionLabel }}
                </span>
              </div>

              <div class="aff-stageZoom" aria-label="Zoom náhledu">
                <button type="button" class="aff-chipBtn" @click="zoomOutStage">
                  −
                </button>
                <span class="aff-stageZoom__value">{{ stageZoomPct }}%</span>
                <button
                  type="button"
                  class="aff-chipBtn"
                  @click="resetStageZoom"
                >
                  Reset
                </button>
                <button type="button" class="aff-chipBtn" @click="zoomInStage">
                  +
                </button>
              </div>
            </div>

            <div class="aff-canvas">
              <article
                class="aff-postCard aff-postCard--desktop aff-postCard--desktopStudio"
              >
                <div class="aff-postCard__head">
                  <div class="aff-postCard__avatar">
                    {{ preview.feedIcon }}
                  </div>

                  <div class="aff-postCard__meta">
                    <strong>{{ preview.merchantName }}</strong>
                    <span>
                      {{ preview.categoryLabel }} • {{ preview.visibility }}
                    </span>
                  </div>

                  <span class="aff-pill">{{ preview.disclosureLabel }}</span>
                </div>

                <div class="aff-postCard__media">
                  <template
                    v-if="preview.mediaType === 'image' && preview.primaryMedia"
                  >
                    <img
                      :src="activeStageMedia?.url || preview.primaryMedia"
                      :alt="preview.title"
                      :style="stageMediaStyle"
                    />
                  </template>

                  <template
                    v-else-if="
                      preview.mediaType === 'video' && preview.primaryMedia
                    "
                  >
                    <video
                      :src="activeStageMedia?.url || preview.primaryMedia"
                      :style="stageMediaStyle"
                      controls
                      playsinline
                      preload="metadata"
                    ></video>
                  </template>

                  <template
                    v-else-if="
                      preview.mediaType === 'audio' && preview.primaryMedia
                    "
                  >
                    <div class="aff-audioStage" :style="stageMediaStyle">
                      <div class="aff-audioStage__icon">🎧</div>
                      <audio
                        :src="activeStageMedia?.url || preview.primaryMedia"
                        controls
                        preload="metadata"
                      ></audio>
                    </div>
                  </template>

                  <div
                    v-else
                    class="aff-mediaFallback"
                    :style="stageMediaStyle"
                  >
                    <span class="aff-mediaFallback__icon">🛍️</span>
                    <strong>{{ preview.title }}</strong>
                    <span>{{ preview.merchantDomain }}</span>
                  </div>

                  <div class="aff-mediaOverlay">
                    <span
                      v-if="preview.discountLabel"
                      class="aff-mediaBadge aff-mediaBadge--hot"
                    >
                      {{ preview.discountLabel }}
                    </span>
                    <span v-if="preview.priceNowLabel" class="aff-mediaBadge">
                      {{ preview.priceNowLabel }}
                    </span>
                  </div>

                  <div v-if="layers.length" class="aff-layerStage">
                    <button
                      v-for="layer in layers"
                      :key="layer.id"
                      type="button"
                      class="aff-layerItem"
                      :class="{ 'is-selected': selectedLayerId === layer.id }"
                      @click.stop="setSelectedLayer(layer.id)"
                    >
                      {{ layer.text || "" }}
                    </button>
                  </div>
                </div>

                <div class="aff-postCard__body">
                  <div class="aff-postCard__titleRow">
                    <strong>{{ preview.title }}</strong>
                    <span v-if="preview.merchantDomain" class="aff-domain">
                      {{ preview.merchantDomain }}
                    </span>
                  </div>

                  <p class="aff-postCard__text">{{ preview.description }}</p>

                  <div class="aff-priceRow">
                    <strong v-if="preview.priceNowLabel" class="aff-priceNow">
                      {{ preview.priceNowLabel }}
                    </strong>
                    <span v-if="preview.priceWasLabel" class="aff-priceWas">
                      {{ preview.priceWasLabel }}
                    </span>
                    <span v-if="preview.commissionLabel" class="aff-commission">
                      {{ preview.commissionLabel }}
                    </span>
                  </div>

                  <a
                    v-if="preview.targetUrl"
                    class="aff-cta"
                    :href="trackedTargetUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {{ preview.ctaText }}
                  </a>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section class="aff-panel aff-editorPanel">
          <div class="aff-panel__head">
            <h3>Overlay editor</h3>
            <span>Text, emoji a prvky na kartě</span>
          </div>

          <div class="aff-editorPanel__grid">
            <label class="aff-field aff-field--full">
              <span>Text</span>
              <input
                v-model.trim="textDraft"
                type="text"
                placeholder="Např. Limitka dnes"
              />
            </label>

            <label class="aff-field">
              <span>Velikost</span>
              <input
                v-model.number="textSize"
                type="range"
                min="18"
                max="72"
                step="1"
              />
            </label>

            <label class="aff-field">
              <span>Barva</span>
              <input v-model="textColor" type="color" class="aff-colorInput" />
            </label>
          </div>

          <div class="aff-editorTools">
            <button class="aff-btn" type="button" @click="addTextLayer">
              Přidat text
            </button>
            <button
              class="aff-btn aff-btn--ghost"
              type="button"
              @click="editorEmojiPickerOpen = true"
            >
              Emoji
            </button>
          </div>

          <div class="aff-editorPanel__grid">
            <label class="aff-field aff-field--full">
              <span>Nálepka / štítek</span>
              <input
                v-model.trim="stickerDraft"
                type="text"
                placeholder="Např. TOP DEAL"
              />
            </label>
          </div>

          <div class="aff-editorTools">
            <button
              class="aff-btn aff-btn--ghost"
              type="button"
              @click="addStickerLayer"
            >
              Přidat štítek
            </button>
            <button
              class="aff-btn aff-btn--ghost"
              type="button"
              :disabled="!selectedLayerId"
              @click="removeSelectedLayer"
            >
              Odebrat vybraný
            </button>
          </div>

          <div v-if="layers.length" class="aff-layerList">
            <button
              v-for="layer in layers"
              :key="layer.id"
              type="button"
              class="aff-layerChip"
              :class="{ 'is-active': selectedLayerId === layer.id }"
              @click="setSelectedLayer(layer.id)"
            >
              {{
                layer.kind === "text"
                  ? layer.text || "Text"
                  : layer.kind === "emoji"
                    ? layer.text || "Emoji"
                    : layer.text || "Štítek"
              }}
            </button>
          </div>
        </section>
      </main>

      <aside class="aff-rightPanel aff-rightPanel--inspector">
        <section class="aff-panel aff-formPanel aff-formPanel--source">
          <div class="aff-panel__head">
            <h3>Source</h3>
            <span>URL + typ nabídky</span>
          </div>

          <div class="aff-fields">
            <label class="aff-field aff-field--full">
              <span>Cílová URL</span>
              <input
                v-model.trim="form.targetUrl"
                type="url"
                placeholder="https://www.datart.cz/..."
              />
            </label>

            <label class="aff-field">
              <span>Typ kreativy</span>
              <select v-model="form.mediaType">
                <option value="image">Image / produkt</option>
                <option value="video">Video / reels</option>
                <option value="audio">Audio promo</option>
              </select>
            </label>

            <label class="aff-field">
              <span>Visibility</span>
              <select v-model="form.visibility">
                <option value="PUBLIC">PUBLIC</option>
                <option value="FOLLOWERS">FOLLOWERS</option>
                <option value="PRIVATE">PRIVATE</option>
              </select>
            </label>
          </div>
        </section>

        <section class="aff-panel aff-formPanel aff-formPanel--offer">
          <div class="aff-panel__head">
            <h3>Offer</h3>
            <span>produkt / merchant / cena</span>
          </div>

          <div class="aff-fields">
            <label class="aff-field aff-field--full">
              <span>Název nabídky</span>
              <input
                v-model.trim="form.title"
                type="text"
                placeholder="Např. DATART – jarní promo notebooků"
              />
            </label>

            <label class="aff-field">
              <span>Merchant</span>
              <input
                v-model.trim="form.merchantName"
                type="text"
                placeholder="DATART"
              />
            </label>

            <label class="aff-field">
              <span>Merchant domain</span>
              <input
                v-model.trim="form.merchantDomain"
                type="text"
                placeholder="datart.cz"
              />
            </label>

            <label class="aff-field aff-field--full">
              <span>Hlavní media URL</span>
              <input
                v-model.trim="form.mediaUrl"
                type="url"
                :placeholder="mediaPlaceholder"
              />
            </label>

            <label class="aff-field aff-field--full">
              <span>Gallery / playlist (1 URL na řádek)</span>
              <textarea
                v-model="form.galleryText"
                rows="6"
                placeholder="https://...
https://...
https://..."
              ></textarea>
            </label>

            <label class="aff-field">
              <span>Aktuální cena</span>
              <input
                v-model.trim="form.priceNow"
                type="text"
                inputmode="decimal"
                placeholder="18990"
              />
            </label>

            <label class="aff-field">
              <span>Původní cena</span>
              <input
                v-model.trim="form.priceWas"
                type="text"
                inputmode="decimal"
                placeholder="21990"
              />
            </label>

            <label class="aff-field">
              <span>Měna</span>
              <select v-model="form.currency">
                <option value="CZK">CZK</option>
                <option value="EUR">EUR</option>
                <option value="USD">USD</option>
              </select>
            </label>
          </div>
        </section>

        <section class="aff-panel aff-formPanel aff-formPanel--creator">
          <div class="aff-panel__head">
            <h3>Creator post</h3>
            <span>feed text + CTA</span>
          </div>

          <div class="aff-fields">
            <label class="aff-field aff-field--full">
              <span>Popis</span>
              <textarea
                v-model.trim="form.description"
                rows="5"
                placeholder="Krátký feed text, proč je nabídka zajímavá a co přesně promo tlačí…"
              ></textarea>
            </label>

            <label class="aff-field aff-field--full">
              <span>CTA text</span>
              <input
                v-model.trim="form.ctaText"
                type="text"
                placeholder="Zjistit víc / Přehrát promo / Koupit teď"
              />
            </label>
          </div>
        </section>

        <section class="aff-panel aff-formPanel aff-formPanel--monetization">
          <div class="aff-panel__head">
            <h3>Monetizace</h3>
            <span>provize / štítky / zařazení</span>
          </div>

          <div class="aff-fields">
            <label class="aff-field">
              <span>Provize %</span>
              <input
                v-model.trim="form.commissionRate"
                type="text"
                inputmode="decimal"
                placeholder="12"
              />
            </label>

            <label class="aff-field">
              <span>Kategorie</span>
              <input
                v-model.trim="form.category"
                type="text"
                placeholder="AFFILIATE_REELS_PROMO"
              />
            </label>

            <label class="aff-field">
              <span>Disclosure</span>
              <input
                v-model.trim="form.disclosureLabel"
                type="text"
                placeholder="Affiliate"
              />
            </label>
          </div>
        </section>
      </aside>
    </div>
    <EmojiPicker
      :open="editorEmojiPickerOpen"
      :x="editorEmojiPickerX"
      :y="editorEmojiPickerY"
      @pick="onEditorEmojiPick"
      @close="closeEditorEmojiPicker"
    />
  </section>
</template>

<script setup>
import { computed, reactive, ref, watch } from "vue";
import { useRouter } from "vue-router";
import EmojiPicker from "../../components/ui/EmojiPicker.vue";

const router = useRouter();

const activePanel = ref("post");
const selectedMediaIndex = ref(0);
const stageZoom = ref(1);

const railItems = [
  { key: "post", label: "Post", emoji: "🧾" },
  { key: "reel", label: "Reel", emoji: "🎬" },
  { key: "audio", label: "Audio", emoji: "🎧" },
  { key: "gallery", label: "Gallery", emoji: "🖼️" },
  { key: "cta", label: "CTA", emoji: "✨" },
  { key: "settings", label: "Settings", emoji: "⚙️" },
];

const form = reactive({
  targetUrl: "",
  mediaType: "image",
  visibility: "PUBLIC",
  title: "",
  merchantName: "",
  merchantDomain: "",
  description: "",
  mediaUrl: "",
  galleryText: "",
  priceNow: "",
  priceWas: "",
  commissionRate: "",
  currency: "CZK",
  category: "AFFILIATE_SOCIAL_MANUAL",
  disclosureLabel: "Affiliate",
  ctaText: "Zjistit víc",
});

const publishSubmitting = ref(false);
const publishError = ref("");
const publishSuccess = ref("");
const previewHydrating = ref(false);
const previewHydratedUrl = ref("");
const affiliateCode = ref("");
let previewHydrateTimer = null;

const editorEmojiPickerOpen = ref(false);
const editorEmojiPickerX = ref(120);
const editorEmojiPickerY = ref(120);
const selectedLayerId = ref("");
const textDraft = ref("");
const stickerDraft = ref("");
const textSize = ref(34);
const textColor = ref("#ffffff");
const layers = reactive([]);

function parseNumber(value) {
  const normalized = String(value || "")
    .replace(",", ".")
    .replace(/[^\d.]/g, "")
    .trim();
  if (!normalized) return null;
  const n = Number(normalized);
  return Number.isFinite(n) ? n : null;
}

function formatMoney(value, currency = "CZK") {
  if (value == null) return "";
  try {
    return new Intl.NumberFormat("cs-CZ", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(value);
  } catch {
    return `${value} ${currency}`;
  }
}

function extractDomain(rawUrl) {
  try {
    const raw = String(rawUrl || "").trim();
    if (!raw) return "";
    return new URL(raw).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

function isHttpUrl(value) {
  return /^https?:\/\//i.test(String(value || "").trim());
}

function splitGallery(text) {
  return String(text || "")
    .split("\n")
    .map((x) => x.trim())
    .filter(Boolean);
}

function sanitizeGallery(text, primaryMedia = "") {
  const items = [
    String(primaryMedia || "").trim(),
    ...splitGallery(text).map((x) => String(x || "").trim()),
  ].filter((x) => isHttpUrl(x));

  return Array.from(new Set(items));
}

function pickPrimaryMedia(mediaType, mediaUrl, gallery) {
  const direct = String(mediaUrl || "").trim();
  const items = Array.isArray(gallery) ? gallery : [];

  if (mediaType === "image") {
    return (
      items.find((x) =>
        /\.(png|jpe?g|webp|gif|avif|svg)(\?|#|$)/i.test(String(x || "").trim()),
      ) ||
      items[0] ||
      (isHttpUrl(direct) ? direct : "") ||
      ""
    );
  }

  if (isHttpUrl(direct)) return direct;
  if (!items.length) return "";

  if (mediaType === "video") {
    return (
      items.find((x) =>
        /\.(mp4|webm|mov|m4v)(\?|#|$)/i.test(String(x || "").trim()),
      ) ||
      items[0] ||
      ""
    );
  }

  if (mediaType === "audio") {
    return (
      items.find((x) =>
        /\.(mp3|wav|ogg|m4a|aac)(\?|#|$)/i.test(String(x || "").trim()),
      ) ||
      items[0] ||
      ""
    );
  }

  return items[0] || "";
}

function inferMediaTypeFromUrl(url) {
  const v = String(url || "").trim();
  if (!v) return "image";
  if (/\.(mp4|webm|mov|m4v)(\?|#|$)/i.test(v)) return "video";
  if (/\.(mp3|wav|ogg|m4a|aac)(\?|#|$)/i.test(v)) return "audio";
  return "image";
}

function pickBestImageFromGallery(gallery) {
  const items = Array.isArray(gallery) ? gallery : [];
  return (
    items.find((x) =>
      /\.(png|jpe?g|webp|gif|avif|svg)(\?|#|$)/i.test(String(x || "").trim()),
    ) ||
    items[0] ||
    ""
  );
}

const ALLOWED_POST_TYPES = new Set([
  "AFFILIATE_SOCIAL_MANUAL",
  "AFFILIATE_SOCIAL_ORDER",
  "AFFILIATE_SOCIAL_CLICK",
  "FLASH_DEAL",
  "DEALER_OFFER",
  "PROMO",
]);

function normalizePostType(mediaType, category) {
  const raw = String(category || "")
    .trim()
    .toUpperCase();
  if (ALLOWED_POST_TYPES.has(raw)) return raw;
  if (mediaType === "video" || mediaType === "audio") return "PROMO";
  return "AFFILIATE_SOCIAL_MANUAL";
}

async function apiPostJson(paths, body) {
  const csrfRes = await fetch("/api/auth/csrf-token", {
    credentials: "include",
  });

  const csrfData = await csrfRes.json().catch(() => ({}));

  const csrfHeaderName =
    String(csrfData?.headerName || "x-csrf-token").trim() ||
    "x-csrf-token";

  const csrfToken = String(csrfData?.csrfToken || "").trim();

  const list = Array.isArray(paths) ? paths : [paths];
  let lastErr = null;

  for (const path of list) {
    try {
      const res = await fetch(path, {
        method: "POST",
        credentials: "include",
        headers: {
          "content-type": "application/json",
            ...(csrfToken ? { [csrfHeaderName]: csrfToken } : {}),
        },
        body: JSON.stringify(body),
      });

      let data = null;
      try {
        data = await res.json();
      } catch {
        data = null;
      }

      if (!res.ok || data?.ok === false) {
        throw new Error(
          data?.error?.message || data?.message || `HTTP_${res.status}`,
        );
      }

      return data;
    } catch (err) {
      lastErr = err;
    }
  }

  throw lastErr || new Error("Publikace selhala.");
}

async function apiGetJson(paths) {
  const list = Array.isArray(paths) ? paths : [paths];
  let lastErr = null;

  for (const path of list) {
    try {
      const res = await fetch(path, {
        method: "GET",
        credentials: "include",
        headers: { Accept: "application/json" },
      });

      let data = null;
      try {
        data = await res.json();
      } catch {}

      if (res && res.ok && (!data || data?.ok !== false)) {
        return data || { ok: true };
      }

      const msg =
        data?.error?.message || data?.message || "GET request failed.";
      lastErr = new Error(msg);
    } catch (err) {
      lastErr = err;
    }
  }

  throw lastErr || new Error("GET request failed.");
}

const mediaPlaceholder = computed(() => {
  if (form.mediaType === "video") return "https://.../promo.mp4";
  if (form.mediaType === "audio") return "https://.../promo.mp3";
  return "https://.../image.jpg";
});

const mediaModeLabel = computed(() => {
  if (form.mediaType === "video") return "Reels / video";
  if (form.mediaType === "audio") return "Audio promo";
  return "Produkt / image";
});

const stageZoomPct = computed(() =>
  Math.round(Number(stageZoom.value || 1) * 100),
);

const stageMediaStyle = computed(() => ({
  transform: "scale(" + Number(stageZoom.value || 1) + ")",
  transformOrigin: "center center",
}));

function zoomOutStage() {
  stageZoom.value = Math.max(
    0.7,
    Math.round((Number(stageZoom.value || 1) - 0.05) * 100) / 100,
  );
}

function zoomInStage() {
  stageZoom.value = Math.min(
    1.45,
    Math.round((Number(stageZoom.value || 1) + 0.05) * 100) / 100,
  );
}

function resetStageZoom() {
  stageZoom.value = 1;
}

const preview = computed(() => {
  const mediaType = String(form.mediaType || "image").trim() || "image";
  const targetUrl = String(form.targetUrl || "").trim();
  const priceNow = parseNumber(form.priceNow);
  const priceWas = parseNumber(form.priceWas);
  const commissionRatePct = parseNumber(form.commissionRate);
  const merchantDomain =
    String(form.merchantDomain || "").trim() || extractDomain(targetUrl);

  const merchantName =
    String(form.merchantName || "").trim() || merchantDomain || "Externí zdroj";

  const title =
    String(form.title || "").trim() || merchantName || "Nová affiliate nabídka";

  const gallery = sanitizeGallery(form.galleryText, form.mediaUrl);
  const primaryMedia = pickPrimaryMedia(mediaType, form.mediaUrl, gallery);

  const contentType =
    mediaType === "video"
      ? "video"
      : mediaType === "audio"
        ? "audio"
        : priceNow != null
          ? "product"
          : primaryMedia
            ? "promo"
            : "generic";

  const discount =
    priceNow != null && priceWas != null && priceWas > priceNow
      ? Math.round(((priceWas - priceNow) / priceWas) * 100)
      : null;

  const categoryLabel =
    String(form.category || "").trim() || "AFFILIATE_SOCIAL_MANUAL";

  return {
    mediaType,
    contentType,
    mediaTypeLabel:
      mediaType === "video"
        ? "Video / reels"
        : mediaType === "audio"
          ? "Audio promo"
          : "Image / produkt",
    visibility: String(form.visibility || "PUBLIC").trim() || "PUBLIC",
    targetUrl,
    title,
    merchantName,
    merchantDomain,
    description:
      String(form.description || "").trim() ||
      "Popis nabídky bude doplněn v editoru.",
    primaryMedia,
    gallery,
    categoryLabel,
    disclosureLabel: String(form.disclosureLabel || "").trim() || "Affiliate",
    ctaText: String(form.ctaText || "").trim() || "Zjistit víc",
    priceNow,
    priceWas,
    commissionRatePct,
    priceNowLabel: formatMoney(priceNow, form.currency),
    priceWasLabel: formatMoney(priceWas, form.currency),
    discountLabel: discount != null ? `-${Math.abs(discount)}%` : "",
    commissionLabel:
      commissionRatePct != null ? `Provize ${commissionRatePct} %` : "",
    feedIcon:
      mediaType === "video" ? "🎬" : mediaType === "audio" ? "🎧" : "🛍️",
  };
});

const trackedTargetUrl = computed(() => {
  const target = String(preview.value?.targetUrl || "").trim();
  if (!/^https?:\/\//i.test(target)) return "";

  const code = String(affiliateCode.value || "").trim();
  if (!code) return target;

  return (
    "/api/public/affiliate/track-click?ref=" +
    encodeURIComponent(code) +
    "&target=" +
    encodeURIComponent(target)
  );
});

const stageMediaItems = computed(() => {
  const mediaType =
    String(preview.value.mediaType || "image").trim() || "image";
  const gallery = Array.isArray(preview.value.gallery)
    ? preview.value.gallery
    : [];
  const primary = String(preview.value.primaryMedia || "").trim();

  const items = Array.from(
    new Set(
      [primary, ...gallery]
        .map((x) => String(x || "").trim())
        .filter((x) => isHttpUrl(x)),
    ),
  );

  return items.map((url, index) => ({
    index,
    url,
    mediaType,
    isPrimary: url === primary,
  }));
});

const activeStageMedia = computed(() => {
  const items = stageMediaItems.value;
  if (!items.length) return null;

  const safeIndex = Math.min(
    Math.max(Number(selectedMediaIndex.value) || 0, 0),
    items.length - 1,
  );

  return items[safeIndex] || items[0] || null;
});

async function hydrateAffiliateCode() {
  try {
    const res = await apiGetJson(["/api/affiliate/me", "/api/v1/affiliate/me"]);

    const item =
      res &&
      typeof res === "object" &&
      res.data &&
      typeof res.data === "object" &&
      res.data.data &&
      typeof res.data.data === "object" &&
      !Array.isArray(res.data.data)
        ? res.data.data
        : res &&
            typeof res === "object" &&
            res.data &&
            typeof res.data === "object" &&
            !Array.isArray(res.data)
          ? res.data
          : res && typeof res === "object" && !Array.isArray(res)
            ? res
            : {};

    const nextCode = String(item.code || "").trim();
    if (nextCode) affiliateCode.value = nextCode;
  } catch (err) {
    console.warn("[AffiliateEditor] affiliate code hydrate failed", err);
  }
}

async function hydrateAffiliatePreviewFromUrl(rawUrl) {
  const targetUrl = String(rawUrl || "").trim();
  if (!targetUrl) return;
  if (!/^https?:\/\//i.test(targetUrl)) return;
  if (previewHydrating.value) return;
  if (previewHydratedUrl.value === targetUrl) return;

  previewHydrating.value = true;
  try {
    const q = encodeURIComponent(targetUrl);
    const res = await apiGetJson([
      "/api/affiliate/preview?url=" + q,
      "/api/v1/affiliate/preview?url=" + q,
    ]);

    const item =
      res &&
      typeof res === "object" &&
      res.data &&
      typeof res.data === "object" &&
      res.data.data &&
      typeof res.data.data === "object" &&
      !Array.isArray(res.data.data)
        ? res.data.data
        : res &&
            typeof res === "object" &&
            res.data &&
            typeof res.data === "object" &&
            !Array.isArray(res.data)
          ? res.data
          : res && typeof res === "object" && !Array.isArray(res)
            ? res
            : {};

    const nextTargetUrl = String(item.targetUrl || targetUrl).trim();
    const nextTitle = String(item.title || "").trim();
    const nextDescription = String(item.description || "").trim();
    const nextMerchantDomain = String(item.merchantDomain || "").trim();
    const nextMerchantName = String(
      item.merchantName ||
        item.shopName ||
        item.brand ||
        nextMerchantDomain ||
        "",
    ).trim();
    const nextImageUrl = String(item.imageUrl || "").trim();
    const nextGallery = Array.isArray(item.gallery)
      ? item.gallery.map((x) => String(x || "").trim()).filter(Boolean)
      : [];
    const nextCurrency = String(item.currency || "")
      .trim()
      .toUpperCase();
    const nextDiscountPercent =
      item.discountPercent != null && item.discountPercent !== ""
        ? String(item.discountPercent)
        : "";
    const nextPriceNow = item.priceNow ?? item.price ?? null;
    const nextPriceWas = item.priceWas ?? item.originalPrice ?? null;
    const nextCommission =
      item.commissionRatePct ?? item.commissionRate ?? null;

    if (nextTargetUrl) {
      form.targetUrl = nextTargetUrl;
    }

    if (nextTitle) {
      form.title = nextTitle;
    }

    if (nextDescription) {
      form.description = nextDescription;
    }

    if (nextMerchantDomain) {
      form.merchantDomain = nextMerchantDomain;
    }

    if (nextMerchantName) {
      form.merchantName = nextMerchantName;
    }

    if (nextPriceNow != null) {
      form.priceNow = String(nextPriceNow);
    }

    if (nextPriceWas != null) {
      form.priceWas = String(nextPriceWas);
    }

    if (nextCurrency) {
      form.currency = nextCurrency;
    }

    if (nextDiscountPercent) {
      form.discountPercent = nextDiscountPercent;
    }

    if (nextCommission != null) {
      form.commissionRate = String(nextCommission);
    }
      const mergedGallery = Array.from(
        new Set(
          [nextImageUrl, ...nextGallery]
            .map((x) => String(x || "").trim())
            .filter((x) => isHttpUrl(x)),
        ),
      );

      if (mergedGallery.length) {
        form.galleryText = mergedGallery.join("\n");
      }

      if (mergedGallery.length) {
        const currentType = String(form.mediaType || "").trim();
        const mediaGuess =
          currentType === "video" || currentType === "audio"
            ? pickPrimaryMedia(currentType, "", mergedGallery)
            : pickBestImageFromGallery(mergedGallery);

        form.mediaUrl = mediaGuess || mergedGallery[0] || "";

        const inferredType = inferMediaTypeFromUrl(
          String(form.mediaUrl || mergedGallery[0] || "").trim(),
        );

        if (
          !String(form.mediaType || "").trim() ||
          String(form.mediaType || "").trim() === "image"
        ) {
          form.mediaType = inferredType || "image";
        }
      } else if (String(form.mediaType || "").trim() === "image") {
        form.mediaUrl = "";
      }

    previewHydratedUrl.value = targetUrl;
    selectedMediaIndex.value = 0;
  } catch (err) {
    console.warn("[AffiliateEditor] smart preview hydrate failed", err);
  } finally {
    previewHydrating.value = false;
  }
}
hydrateAffiliateCode();

watch(
  () => form.targetUrl,
  (value, oldValue) => {
    const nextValue = String(value || "").trim();
    const prevValue = String(oldValue || "").trim();
    if (!nextValue || nextValue === prevValue) return;
    if (!/^https?:\/\//i.test(nextValue)) return;

    if (previewHydrateTimer) clearTimeout(previewHydrateTimer);
    previewHydrateTimer = setTimeout(() => {
      hydrateAffiliatePreviewFromUrl(nextValue);
    }, 350);
  },
);

function setSelectedMedia(index) {
  const items = stageMediaItems.value;
  if (!items.length) {
    selectedMediaIndex.value = 0;
    return;
  }

  const nextIndex = Math.min(Math.max(Number(index) || 0, 0), items.length - 1);

  selectedMediaIndex.value = nextIndex;
}

function selectNextMedia() {
  const items = stageMediaItems.value;
  if (!items.length) return;
  selectedMediaIndex.value = (selectedMediaIndex.value + 1) % items.length;
}

function selectPrevMedia() {
  const items = stageMediaItems.value;
  if (!items.length) return;
  selectedMediaIndex.value =
    (selectedMediaIndex.value - 1 + items.length) % items.length;
}

function setSelectedLayer(id = "") {
  selectedLayerId.value = String(id || "");
}

function layerUid() {
  return `aff_layer_${Math.random().toString(16).slice(2)}_${Date.now()}`;
}

function layerBase(kind = "text") {
  return {
    id: layerUid(),
    kind,
    x: 50,
    y: 50,
    scale: 1,
    rotate: 0,
    fontSize: kind === "emoji" ? 44 : Number(textSize.value || 34),
    color: "#ffffff",
    text: "",
    emoji: "",
    sticker: "",
  };
}

function addTextLayer() {
  const value = String(textDraft.value || "").trim();
  if (!value) return;

  const layer = {
    ...layerBase("text"),
    text: value,
    fontSize: Number(textSize.value || 34),
    color: String(textColor.value || "#ffffff"),
  };

  layers.push(layer);
  setSelectedLayer(layer.id);
  textDraft.value = "";
}

function addStickerLayer() {
  const value = String(stickerDraft.value || "").trim();
  if (!value) return;

  const layer = {
    ...layerBase("sticker"),
    sticker: value,
    fontSize: Number(textSize.value || 34),
    color: String(textColor.value || "#ffffff"),
  };

  layers.push(layer);
  setSelectedLayer(layer.id);
  stickerDraft.value = "";
}

function addEmojiLayer(emoji) {
  const value = String(emoji || "").trim();
  if (!value) return;

  const layer = {
    ...layerBase("emoji"),
    emoji: value,
    fontSize: Math.max(28, Number(textSize.value || 34) + 10),
  };

  layers.push(layer);
  setSelectedLayer(layer.id);
  editorEmojiPickerOpen.value = false;
}

function onEditorEmojiPick(emoji) {
  addEmojiLayer(emoji);
}

function closeEditorEmojiPicker() {
  editorEmojiPickerOpen.value = false;
}

function removeSelectedLayer() {
  const id = String(selectedLayerId.value || "");
  if (!id) return;

  const idx = layers.findIndex((x) => String(x?.id || "") === id);
  if (idx >= 0) layers.splice(idx, 1);
  selectedLayerId.value = "";
}

function layerStyle(layer) {
  const x = Math.max(0, Math.min(100, Number(layer?.x ?? 50)));
  const y = Math.max(0, Math.min(100, Number(layer?.y ?? 50)));
  const scale = Math.max(0.2, Number(layer?.scale ?? 1));
  const rotate = Number(layer?.rotate ?? 0);
  const fontSize = Math.max(12, Number(layer?.fontSize ?? 34));

  return {
    left: `${x}%`,
    top: `${y}%`,
    transform: `translate(-50%, -50%) scale(${scale}) rotate(${rotate}deg)`,
    fontSize: `${fontSize}px`,
    color: String(layer?.color || "#ffffff"),
  };
}

function resetForm() {
  form.targetUrl = "";
  form.mediaType = "image";
  form.visibility = "PUBLIC";
  form.title = "";
  form.merchantName = "";
  form.merchantDomain = "";
  form.description = "";
  form.mediaUrl = "";
  form.galleryText = "";
  form.priceNow = "";
  form.priceWas = "";
  form.commissionRate = "";
  form.currency = "CZK";
  form.category = "AFFILIATE_SOCIAL_MANUAL";
  form.disclosureLabel = "Affiliate";
  form.ctaText = "Zjistit víc";

  activePanel.value = "post";
  selectedMediaIndex.value = 0;
  previewHydratedUrl.value = "";
  stageZoom.value = 1;
}

function fillProductDemo() {
  form.targetUrl = "https://www.datart.cz/hp-15-fc0000nc.html";
  form.mediaType = "image";
  form.visibility = "PUBLIC";
  form.title = "HP notebook – jarní affiliate nabídka";
  form.merchantName = "DATART";
  form.merchantDomain = "datart.cz";
  form.description =
    "Produktový post ve feed stylu Trezzo. Velký hero vizuál, cena, sleva a CTA.";
  form.mediaUrl =
    "https://www.datart.cz/assets/frontend/1.2631.1/img/marketing/hp-mobil.avif";
  form.galleryText =
    "https://www.datart.cz/assets/frontend/1.2631.1/img/marketing/hp-mobil.avif\nhttps://www.w3schools.com/html/pic_trulli.jpg";
  form.priceNow = "18990";
  form.priceWas = "21990";
  form.commissionRate = "8";
  form.currency = "CZK";
  form.category = "AFFILIATE_SOCIAL_MANUAL";
  form.disclosureLabel = "Affiliate";
  form.ctaText = "Zobrazit nabídku";
  activePanel.value = "post";
  selectedMediaIndex.value = 0;
}

function fillReelDemo() {
  form.targetUrl = "https://www.datart.cz/hp-15-fc0000nc.html";
  form.mediaType = "video";
  form.visibility = "PUBLIC";
  form.title = "HP notebook – krátké reels promo";
  form.merchantName = "DATART";
  form.merchantDomain = "datart.cz";
  form.description =
    "Krátké promo pro affiliate feed. Umí reels/video, audio i klasický produktový vizuál.";
  form.mediaUrl = "https://www.w3schools.com/html/mov_bbb.mp4";
  form.galleryText =
    "https://www.datart.cz/assets/frontend/1.2631.1/img/marketing/hp-mobil.avif\nhttps://www.w3schools.com/html/pic_trulli.jpg";
  form.priceNow = "18990";
  form.priceWas = "21990";
  form.commissionRate = "12";
  form.currency = "CZK";
  form.category = "AFFILIATE_REELS_PROMO";
  form.disclosureLabel = "Affiliate";
  form.ctaText = "Přehrát a zobrazit nabídku";
  activePanel.value = "reel";
  selectedMediaIndex.value = 0;
}

async function simulatePublish() {
  publishError.value = "";
  publishSuccess.value = "";

  const targetUrl = String(preview.value.targetUrl || "").trim();
  const title = String(preview.value.title || "").trim();

  if (!targetUrl) {
    publishError.value = "Doplň cílovou URL nabídky.";
    return;
  }

  if (!title) {
    publishError.value = "Doplň název nabídky.";
    return;
  }

  const primaryMedia = String(preview.value.primaryMedia || "").trim();
  const gallery = Array.from(
    new Set(
      (Array.isArray(preview.value.gallery)
        ? preview.value.gallery
        : []
      ).filter((x) => isHttpUrl(x)),
    ),
  );

  const imageUrl =
    form.mediaType === "image"
      ? primaryMedia
      : String(
          gallery.find((x) =>
            /\.(png|jpe?g|webp|gif|avif)(\?|#|$)/i.test(String(x || "").trim()),
          ) ||
            gallery[0] ||
            "",
        ).trim();

  const payload = {
    targetUrl,
    title,
    description: String(preview.value.description || "").trim(),
    merchantName: String(preview.value.merchantName || "").trim(),
    merchantDomain: String(preview.value.merchantDomain || "").trim(),
    category:
      String(preview.value.categoryLabel || "").trim() ||
      "AFFILIATE_SOCIAL_MANUAL",
    postType: normalizePostType(form.mediaType, preview.value.categoryLabel),
    mediaType: String(form.mediaType || "image"),
    imageUrl: imageUrl || "",
    videoUrl: form.mediaType === "video" ? primaryMedia : "",
    audioUrl: form.mediaType === "audio" ? primaryMedia : "",
    gallery,
    priceNow: preview.value.priceNow ?? null,
    priceWas: preview.value.priceWas ?? null,
    commissionRatePct: preview.value.commissionRatePct ?? null,
    currency: String(form.currency || "CZK"),
    disclosureLabel:
      String(preview.value.disclosureLabel || "").trim() || "Affiliate",
    visibility: String(preview.value.visibility || "PUBLIC").trim() || "PUBLIC",
    ctaText: String(preview.value.ctaText || "").trim() || "Zjistit víc",
  };

  publishSubmitting.value = true;

  try {
    const res = await apiPostJson(
      [
        "/api/affiliate/posts",
        "/api/v1/affiliate/posts",
        "/api/v1/affiliate/social/posts",
      ],
      payload,
    );

    const created =
      res?.data?.item || res?.data?.post || res?.item || res?.post || null;

    publishSuccess.value = created?.id
      ? `Publikováno do feedu ✅ ID: ${created.id}`
      : "Publikováno do feedu ✅";
    publishError.value = "";
  } catch (err) {
    publishSuccess.value = "";
    publishError.value =
      err?.message || "Publikace do affiliate feedu selhala.";
  } finally {
    publishSubmitting.value = false;
  }
}
</script>

<style scoped>
.aff-studio {
  position: relative;
  min-height: 100%;
  padding: 12px;
  color: #edf3ff;
  background:
    radial-gradient(
      circle at top left,
      rgba(106, 121, 255, 0.14),
      transparent 24%
    ),
    radial-gradient(
      circle at top right,
      rgba(0, 200, 170, 0.1),
      transparent 20%
    ),
    linear-gradient(180deg, #09111d 0%, #0d1727 100%);
  overflow: hidden;
}

.aff-studio__bg {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background-image:
    linear-gradient(rgba(255, 255, 255, 0.025) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.025) 1px, transparent 1px);
  background-size: 22px 22px;
  mask-image: linear-gradient(180deg, rgba(0, 0, 0, 0.75), transparent);
}

.aff-topbar,
.aff-panel {
  position: relative;
  z-index: 1;
  border: 1px solid rgba(255, 255, 255, 0.07);
  background: rgba(10, 18, 31, 0.88);
  backdrop-filter: blur(12px);
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.22);
}

.aff-topbar {
  border-radius: 18px;
  padding: 14px 16px;
  display: flex;
  justify-content: space-between;
  gap: 14px;
  align-items: center;
}

.aff-topbar__left {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  min-width: 0;
}

.aff-topbar__titles {
  min-width: 0;
}

.aff-topbar__titles h1 {
  margin: 0;
  font-size: 26px;
  line-height: 1.05;
}

.aff-topbar__eyebrow {
  margin: 0 0 6px;
  color: #98b5ff;
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.14em;
}

.aff-topbar__lead {
  margin: 6px 0 0;
  max-width: 560px;
  color: #9eb1cb;
  font-size: 13px;
  line-height: 1.45;
}

.aff-topbar__actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: flex-end;
  align-items: center;
}

.aff-publishNotice {
  margin-top: 10px;
  padding: 10px 12px;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(255, 255, 255, 0.04);
  color: #eaf2ff;
  font-size: 13px;
}

.aff-publishNotice.is-success {
  border-color: rgba(47, 211, 125, 0.35);
  background: rgba(47, 211, 125, 0.1);
  color: #bdf5d2;
}

.aff-publishNotice.is-error {
  border-color: rgba(255, 120, 120, 0.35);
  background: rgba(255, 120, 120, 0.1);
  color: #ffd1d1;
}

.aff-btn[disabled] {
  opacity: 0.72;
  cursor: wait;
}

.aff-workspace {
  position: relative;
  z-index: 1;
  margin-top: 12px;
  display: grid;
  grid-template-columns: 74px minmax(0, 1fr) 320px;
  gap: 12px;
  align-items: start;
}

.aff-leftRail,
.aff-rightPanel {
  display: grid;
  gap: 12px;
  min-width: 0;
  width: 100%;
}

.aff-leftRail {
  align-self: start;
}

.aff-rightPanel {
  grid-template-columns: 1fr;
  align-items: start;
}

.aff-rightPanel--inspector {
  position: sticky;
  top: 12px;
  align-self: start;
}

.aff-panel {
  border-radius: 16px;
  padding: 12px;
}

.aff-rail {
  position: sticky;
  top: 12px;
  align-self: start;
  z-index: 3;
  display: grid;
  gap: 8px;
}

.aff-rail__item {
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(255, 255, 255, 0.03);
  color: #e8f0ff;
  border-radius: 16px;
  min-height: 62px;
  display: grid;
  place-items: center;
  gap: 2px;
  cursor: pointer;
  transition: 160ms ease;
  padding: 8px 4px;
}

.aff-rail__item:hover,
.aff-rail__item.is-active {
  background: linear-gradient(
    135deg,
    rgba(91, 140, 255, 0.18),
    rgba(0, 200, 170, 0.12)
  );
  border-color: rgba(143, 179, 255, 0.3);
}

.aff-rail__emoji {
  font-size: 18px;
}

.aff-rail__label {
  font-size: 11px;
  color: #c6d5ea;
}

.aff-miniStats {
  display: none;
  gap: 8px;
  padding: 10px;
}

.aff-miniStats__row {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  color: #9fb2cb;
  font-size: 12px;
}

.aff-miniStats__row strong {
  color: #eff6ff;
  font-size: 12px;
  text-align: right;
}

.aff-stageArea {
  display: grid;
  gap: 12px;
  min-width: 0;
}

.aff-sourceBar {
  display: grid;
  gap: 10px;
  padding: 12px;
}

.aff-sourceBar__top {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: center;
}

.aff-sourceBar__top h2 {
  margin: 0;
  font-size: 16px;
  line-height: 1.15;
}

.aff-sectionEyebrow {
  margin: 0 0 4px;
  color: #8fb3ff;
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.14em;
}

.aff-panel__head {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  align-items: center;
}

.aff-panel__head h3 {
  margin: 0;
  font-size: 14px;
}

.aff-panel__head span {
  font-size: 12px;
  color: #a9b7cc;
}

.aff-chipBtn,
.aff-btn,
.aff-iconBtn {
  border: 0;
  border-radius: 12px;
  cursor: pointer;
  transition: 160ms ease;
}

.aff-chipBtn {
  padding: 8px 12px;
  background: rgba(255, 255, 255, 0.05);
  color: #dce7fa;
  font-weight: 700;
  font-size: 13px;
}

.aff-chipBtn.is-active {
  background: linear-gradient(135deg, #5b8cff 0%, #7a5cff 100%);
  color: white;
}

.aff-btn {
  padding: 9px 13px;
  font-weight: 800;
  background: linear-gradient(135deg, #5b8cff 0%, #7a5cff 100%);
  color: white;
  font-size: 13px;
}

.aff-btn--ghost,
.aff-iconBtn--ghost {
  background: rgba(255, 255, 255, 0.05);
  color: #ecf2ff;
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.aff-iconBtn {
  width: 38px;
  height: 38px;
  display: grid;
  place-items: center;
  font-size: 16px;
}

.aff-sourceBar__main {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 10px;
  align-items: end;
}

.aff-sourceField {
  display: grid;
  gap: 6px;
}

.aff-sourceField span {
  font-size: 12px;
  color: #9fb3cb;
}

.aff-sourceField input {
  width: 100%;
  min-height: 46px;
  border: 1px solid rgba(255, 255, 255, 0.09);
  background: rgba(255, 255, 255, 0.04);
  color: #edf4ff;
  border-radius: 14px;
  padding: 12px 14px;
  outline: none;
}

.aff-sourceBar__quickMeta {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.aff-quickMetaCard {
  min-width: 112px;
  padding: 10px 12px;
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.06);
  background: rgba(255, 255, 255, 0.03);
  display: grid;
  gap: 4px;
}

.aff-quickMetaCard span {
  color: #8fa6c4;
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.aff-quickMetaCard strong {
  color: #eef5ff;
  font-size: 13px;
}

.aff-stageGrid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
  align-items: start;
  min-width: 0;
}

.aff-canvasWrap {
  padding: 0;
  background: transparent;
  border: 0;
  box-shadow: none;
}

.aff-canvasWrap--studio {
  display: grid;
  gap: 14px;
}

.aff-canvasTopbar {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: center;
}

.aff-canvasTopbar h3 {
  margin: 0;
  font-size: 18px;
  line-height: 1.1;
}

.aff-canvasMeta {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.aff-metaChip {
  display: inline-flex;
  align-items: center;
  padding: 7px 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.08);
  color: #e8f1ff;
  font-size: 11px;
  font-weight: 700;
}

.aff-metaChip--hot {
  background: linear-gradient(
    135deg,
    rgba(255, 80, 80, 0.22),
    rgba(255, 140, 80, 0.18)
  );
}

.aff-metaChip--green {
  background: linear-gradient(
    135deg,
    rgba(47, 211, 125, 0.18),
    rgba(14, 165, 164, 0.16)
  );
}
.aff-canvas {
  width: 100%;
  min-height: 0;
  background: transparent;
  border: 0;
  border-radius: 0;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 0;
}

.aff-editorPanel {
  padding: 12px;
}

.aff-editorPanel__grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 160px 120px;
  gap: 12px;
  align-items: end;
}

.aff-editorTools {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 10px;
}

.aff-colorInput {
  width: 100%;
  min-height: 46px;
  border: 1px solid rgba(255, 255, 255, 0.09);
  background: rgba(255, 255, 255, 0.04);
  border-radius: 14px;
  padding: 6px 8px;
}

.aff-layerList {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-top: 12px;
}

.aff-layerChip {
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(255, 255, 255, 0.04);
  color: #eaf2ff;
  border-radius: 999px;
  padding: 8px 12px;
  font-size: 12px;
  cursor: pointer;
  transition: 0.18s ease;
}

.aff-layerChip:hover {
  background: rgba(255, 255, 255, 0.08);
}

.aff-layerChip.is-active {
  background: linear-gradient(135deg, #5b8cff 0%, #7a5cff 100%);
  color: #fff;
  border-color: transparent;
  box-shadow: 0 10px 24px rgba(91, 140, 255, 0.28);
}

@media (max-width: 900px) {
  .aff-editorPanel__grid {
    grid-template-columns: 1fr;
  }

  .aff-colorInput {
    min-height: 44px;
  }
}

.aff-postCard {
  display: grid;
  gap: 12px;
}

.aff-postCard--desktop {
  width: 100%;
  max-width: 680px;
  margin: 0 auto;
  padding: 16px;
  border-radius: 22px;
  background: linear-gradient(
    180deg,
    rgba(5, 16, 46, 0.98) 0%,
    rgba(3, 10, 34, 0.98) 100%
  );
  border: 1px solid rgba(63, 126, 255, 0.22);
}

.aff-postCard--desktopStudio {
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.34);
}

.aff-postCard__head {
  display: flex;
  align-items: center;
  gap: 10px;
}

.aff-postCard__avatar {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-size: 20px;
  background: rgba(91, 140, 255, 0.16);
  flex: 0 0 auto;
}

.aff-postCard__meta {
  display: grid;
  gap: 2px;
  flex: 1;
  min-width: 0;
}

.aff-postCard__meta strong {
  font-size: 14px;
}

.aff-postCard__meta span {
  color: #9cb0c8;
  font-size: 12px;
}

.aff-pill {
  padding: 7px 9px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.06);
  color: #e5eeff;
  font-size: 11px;
  white-space: nowrap;
}

.aff-postCard__media {
  position: relative;
  border-radius: 18px;
  overflow: hidden;
  min-height: 0;
  aspect-ratio: 16 / 10;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.06);
}

.aff-postCard__media--desktop {
  min-height: 0;
}

.aff-postCard__media img,
.aff-postCard__media video {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.aff-audioStage {
  min-height: 260px;
  display: grid;
  place-items: center;
  gap: 14px;
  padding: 18px;
  text-align: center;
}

.aff-audioStage--desktop {
  min-height: 360px;
}

.aff-audioStage__icon {
  font-size: 34px;
}

.aff-mediaFallback {
  min-height: 260px;
  display: grid;
  place-items: center;
  gap: 10px;
  text-align: center;
  padding: 20px;
  color: #b5c7de;
}

.aff-mediaFallback__icon {
  font-size: 30px;
}

.aff-mediaOverlay {
  position: absolute;
  inset: 12px 12px auto 12px;
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.aff-layerStage {
  position: absolute;
  inset: 0;
  z-index: 3;
  pointer-events: none;
}

.aff-layerItem {
  position: absolute;
  z-index: 4;
  pointer-events: auto;
  border: 0;
  background: rgba(2, 6, 23, 0.22);
  border-radius: 14px;
  padding: 6px 10px;
  line-height: 1.1;
  font-weight: 800;
  white-space: nowrap;
  cursor: pointer;
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.18);
}

.aff-layerItem--emoji {
  background: transparent;
  padding: 0;
  box-shadow: none;
}

.aff-layerItem--sticker {
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.aff-layerItem.is-selected {
  outline: 2px solid rgba(91, 140, 255, 0.95);
  outline-offset: 2px;
}

.aff-mediaBadge {
  padding: 7px 9px;
  border-radius: 999px;
  background: rgba(8, 14, 24, 0.74);
  color: white;
  font-size: 11px;
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.aff-mediaBadge--hot {
  background: linear-gradient(
    135deg,
    rgba(255, 80, 80, 0.88),
    rgba(255, 140, 80, 0.9)
  );
}

.aff-postCard__body {
  display: grid;
  gap: 10px;
}

.aff-postCard__titleRow {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  align-items: flex-start;
}

.aff-postCard__titleRow strong {
  font-size: 18px;
  line-height: 1.2;
}

.aff-postCard__text {
  margin: 0;
  color: #dae4f2;
  line-height: 1.52;
  font-size: 14px;
}

.aff-domain {
  color: #95b7ff;
  font-size: 12px;
  white-space: nowrap;
}

.aff-priceRow {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  align-items: center;
}

.aff-priceNow {
  font-size: 20px;
  color: #fff;
}

.aff-priceWas {
  color: #90a0b5;
  text-decoration: line-through;
  font-size: 13px;
}

.aff-discount {
  color: #ff8f8f;
  font-weight: 800;
  font-size: 13px;
}

.aff-commission {
  color: #79e2aa;
  font-weight: 800;
  font-size: 13px;
}

.aff-cta {
  display: inline-flex;
  width: fit-content;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  padding: 11px 14px;
  border-radius: 12px;
  background: linear-gradient(135deg, #2fd37d 0%, #0ea5a4 100%);
  color: white;
  font-weight: 800;
  font-size: 13px;
}

.aff-formPanel .aff-fields {
  display: grid;
  gap: 12px;
  margin-top: 12px;
  grid-template-columns: 1fr;
}

.aff-field {
  display: grid;
  gap: 6px;
}

.aff-field--full {
  grid-column: 1 / -1;
}

.aff-field span {
  font-size: 12px;
  color: #9fb3cb;
}

.aff-field input,
.aff-field textarea,
.aff-field select {
  width: 100%;
  border: 1px solid rgba(255, 255, 255, 0.09);
  background: rgba(255, 255, 255, 0.04);
  color: #edf4ff;
  border-radius: 14px;
  padding: 11px 12px;
  outline: none;
  font-size: 13px;
}

.aff-field textarea {
  min-height: 84px;
  resize: vertical;
}

@media (max-width: 1480px) {
  .aff-workspace {
    grid-template-columns: 70px minmax(0, 1fr) 300px;
  }

  .aff-sourceBar__main {
    grid-template-columns: 1fr;
  }

  .aff-sourceBar__quickMeta {
    justify-content: flex-start;
  }

  .aff-postCard--desktop {
    width: 100%;
  }
}
@media (max-width: 1120px) {
  .aff-miniStats {
    display: grid;
  }
  .aff-workspace {
    grid-template-columns: 1fr;
  }

  .aff-leftRail,
  .aff-rightPanel--inspector {
    position: static;
  }

  .aff-leftRail {
    order: 1;
  }

  .aff-stageArea {
    order: 2;
  }

  .aff-rightPanel {
    order: 3;
  }

  .aff-rail {
    grid-template-columns: repeat(6, minmax(0, 1fr));
  }
}

@media (max-width: 760px) {
  .aff-studio {
    padding: 10px;
  }

  .aff-topbar {
    padding: 12px;
    flex-direction: column;
    align-items: stretch;
  }

  .aff-topbar__titles h1 {
    font-size: 22px;
  }

  .aff-topbar__lead {
    font-size: 12px;
  }

  .aff-rail {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .aff-sourceBar__top,
  .aff-canvasTopbar,
  .aff-postCard__titleRow {
    flex-direction: column;
    align-items: flex-start;
  }

  .aff-canvasMeta,
  .aff-sourceBar__quickMeta {
    justify-content: flex-start;
  }

  .aff-canvas {
    min-height: 0;
    padding: 0;
  }

  .aff-postCard--desktop {
    padding: 14px;
    border-radius: 16px;
  }

  .aff-postCard__media--desktop {
    min-height: 260px;
  }
}
</style>
