<template>
  <div class="tm-page">
    <div class="tm-bg-orbit"></div>
    <div class="tm-bg-grid"></div>

    <main class="tm-main">
      <section class="tm-hero">
        <div class="tm-hero__content">
          <p class="tm-kicker">💸 Affiliate Social • Provize a peněženka</p>
          <h1>Všechno, co vyděláš sdílením, uvidíš tady</h1>
          <p class="tm-subtitle">
            Tohle je tvoje přehledová stránka pro affiliate provize. Jakmile někdo
            nakoupí přes tvůj sdílený obsah, odměna se připíše do Trezzo peněženky
            a tady ji uvidíš přehledně na jednom místě.
          </p>

          <div class="tm-hero__actions">
            <button type="button" class="tm-btn tm-btn-primary" @click="reloadData">
              🔄 Obnovit data
            </button>
            <RouterLink class="tm-btn tm-btn-ghost" to="/affiliate">
              ← Zpět do Affiliate Social
            </RouterLink>
          </div>
        </div>

        <div class="tm-hero__side">
          <div class="tm-side-card">
            <span class="tm-side-label">Tvůj partnerský kód</span>
            <strong class="tm-side-value">{{ affiliateCode }}</strong>
            <span class="tm-side-note">
              Sdílej obsah, přiváděj nákupy a provize se budou připisovat automaticky.
            </span>
          </div>

          <div class="tm-side-card">
            <span class="tm-side-label">Hlavní měna přehledu</span>
            <strong class="tm-side-value">{{ statsCurrency }}</strong>
            <span class="tm-side-note">
              Peněženka u Trezza počítá s CZK, EUR i USD.
            </span>
          </div>
        </div>
      </section>

      <section class="tm-info-grid">
        <article class="tm-info-card">
          <h2>Jak to funguje</h2>
          <p>
            Nemusíš nic ručně dobíjet. Tahle stránka slouží jako přehled provizí,
            které ti chodí do Trezzo peněženky za sdílený obsah a nákupy přes tvůj
            affiliate kód.
          </p>
          <ul class="tm-list">
            <li>Sdílíš obsah nebo odkaz</li>
            <li>Někdo přes něj klikne a nakoupí</li>
            <li>Provize se připíše do peněženky</li>
            <li>Tady vidíš výsledky a historii</li>
          </ul>
        </article>

        <article class="tm-info-card">
          <h2>Co tu uvidíš</h2>
          <p>
            Přehled peněženky, dosud připsané affiliate provize a poslední pohyby,
            které souvisí se sdíleným obsahem.
          </p>
          <ul class="tm-list">
            <li>aktuální zůstatky podle měn</li>
            <li>celkem vyděláno přes affiliate</li>
            <li>poslední připsané provize</li>
            <li>rychlý vstup zpět do Affiliate Social</li>
          </ul>
        </article>
      </section>

      <section class="tm-stats">
        <div class="tm-section-head">
          <h2>Přehled provizí</h2>
          <p>Rychlý pohled na to, co už se ti v affiliate části nasbíralo.</p>
        </div>

        <div class="tm-stats-grid">
          <article class="tm-stat-card">
            <span class="tm-stat-label">Celkem kliků</span>
            <strong class="tm-stat-value">{{ formatNumber(affiliateSummary?.stats?.totalClicks ?? 0) }}</strong>
            <span class="tm-stat-note">Kolikrát lidé otevřeli tvůj sdílený odkaz.</span>
          </article>

          <article class="tm-stat-card">
            <span class="tm-stat-label">Celkem objednávek</span>
            <strong class="tm-stat-value">{{ formatNumber(affiliateSummary?.stats?.totalOrders ?? 0) }}</strong>
            <span class="tm-stat-note">Počet započtených konverzí.</span>
          </article>

          <article class="tm-stat-card">
            <span class="tm-stat-label">Celkem provize</span>
            <strong class="tm-stat-value">{{ formatMoney(affiliateSummary?.stats?.totalCommission ?? 0, statsCurrency) }}</strong>
            <span class="tm-stat-note">Součet připsaných affiliate provizí.</span>
          </article>

          <article class="tm-stat-card">
            <span class="tm-stat-label">Celkem obrat</span>
            <strong class="tm-stat-value">{{ formatMoney(affiliateSummary?.stats?.totalRevenue ?? 0, statsCurrency) }}</strong>
            <span class="tm-stat-note">Objem nákupů, ze kterých se počítaly provize.</span>
          </article>
        </div>
      </section>

      <section class="tm-wallet">
        <div class="tm-section-head">
          <h2>Trezzo peněženka</h2>
          <p>Tady vidíš, kolik máš aktuálně k dispozici v jednotlivých měnách.</p>
        </div>

        <div class="tm-wallet-grid">
          <article
            v-for="item in walletBalances"
            :key="item.currency"
            class="tm-balance-card"
          >
            <span class="tm-balance-currency">{{ item.currency }}</span>
            <strong class="tm-balance-amount">{{ formatMoney(item.amount, item.currency) }}</strong>
            <span class="tm-balance-note">
              Dostupný zůstatek v peněžence
            </span>
          </article>
        </div>

        <div class="tm-wallet-summary">
          <div class="tm-wallet-summary__item">
            <span class="tm-wallet-summary__label">Celkem vyděláno</span>
            <strong>{{ formatMoney(wallet?.totalEarned ?? 0, wallet?.defaultCurrency || "CZK") }}</strong>
          </div>
          <div class="tm-wallet-summary__item">
            <span class="tm-wallet-summary__label">Celkem vybráno</span>
            <strong>{{ formatMoney(wallet?.totalWithdrawn ?? 0, wallet?.defaultCurrency || "CZK") }}</strong>
          </div>
          <div class="tm-wallet-summary__item">
            <span class="tm-wallet-summary__label">Čeká na výplatu</span>
            <strong>{{ formatMoney(wallet?.totalPendingPayout ?? 0, wallet?.defaultCurrency || "CZK") }}</strong>
          </div>
        </div>
      </section>

      <section class="tm-history">
        <div class="tm-section-head">
          <h2>Poslední affiliate provize</h2>
          <p>
            Tady se zobrazují poslední pohyby v peněžence, které přišly z affiliate
            provizí.
          </p>
        </div>

        <div class="tm-table-wrap">
          <table class="tm-table">
            <thead>
              <tr>
                <th>Datum</th>
                <th>Částka</th>
                <th>Měna</th>
                <th>Stav</th>
                <th>Popis</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="loadingHistory">
                <td colspan="5" class="tm-empty">Načítám historii provizí…</td>
              </tr>
              <tr v-else-if="history.length === 0">
                <td colspan="5" class="tm-empty">
                  Zatím tu není žádná affiliate provize. Jakmile se připíše první,
                  uvidíš ji tady.
                </td>
              </tr>
              <tr v-for="item in history" :key="item.id">
                <td>{{ formatDateTime(item.createdAt) }}</td>
                <td>{{ formatMoney(item.amount, item.currency) }}</td>
                <td>{{ item.currency }}</td>
                <td>
                  <span class="tm-badge" :class="statusClass(item.status)">
                    {{ statusLabel(item.status) }}
                  </span>
                </td>
                <td>{{ item.description || "Affiliate provize" }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section v-if="errorMessage" class="tm-error-box" aria-live="polite">
        {{ errorMessage }}
      </section>
    </main>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { RouterLink, useRouter } from "vue-router";
import ENDPOINTS from "@/api/endpoints.js";
import httpClient from "@/services/httpClient.js";
import { ROUTE_NAMES } from "../../router";

const router = useRouter();

const affiliateSummary = ref(null);
const wallet = ref(null);
const history = ref([]);

const loadingSummary = ref(false);
const loadingWallet = ref(false);
const loadingHistory = ref(false);
const errorMessage = ref("");

const affiliateCode = computed(() => affiliateSummary.value?.code || "—");
const statsCurrency = computed(
  () => affiliateSummary.value?.stats?.currency || wallet.value?.defaultCurrency || "CZK",
);
const walletBalances = computed(() => {
  const arr = Array.isArray(wallet.value?.balances) ? wallet.value.balances : [];
  const known = ["CZK", "EUR", "USD"];
  const map = new Map(arr.map((x) => [String(x.currency || "").toUpperCase(), x]));
  return known.map((currency) => {
    const row = map.get(currency);
    return {
      currency,
      amount: Number(row?.amount || 0),
    };
  });
});

async function apiFetch(path, options = {}) {
  try {
    return await httpClient.request(path, options);
  } catch (err) {
    if (err && (err.status === 401 || err.statusCode === 401)) {
      try {
        router.push({
          name: ROUTE_NAMES.LOGIN,
          query: { redirect: router.currentRoute.value.fullPath },
        });
      } catch (_) {}
    }
    throw err;
  }
}

async function loadAffiliateSummary() {
  loadingSummary.value = true;
  try {
    const res = await apiFetch(ENDPOINTS.affiliate.me);
    affiliateSummary.value = res?.data || null;
  } finally {
    loadingSummary.value = false;
  }
}

async function loadWallet() {
  loadingWallet.value = true;
  try {
    const res = await apiFetch(ENDPOINTS.wallet.me);
    wallet.value = res?.wallet || null;
  } finally {
    loadingWallet.value = false;
  }
}

async function loadHistory() {
  loadingHistory.value = true;
  try {
    const res = await apiFetch(`${ENDPOINTS.wallet.meHistory}?category=affiliate_commission&limit=20`);
    history.value = Array.isArray(res?.items) ? res.items : [];
  } finally {
    loadingHistory.value = false;
  }
}

async function reloadData() {
  errorMessage.value = "";
  try {
    await Promise.all([loadAffiliateSummary(), loadWallet(), loadHistory()]);
  } catch (err) {
    console.error("AffiliateTopup reload failed:", err);
    errorMessage.value =
      "Nepodařilo se načíst provize nebo peněženku. Obnov stránku a zkus to znovu.";
  }
}

function formatNumber(value) {
  return new Intl.NumberFormat("cs-CZ").format(Number(value || 0));
}

function formatMoney(value, currency = "CZK") {
  try {
    return new Intl.NumberFormat("cs-CZ", {
      style: "currency",
      currency: String(currency || "CZK").toUpperCase(),
      maximumFractionDigits: 2,
    }).format(Number(value || 0));
  } catch (_) {
    return `${formatNumber(value)} ${currency}`;
  }
}

function formatDateTime(value) {
  if (!value) return "—";
  const dt = new Date(value);
  return dt.toLocaleString("cs-CZ", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function statusLabel(status) {
  switch (String(status || "").toLowerCase()) {
    case "completed":
      return "Připsáno";
    case "pending":
      return "Čeká";
    case "processing":
      return "Zpracovává se";
    case "failed":
      return "Chyba";
    case "rejected":
      return "Zamítnuto";
    default:
      return "Neznámý stav";
  }
}

function statusClass(status) {
  switch (String(status || "").toLowerCase()) {
    case "completed":
      return "is-completed";
    case "pending":
    case "processing":
      return "is-pending";
    case "failed":
    case "rejected":
      return "is-failed";
    default:
      return "";
  }
}

onMounted(() => {
  reloadData();
});
</script>

<style scoped>
.tm-page {
  min-height: 100vh;
  background: radial-gradient(circle at top, #020617 0, #020617 55%, #020617 100%);
  color: #e5e7eb;
  position: relative;
  overflow: hidden;
}

.tm-bg-orbit {
  position: fixed;
  inset: -40%;
  background:
    radial-gradient(circle at 10% 10%, rgba(34, 197, 94, 0.15), transparent 60%),
    radial-gradient(circle at 80% 0%, rgba(59, 130, 246, 0.18), transparent 55%),
    radial-gradient(circle at 10% 90%, rgba(236, 72, 153, 0.15), transparent 55%);
  opacity: 0.9;
  pointer-events: none;
  z-index: -2;
}

.tm-bg-grid {
  position: fixed;
  inset: 0;
  background-image:
    linear-gradient(rgba(148, 163, 184, 0.06) 1px, transparent 1px),
    linear-gradient(90deg, rgba(148, 163, 184, 0.06) 1px, transparent 1px);
  background-size: 26px 26px;
  opacity: 0.5;
  mix-blend-mode: soft-light;
  pointer-events: none;
  z-index: -1;
}

.tm-main {
  max-width: 1200px;
  margin: 0 auto;
  padding: 32px 20px 56px;
}

.tm-hero {
  display: grid;
  grid-template-columns: 1.5fr 0.9fr;
  gap: 20px;
  align-items: stretch;
}

.tm-hero__content,
.tm-hero__side,
.tm-info-card,
.tm-stat-card,
.tm-balance-card,
.tm-table-wrap,
.tm-error-box {
  border: 1px solid rgba(148, 163, 184, 0.28);
  background: rgba(15, 23, 42, 0.78);
  backdrop-filter: blur(14px);
  box-shadow: 0 18px 40px rgba(2, 6, 23, 0.28);
}

.tm-hero__content {
  border-radius: 24px;
  padding: 28px;
}

.tm-kicker {
  margin: 0 0 10px;
  color: #86efac;
  font-weight: 700;
  letter-spacing: 0.02em;
}

.tm-hero h1 {
  margin: 0;
  font-size: 38px;
  line-height: 1.08;
}

.tm-subtitle {
  margin: 14px 0 0;
  max-width: 760px;
  color: #cbd5e1;
  font-size: 16px;
  line-height: 1.65;
}

.tm-hero__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 22px;
}

.tm-hero__side {
  display: grid;
  gap: 16px;
  background: transparent;
  border: 0;
  box-shadow: none;
  backdrop-filter: none;
}

.tm-side-card {
  border-radius: 22px;
  padding: 20px;
  border: 1px solid rgba(148, 163, 184, 0.28);
  background: rgba(15, 23, 42, 0.78);
  backdrop-filter: blur(14px);
}

.tm-side-label {
  display: block;
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #94a3b8;
}

.tm-side-value {
  display: block;
  margin-top: 8px;
  font-size: 24px;
  color: #f8fafc;
}

.tm-side-note {
  display: block;
  margin-top: 8px;
  color: #cbd5e1;
  font-size: 14px;
  line-height: 1.5;
}

.tm-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 44px;
  padding: 0 16px;
  border-radius: 999px;
  border: 1px solid transparent;
  text-decoration: none;
  font-weight: 700;
  cursor: pointer;
  transition: 0.2s ease;
}

.tm-btn-primary {
  background: linear-gradient(135deg, #22c55e, #4ade80);
  color: #052e16;
  box-shadow: 0 10px 24px rgba(34, 197, 94, 0.28);
}

.tm-btn-primary:hover {
  transform: translateY(-1px);
  filter: brightness(1.03);
}

.tm-btn-ghost {
  background: rgba(15, 23, 42, 0.82);
  color: #e2e8f0;
  border-color: rgba(148, 163, 184, 0.34);
}

.tm-btn-ghost:hover {
  border-color: rgba(74, 222, 128, 0.72);
  color: #bbf7d0;
}

.tm-info-grid,
.tm-stats,
.tm-wallet,
.tm-history {
  margin-top: 24px;
}

.tm-info-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
}

.tm-info-card {
  border-radius: 22px;
  padding: 22px;
}

.tm-info-card h2,
.tm-section-head h2 {
  margin: 0 0 8px;
  font-size: 24px;
}

.tm-info-card p,
.tm-section-head p {
  margin: 0;
  color: #cbd5e1;
  line-height: 1.65;
}

.tm-list {
  margin: 16px 0 0;
  padding-left: 18px;
  color: #e2e8f0;
  line-height: 1.7;
}

.tm-section-head {
  margin-bottom: 14px;
}

.tm-stats-grid,
.tm-wallet-grid {
  display: grid;
  gap: 16px;
}

.tm-stats-grid {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.tm-wallet-grid {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.tm-stat-card,
.tm-balance-card {
  border-radius: 22px;
  padding: 20px;
}

.tm-stat-label,
.tm-balance-currency {
  display: block;
  font-size: 13px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #94a3b8;
}

.tm-stat-value,
.tm-balance-amount {
  display: block;
  margin-top: 10px;
  font-size: 28px;
  line-height: 1.15;
  color: #f8fafc;
}

.tm-stat-note,
.tm-balance-note {
  display: block;
  margin-top: 10px;
  color: #cbd5e1;
  font-size: 14px;
  line-height: 1.55;
}

.tm-wallet-summary {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
  margin-top: 16px;
}

.tm-wallet-summary__item {
  border-radius: 18px;
  padding: 16px 18px;
  background: rgba(15, 23, 42, 0.62);
  border: 1px solid rgba(148, 163, 184, 0.2);
}

.tm-wallet-summary__label {
  display: block;
  margin-bottom: 8px;
  color: #94a3b8;
  font-size: 13px;
}

.tm-table-wrap {
  border-radius: 22px;
  overflow: hidden;
}

.tm-table {
  width: 100%;
  border-collapse: collapse;
}

.tm-table th,
.tm-table td {
  padding: 14px 16px;
  text-align: left;
  border-bottom: 1px solid rgba(148, 163, 184, 0.12);
}

.tm-table th {
  font-size: 13px;
  color: #cbd5e1;
  background: rgba(15, 23, 42, 0.96);
}

.tm-table td {
  font-size: 14px;
  color: #f8fafc;
}

.tm-empty {
  text-align: center;
  color: #94a3b8;
  padding: 24px 16px;
}

.tm-badge {
  display: inline-flex;
  align-items: center;
  min-height: 28px;
  padding: 0 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
  border: 1px solid rgba(148, 163, 184, 0.2);
}

.tm-badge.is-completed {
  background: rgba(34, 197, 94, 0.16);
  color: #86efac;
}

.tm-badge.is-pending {
  background: rgba(245, 158, 11, 0.16);
  color: #fcd34d;
}

.tm-badge.is-failed {
  background: rgba(239, 68, 68, 0.16);
  color: #fca5a5;
}

.tm-error-box {
  margin-top: 20px;
  border-radius: 18px;
  padding: 14px 16px;
  color: #fecaca;
}

@media (max-width: 1024px) {
  .tm-hero,
  .tm-info-grid,
  .tm-stats-grid,
  .tm-wallet-grid,
  .tm-wallet-summary {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 720px) {
  .tm-main {
    padding: 20px 14px 40px;
  }

  .tm-hero,
  .tm-info-grid,
  .tm-stats-grid,
  .tm-wallet-grid,
  .tm-wallet-summary {
    grid-template-columns: 1fr;
  }

  .tm-hero h1 {
    font-size: 30px;
  }

  .tm-table-wrap {
    overflow-x: auto;
  }

  .tm-table {
    min-width: 720px;
  }
}
</style>
