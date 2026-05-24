<template>
  <div class="tm-page">
    <div class="tm-bg-orbit"></div>
    <div class="tm-bg-grid"></div>

    <header class="tm-header">
      <div class="tm-header-inner">
        <button type="button" class="tm-brand" @click="goAffiliateCenter">
          <span class="tm-brand-badge">TM</span>
          <span class="tm-brand-text">Affiliate Social</span>
        </button>

        <div class="tm-header-actions">
          <button type="button" class="tm-btn tm-btn-ghost" @click="reloadAll">
            Obnovit přehled
          </button>
          <button
            type="button"
            class="tm-btn tm-btn-primary"
            @click="goAffiliateCenter"
          >
            Zpět do Affiliate Social
          </button>
        </div>
      </div>
    </header>

    <main class="tm-main">
      <section class="tm-hero-card">
        <div class="tm-hero-copy">
          <p class="tm-eyebrow">Hotovo</p>
          <h1>Affiliate přehled je připravený</h1>
          <p class="tm-hero-text">
            Tady uvidíš, jak si vede tvoje sdílení. Kolik lidí kliklo, kolik se
            připsalo na peněženku a jaké provize už opravdu prošly.
          </p>

          <div class="tm-hero-actions">
            <button
              type="button"
              class="tm-btn tm-btn-primary"
              @click="goAffiliateCenter"
            >
              Otevřít Affiliate Social
            </button>
            <button
              type="button"
              class="tm-btn tm-btn-secondary"
              @click="goWallet"
            >
              Otevřít peněženku
            </button>
          </div>
        </div>

        <div class="tm-hero-status">
          <div class="tm-status-card">
            <span class="tm-status-label">Partnerský kód</span>
            <div class="tm-code-row">
              <code>{{ affiliateCode || "—" }}</code>
              <button
                type="button"
                class="tm-btn tm-btn-ghost tm-btn-sm"
                :disabled="!affiliateCode"
                @click="copyCode"
              >
                Kopírovat
              </button>
            </div>
          </div>

          <div class="tm-status-card">
            <span class="tm-status-label">Stav programu</span>
            <strong class="tm-status-value">{{ affiliateStatusLabel }}</strong>
            <span class="tm-status-sub">
              Peníze za potvrzené provize chodí rovnou do tvé Trezzo peněženky.
            </span>
          </div>
        </div>
      </section>

      <section class="tm-grid tm-grid--stats">
        <article class="tm-stat-card">
          <span class="tm-stat-label">Celkem kliků</span>
          <strong class="tm-stat-value">{{ summaryStats.totalClicks }}</strong>
          <span class="tm-stat-sub"
            >Kolikrát lidé otevřeli tvůj sdílený odkaz.</span
          >
        </article>

        <article class="tm-stat-card">
          <span class="tm-stat-label">Potvrzené provize</span>
          <strong class="tm-stat-value">
            {{ formatMoney(summaryStats.totalPaid, summaryStats.currency) }}
          </strong>
          <span class="tm-stat-sub"
            >Tohle už je připsané jako hotová odměna.</span
          >
        </article>

        <article class="tm-stat-card">
          <span class="tm-stat-label">Celkem vyděláno</span>
          <strong class="tm-stat-value">
            {{
              formatMoney(summaryStats.totalCommission, summaryStats.currency)
            }}
          </strong>
          <span class="tm-stat-sub"
            >Součet všech affiliate provizí v systému.</span
          >
        </article>

        <article class="tm-stat-card">
          <span class="tm-stat-label">Zůstatek v peněžence</span>
          <strong class="tm-stat-value">
            {{ formatMoney(walletMainAmount, walletMainCurrency) }}
          </strong>
          <span class="tm-stat-sub"
            >Aktuální stav tvé hlavní měny v peněžence.</span
          >
        </article>
      </section>

      <section class="tm-grid tm-grid--main">
        <section class="tm-panel">
          <div class="tm-panel-head">
            <div>
              <h2>Jak to funguje</h2>
              <p>
                Sdílíš obsah, lidé klikají, a za potvrzené provize se ti peníze
                připisují přímo do Trezzo peněženky.
              </p>
            </div>
          </div>

          <div class="tm-steps">
            <div class="tm-step">
              <div class="tm-step-num">1</div>
              <div>
                <h3>Sdílíš nabídku</h3>
                <p>
                  V Affiliate Social budeš sdílet produkty, akce a obsah z
                  e-shopů a dalších webů.
                </p>
              </div>
            </div>

            <div class="tm-step">
              <div class="tm-step-num">2</div>
              <div>
                <h3>Lidé kliknou</h3>
                <p>
                  Každý klik na tvůj partnerský odkaz se zapíše do přehledu
                  událostí.
                </p>
              </div>
            </div>

            <div class="tm-step">
              <div class="tm-step-num">3</div>
              <div>
                <h3>Provize se připíše</h3>
                <p>
                  Jakmile je provize potvrzená, připíše se do systému a rovnou i
                  do tvé Trezzo peněženky.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section class="tm-panel">
          <div class="tm-panel-head">
            <div>
              <h2>Rychlý přehled</h2>
              <p>To nejdůležitější na jednom místě bez složitostí.</p>
            </div>
          </div>

          <div class="tm-kv-list">
            <div class="tm-kv-row">
              <span>Partnerský kód</span>
              <strong>{{ affiliateCode || "—" }}</strong>
            </div>
            <div class="tm-kv-row">
              <span>Měna programu</span>
              <strong>{{ summaryStats.currency }}</strong>
            </div>
            <div class="tm-kv-row">
              <span>Celkem objednávek</span>
              <strong>{{ summaryStats.totalOrders }}</strong>
            </div>
            <div class="tm-kv-row">
              <span>Obrat přes affiliate</span>
              <strong>{{
                formatMoney(summaryStats.totalRevenue, summaryStats.currency)
              }}</strong>
            </div>
            <div class="tm-kv-row">
              <span>Čekající provize</span>
              <strong>{{
                formatMoney(summaryStats.totalPending, summaryStats.currency)
              }}</strong>
            </div>
            <div class="tm-kv-row">
              <span>Naposledy aktualizováno</span>
              <strong>{{ formatDateTime(summaryMetaTs) }}</strong>
            </div>
          </div>
        </section>
      </section>

      <section class="tm-grid tm-grid--wallet">
        <section class="tm-panel">
          <div class="tm-panel-head">
            <div>
              <h2>Poslední připsané provize</h2>
              <p>Tohle už prošlo do peněženky jako affiliate odměna.</p>
            </div>
          </div>

          <div v-if="historyLoading" class="tm-empty">
            Načítám historii provizí…
          </div>
          <div v-else-if="walletHistory.length === 0" class="tm-empty">
            Zatím tu není žádná připsaná affiliate provize.
          </div>
          <div v-else class="tm-table-wrap">
            <table class="tm-table">
              <thead>
                <tr>
                  <th>Datum</th>
                  <th>Popis</th>
                  <th>Měna</th>
                  <th>Částka</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="item in walletHistory" :key="item.id">
                  <td>{{ formatDateTime(item.createdAt) }}</td>
                  <td>{{ item.description || "Affiliate provize" }}</td>
                  <td>{{ item.currency || "CZK" }}</td>
                  <td>
                    {{ formatMoney(item.amount, item.currency || "CZK") }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section class="tm-panel">
          <div class="tm-panel-head">
            <div>
              <h2>Poslední affiliate události</h2>
              <p>Kliky a provize na jednom místě.</p>
            </div>
          </div>

          <div v-if="eventsLoading" class="tm-empty">Načítám události…</div>
          <div v-else-if="timeline.length === 0" class="tm-empty">
            Zatím tu nejsou žádné affiliate události.
          </div>
          <div v-else class="tm-events">
            <article v-for="item in timeline" :key="item.id" class="tm-event">
              <div class="tm-event-top">
                <span class="tm-chip" :class="chipClass(item.type)">
                  {{ eventLabel(item.type) }}
                </span>
                <span class="tm-event-time">{{ formatDateTime(item.at) }}</span>
              </div>

              <h3>{{ item.title || fallbackEventTitle(item) }}</h3>
              <p>{{ item.description || fallbackEventDescription(item) }}</p>

              <div v-if="item.amount != null" class="tm-event-money">
                {{
                  formatMoney(
                    item.amount,
                    item.currency || summaryStats.currency,
                  )
                }}
              </div>
            </article>
          </div>
        </section>
      </section>
    </main>
  </div>
</template>

<script setup>
import ENDPOINTS from "@/api/endpoints.js";
import httpClient from "@/services/httpClient.js";
import { computed, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import { ROUTE_NAMES } from "../../router";

const router = useRouter();

const summary = ref(null);
const summaryMetaTs = ref(null);

const wallet = ref(null);
const walletHistory = ref([]);
const timeline = ref([]);

const loadingSummary = ref(false);
const walletLoading = ref(false);
const historyLoading = ref(false);
const eventsLoading = ref(false);

async function apiFetch(path, options = {}) {
  try {
    return await httpClient.request(path, options);
  } catch (err) {
    if (err && (err.status === 401 || err.statusCode === 401)) {
      try {
        router.push({
          name: ROUTE_NAMES.AUTH,
          query: { redirect: router.currentRoute.value.fullPath },
        });
      } catch (_) {}
    }
    throw err;
  }
}

const affiliateCode = computed(() => summary.value?.code || "");
const affiliateStatus = computed(() =>
  String(summary.value?.status || "").toUpperCase(),
);

const affiliateStatusLabel = computed(() => {
  switch (affiliateStatus.value) {
    case "ACTIVE":
      return "Aktivní";
    case "PAUSED":
      return "Pozastavený";
    case "BANNED":
      return "Blokovaný";
    default:
      return "Neznámý";
  }
});

const summaryStats = computed(() => {
  const stats = summary.value?.stats || {};
  return {
    totalClicks: Number(stats.totalClicks || 0),
    totalLeads: Number(stats.totalLeads || 0),
    totalOrders: Number(stats.totalOrders || 0),
    totalRevenue: Number(stats.totalRevenue || 0),
    totalCommission: Number(stats.totalCommission || 0),
    totalPending: Number(stats.totalPending || 0),
    totalApproved: Number(stats.totalApproved || 0),
    totalPaid: Number(stats.totalPaid || 0),
    currency: String(stats.currency || "CZK").toUpperCase(),
  };
});

const walletMainCurrency = computed(() => {
  const balances = Array.isArray(wallet.value?.balances)
    ? wallet.value.balances
    : [];
  const firstPositive =
    balances.find((item) => Number(item?.amount || 0) > 0)?.currency || null;
  return String(
    firstPositive || wallet.value?.defaultCurrency || "CZK",
  ).toUpperCase();
});

const walletMainAmount = computed(() => {
  const balances = Array.isArray(wallet.value?.balances)
    ? wallet.value.balances
    : [];
  const found = balances.find(
    (item) =>
      String(item?.currency || "").toUpperCase() === walletMainCurrency.value,
  );
  return Number(found?.amount || 0);
});

async function loadSummary() {
  loadingSummary.value = true;
  try {
    const r = await apiFetch(ENDPOINTS.affiliate.me);
    summary.value = r?.data || null;
    summaryMetaTs.value = r?.meta?.ts || null;
  } catch (err) {
    console.error("Affiliate summary se nepodařilo načíst:", err);
  } finally {
    loadingSummary.value = false;
  }
}

async function loadWallet() {
  walletLoading.value = true;
  try {
    const r = await apiFetch(ENDPOINTS.wallet.me);
    wallet.value = r?.wallet || null;
  } catch (err) {
    console.error("Peněženku se nepodařilo načíst:", err);
  } finally {
    walletLoading.value = false;
  }
}

async function loadWalletHistory() {
  historyLoading.value = true;
  try {
    const r = await apiFetch(
      `${ENDPOINTS.wallet.meHistory}?category=affiliate_commission&limit=6`,
    );
    walletHistory.value = Array.isArray(r?.items) ? r.items : [];
  } catch (err) {
    console.error("Historii affiliate provizí se nepodařilo načíst:", err);
    walletHistory.value = [];
  } finally {
    historyLoading.value = false;
  }
}

async function loadEvents() {
  eventsLoading.value = true;
  try {
    const r = await apiFetch(`${ENDPOINTS.affiliate.myEvents}?limit=10`);
    timeline.value = Array.isArray(r?.data?.timeline) ? r.data.timeline : [];
  } catch (err) {
    console.error("Affiliate události se nepodařilo načíst:", err);
    timeline.value = [];
  } finally {
    eventsLoading.value = false;
  }
}

async function reloadAll() {
  await Promise.all([
    loadSummary(),
    loadWallet(),
    loadWalletHistory(),
    loadEvents(),
  ]);
}

function formatMoney(value, currency = "CZK") {
  const amount = Number(value || 0);
  const cur = String(currency || "CZK").toUpperCase();

  try {
    return new Intl.NumberFormat("cs-CZ", {
      style: "currency",
      currency: cur,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch (_) {
    return `${amount} ${cur}`;
  }
}

function formatDateTime(value) {
  if (!value) return "—";
  const dt = new Date(value);
  if (Number.isNaN(dt.getTime())) return "—";

  return dt.toLocaleString("cs-CZ", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function eventLabel(type) {
  const clean = String(type || "").toUpperCase();
  if (clean === "CLICK") return "Klik";
  if (clean === "COMMISSION") return "Provize";
  return "Událost";
}

function chipClass(type) {
  const clean = String(type || "").toUpperCase();
  if (clean === "CLICK") return "tm-chip-click";
  if (clean === "COMMISSION") return "tm-chip-commission";
  return "";
}

function fallbackEventTitle(item) {
  const clean = String(item?.type || "").toUpperCase();
  if (clean === "CLICK") return "Klik na sdílený odkaz";
  if (clean === "COMMISSION") return "Připsaná provize";
  return "Affiliate událost";
}

function fallbackEventDescription(item) {
  const clean = String(item?.type || "").toUpperCase();
  if (clean === "CLICK") return "Někdo otevřel tvůj sdílený odkaz.";
  if (clean === "COMMISSION")
    return "Provize byla zpracovaná a zapsaná do systému.";
  return "Proběhla nová aktivita.";
}

async function copyCode() {
  if (!affiliateCode.value) return;
  try {
    await navigator.clipboard.writeText(affiliateCode.value);
  } catch (err) {
    console.warn("Kód se nepodařilo zkopírovat:", err);
  }
}

function goAffiliateCenter() {
  router.push({ name: ROUTE_NAMES.AFFILIATE_CENTER || "AffiliateCenter" });
}

function goWallet() {
  router.push("/wallet/me");
}

onMounted(() => {
  reloadAll();
});
</script>

<style scoped>
.tm-page {
  min-height: 100vh;
  color: #e5eefb;
  background:
    radial-gradient(circle at top, rgba(59, 130, 246, 0.16), transparent 30%),
    radial-gradient(
      circle at 80% 20%,
      rgba(34, 197, 94, 0.12),
      transparent 26%
    ),
    linear-gradient(180deg, #07111f 0%, #0b1220 100%);
  position: relative;
  overflow: hidden;
}

.tm-bg-orbit {
  position: fixed;
  inset: -20%;
  background:
    radial-gradient(
      circle at 20% 30%,
      rgba(74, 222, 128, 0.12),
      transparent 24%
    ),
    radial-gradient(
      circle at 80% 20%,
      rgba(96, 165, 250, 0.14),
      transparent 26%
    ),
    radial-gradient(
      circle at 50% 80%,
      rgba(168, 85, 247, 0.09),
      transparent 24%
    );
  pointer-events: none;
  z-index: 0;
}

.tm-bg-grid {
  position: fixed;
  inset: 0;
  background-image:
    linear-gradient(rgba(148, 163, 184, 0.06) 1px, transparent 1px),
    linear-gradient(90deg, rgba(148, 163, 184, 0.06) 1px, transparent 1px);
  background-size: 26px 26px;
  pointer-events: none;
  z-index: 0;
}

.tm-header {
  position: sticky;
  top: 0;
  z-index: 20;
  backdrop-filter: blur(16px);
  background: rgba(7, 17, 31, 0.72);
  border-bottom: 1px solid rgba(148, 163, 184, 0.14);
}

.tm-header-inner {
  max-width: 1240px;
  margin: 0 auto;
  padding: 1rem 1.25rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
}

.tm-brand {
  display: inline-flex;
  align-items: center;
  gap: 0.8rem;
  border: 0;
  background: transparent;
  color: inherit;
  cursor: pointer;
}

.tm-brand-badge {
  width: 38px;
  height: 38px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  color: #04111d;
  background: linear-gradient(135deg, #60a5fa, #4ade80);
  box-shadow: 0 10px 24px rgba(74, 222, 128, 0.24);
}

.tm-brand-text {
  font-weight: 700;
  font-size: 1rem;
}

.tm-header-actions {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.tm-main {
  position: relative;
  z-index: 1;
  max-width: 1240px;
  margin: 0 auto;
  padding: 1.5rem 1.25rem 3rem;
}

.tm-hero-card,
.tm-panel,
.tm-stat-card {
  background: rgba(11, 18, 32, 0.88);
  border: 1px solid rgba(148, 163, 184, 0.16);
  box-shadow: 0 18px 50px rgba(2, 6, 23, 0.32);
  backdrop-filter: blur(14px);
}

.tm-hero-card {
  border-radius: 24px;
  padding: 1.5rem;
  display: grid;
  grid-template-columns: 1.3fr 0.9fr;
  gap: 1rem;
}

.tm-eyebrow {
  margin: 0 0 0.4rem;
  color: #86efac;
  font-size: 0.82rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.tm-hero-copy h1 {
  margin: 0;
  font-size: 2rem;
  line-height: 1.1;
}

.tm-hero-text {
  margin: 0.9rem 0 0;
  color: #c8d6ea;
  max-width: 680px;
  line-height: 1.65;
}

.tm-hero-actions {
  margin-top: 1.15rem;
  display: flex;
  gap: 0.8rem;
  flex-wrap: wrap;
}

.tm-hero-status {
  display: grid;
  gap: 1rem;
}

.tm-status-card {
  border-radius: 18px;
  padding: 1rem;
  background: rgba(15, 23, 42, 0.72);
  border: 1px solid rgba(148, 163, 184, 0.14);
}

.tm-status-label {
  display: block;
  font-size: 0.8rem;
  color: #93a7c4;
  margin-bottom: 0.45rem;
}

.tm-status-value {
  font-size: 1.1rem;
  color: #f8fbff;
}

.tm-status-sub {
  display: block;
  margin-top: 0.45rem;
  color: #bfd0e5;
  font-size: 0.92rem;
  line-height: 1.5;
}

.tm-grid {
  display: grid;
  gap: 1rem;
  margin-top: 1rem;
}

.tm-grid--stats {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.tm-grid--main,
.tm-grid--wallet {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.tm-stat-card {
  border-radius: 20px;
  padding: 1.15rem;
}

.tm-stat-label {
  display: block;
  color: #98acc7;
  font-size: 0.86rem;
  margin-bottom: 0.55rem;
}

.tm-stat-value {
  display: block;
  font-size: 1.6rem;
  line-height: 1.1;
  font-weight: 800;
}

.tm-stat-sub {
  display: block;
  margin-top: 0.55rem;
  color: #c2d1e4;
  font-size: 0.9rem;
  line-height: 1.5;
}

.tm-panel {
  border-radius: 22px;
  padding: 1.15rem;
}

.tm-panel-head {
  display: flex;
  justify-content: space-between;
  align-items: start;
  gap: 1rem;
  margin-bottom: 1rem;
}

.tm-panel-head h2 {
  margin: 0;
  font-size: 1.2rem;
}

.tm-panel-head p {
  margin: 0.45rem 0 0;
  color: #bfd0e5;
  line-height: 1.55;
}

.tm-steps {
  display: grid;
  gap: 0.9rem;
}

.tm-step {
  display: grid;
  grid-template-columns: 48px 1fr;
  gap: 0.9rem;
  align-items: start;
  padding: 0.95rem;
  border-radius: 18px;
  background: rgba(15, 23, 42, 0.56);
  border: 1px solid rgba(148, 163, 184, 0.12);
}

.tm-step-num {
  width: 48px;
  height: 48px;
  border-radius: 16px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  background: linear-gradient(
    135deg,
    rgba(96, 165, 250, 0.24),
    rgba(74, 222, 128, 0.24)
  );
  color: #f8fbff;
}

.tm-step h3 {
  margin: 0 0 0.25rem;
  font-size: 1rem;
}

.tm-step p {
  margin: 0;
  color: #c2d1e4;
  line-height: 1.55;
}

.tm-kv-list {
  display: grid;
  gap: 0.7rem;
}

.tm-kv-row {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.85rem 0.95rem;
  border-radius: 16px;
  background: rgba(15, 23, 42, 0.56);
  border: 1px solid rgba(148, 163, 184, 0.12);
}

.tm-kv-row span {
  color: #9db1cc;
}

.tm-kv-row strong {
  text-align: right;
}

.tm-table-wrap {
  overflow-x: auto;
}

.tm-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 620px;
}

.tm-table th,
.tm-table td {
  padding: 0.85rem 0.8rem;
  text-align: left;
  border-bottom: 1px solid rgba(148, 163, 184, 0.12);
}

.tm-table th {
  color: #9db1cc;
  font-size: 0.84rem;
  font-weight: 700;
}

.tm-events {
  display: grid;
  gap: 0.85rem;
}

.tm-event {
  border-radius: 18px;
  padding: 1rem;
  background: rgba(15, 23, 42, 0.56);
  border: 1px solid rgba(148, 163, 184, 0.12);
}

.tm-event-top {
  display: flex;
  justify-content: space-between;
  gap: 0.8rem;
  align-items: center;
  margin-bottom: 0.55rem;
}

.tm-event h3 {
  margin: 0;
  font-size: 1rem;
}

.tm-event p {
  margin: 0.4rem 0 0;
  color: #c2d1e4;
  line-height: 1.55;
}

.tm-event-time {
  color: #93a7c4;
  font-size: 0.82rem;
}

.tm-event-money {
  margin-top: 0.7rem;
  font-weight: 800;
  color: #86efac;
}

.tm-chip {
  display: inline-flex;
  align-items: center;
  padding: 0.32rem 0.62rem;
  border-radius: 999px;
  font-size: 0.76rem;
  font-weight: 700;
  border: 1px solid rgba(148, 163, 184, 0.16);
  background: rgba(30, 41, 59, 0.72);
}

.tm-chip-click {
  color: #bfdbfe;
  background: rgba(37, 99, 235, 0.16);
}

.tm-chip-commission {
  color: #bbf7d0;
  background: rgba(22, 163, 74, 0.16);
}

.tm-code-row {
  display: flex;
  gap: 0.7rem;
  align-items: center;
  flex-wrap: wrap;
}

code {
  padding: 0.5rem 0.75rem;
  border-radius: 12px;
  background: rgba(2, 6, 23, 0.55);
  border: 1px solid rgba(148, 163, 184, 0.14);
  color: #e6eefb;
  font-family:
    ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono",
    "Courier New", monospace;
}

.tm-empty {
  padding: 1rem;
  border-radius: 16px;
  background: rgba(15, 23, 42, 0.56);
  color: #bfd0e5;
  border: 1px solid rgba(148, 163, 184, 0.12);
}

.tm-btn {
  appearance: none;
  border: 0;
  cursor: pointer;
  border-radius: 999px;
  padding: 0.78rem 1rem;
  font-weight: 700;
  transition: 0.18s ease;
}

.tm-btn-sm {
  padding: 0.5rem 0.8rem;
  font-size: 0.88rem;
}

.tm-btn-primary {
  color: #06121d;
  background: linear-gradient(135deg, #60a5fa, #4ade80);
}

.tm-btn-primary:hover {
  transform: translateY(-1px);
  filter: brightness(1.04);
}

.tm-btn-secondary {
  color: #eef6ff;
  background: rgba(30, 41, 59, 0.88);
  border: 1px solid rgba(148, 163, 184, 0.16);
}

.tm-btn-ghost {
  color: #d7e5f7;
  background: rgba(15, 23, 42, 0.54);
  border: 1px solid rgba(148, 163, 184, 0.14);
}

.tm-btn-secondary:hover,
.tm-btn-ghost:hover {
  background: rgba(30, 41, 59, 0.95);
}

@media (max-width: 1100px) {
  .tm-grid--stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .tm-grid--main,
  .tm-grid--wallet,
  .tm-hero-card {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 720px) {
  .tm-header-inner {
    flex-direction: column;
    align-items: stretch;
  }

  .tm-header-actions,
  .tm-hero-actions {
    flex-direction: column;
  }

  .tm-grid--stats {
    grid-template-columns: 1fr;
  }

  .tm-main {
    padding-left: 1rem;
    padding-right: 1rem;
  }

  .tm-table {
    min-width: 560px;
  }
}
</style>
