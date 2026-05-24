<!-- ~/Desktop/trezzo_marketplace/frontend/src/views/free/FreeAffiliateView.vue -->
<template>
  <div class="tm-page">
    <div class="tm-bg-orbit"></div>
    <div class="tm-bg-grid"></div>

    <main class="tm-main">
      <header class="tm-head">
        <div class="tm-head-left">
          <p class="tm-pill">FREE účet • Affiliate</p>
          <h1>
            🤝 Affiliate centrum (FREE)
            <span>Odměny + referenční link — ve FREE je to “light” režim.</span>
          </h1>
          <p class="tm-sub">
            Sdílej svůj referenční link. Ve FREE uvidíš základní přehled a můžeš
            sbírat leady. Plné výplaty, pokročilé statistiky a banner kit
            odemkneš v PLUS/BIZ.
          </p>

          <div class="tm-actions">
            <button
              class="tm-btn tm-btn-secondary"
              type="button"
              @click="goDashboard"
            >
              ← Zpět na dashboard
            </button>
            <button
              class="tm-btn tm-btn-primary"
              type="button"
              @click="goToPlus"
            >
              🚀 Upgrade na PLUS
            </button>
          </div>
        </div>

        <aside class="tm-card tm-summary">
          <h2>Základní stav</h2>
          <ul class="tm-list">
            <li>
              <span>Účet</span><strong>{{ auth.accountType }}</strong>
            </li>
            <li>
              <span>Přihlášení</span
              ><strong>{{ auth.loggedIn ? "ANO" : "NE" }}</strong>
            </li>
            <li>
              <span>Affiliate ID</span><strong>{{ affiliateId }}</strong>
            </li>
            <li><span>Režim</span><strong>FREE light</strong></li>
          </ul>
        </aside>
      </header>

      <section class="tm-grid">
        <!-- Referral link -->
        <section class="tm-card">
          <h2>Tvůj referenční link</h2>
          <p class="tm-muted">
            Používá parametr <code>?ref=</code> (marketing only). UTM si lidi
            můžou doplnit sami.
          </p>

          <div class="tm-copy-row">
            <input class="tm-input" type="text" :value="refLink" readonly />
            <button
              class="tm-btn tm-btn-secondary"
              type="button"
              @click="copy(refLink)"
            >
              📋 Kopírovat
            </button>
          </div>

          <div class="tm-kits">
            <div class="tm-kit">
              <h3>Rychlé sdílení</h3>
              <p class="tm-muted">Zkopíruj a pošli do DM / bio / stories.</p>
              <button
                class="tm-btn tm-btn-ghost"
                type="button"
                @click="copy(refText)"
              >
                Zkopírovat text
              </button>
            </div>

            <div class="tm-kit tm-locked">
              <div class="tm-locked-top">
                <span class="tm-locked-badge">PLUS / BIZ</span>
                <span class="tm-locked-pill">🔒 Uzamčeno</span>
              </div>
              <h3>Banner kit + tracking dashboard</h3>
              <p class="tm-muted">
                Bannery, krátké linky, A/B linky, payouty, exporty.
              </p>
              <button
                class="tm-btn tm-btn-primary tm-btn-sm"
                type="button"
                @click="goToPlus"
              >
                Odemknout
              </button>
            </div>
          </div>
        </section>

        <!-- Stats -->
        <section class="tm-card">
          <h2>Základní statistiky (FREE)</h2>
          <p class="tm-muted">
            Dokud nebude backend, jsou to placeholdery. Až bude API, jen
            vyměníme zdroj dat.
          </p>

          <div class="tm-stats">
            <div class="tm-stat">
              <div class="tm-stat-k">Kliky</div>
              <div class="tm-stat-v">{{ stats.clicks }}</div>
            </div>
            <div class="tm-stat">
              <div class="tm-stat-k">Registrace</div>
              <div class="tm-stat-v">{{ stats.signups }}</div>
            </div>
            <div class="tm-stat">
              <div class="tm-stat-k">Aktivace členství</div>
              <div class="tm-stat-v">{{ stats.paid }}</div>
            </div>
          </div>

          <div class="tm-row">
            <button
              class="tm-btn tm-btn-secondary"
              type="button"
              @click="simulateStats"
            >
              🔁 Simulovat data
            </button>
            <span class="tm-muted">(jen pro test UI)</span>
          </div>

          <div class="tm-note">
            <strong>Disclosure:</strong> Při sdílení affiliate odkazu
            doporučujeme uvést, že jde o referral (transparentnost =
            důvěryhodnost).
          </div>
        </section>
      </section>
    </main>
  </div>
</template>

<script setup>
import { computed, reactive } from "vue";
import { useRouter } from "vue-router";

const router = useRouter();

function getRuntimeApp() {
  if (typeof window === "undefined") return null;
  return window.__TREZZO_APP__ || null;
}
function getRuntimeUser() {
  return getRuntimeApp()?.currentUser || null;
}

const auth = computed(() => {
  const u = getRuntimeUser();
  const loggedIn = !!(u && u.isAuthenticated && u.id);
  const accountType = loggedIn
    ? String(u.accountType || "FREE").toUpperCase()
    : "GUEST";
  return { loggedIn, accountType, user: u || null };
});

const affiliateId = computed(() => {
  // fallback: pokud user není, dáme "guest"
  const u = auth.value.user;
  return u?.id ? String(u.id) : "guest";
});

const baseUrl = computed(() => {
  if (typeof window === "undefined") return "https://trezzo.cz";
  return window.location.origin;
});

const refLink = computed(
  () => `${baseUrl.value}/?ref=${encodeURIComponent(affiliateId.value)}`,
);
const refText = computed(
  () =>
    `Mrkni na Trezzo.cz – moderní marketplace 👇\n${refLink.value}\n\n(referral link)`,
);

const stats = reactive({ clicks: 0, signups: 0, paid: 0 });

function simulateStats() {
  stats.clicks = Math.floor(Math.random() * 200);
  stats.signups = Math.floor(stats.clicks * (0.05 + Math.random() * 0.12));
  stats.paid = Math.floor(stats.signups * (0.05 + Math.random() * 0.2));
}

async function copy(text) {
  try {
    await navigator.clipboard.writeText(String(text));
    alert("Zkopírováno ✅");
  } catch {
    // fallback pro prohlížeče bez clipboard API
    const ta = document.createElement("textarea");
    ta.value = String(text);
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
    alert("Zkopírováno ✅");
  }
}

function goDashboard() {
  router.push({ path: "/ucet" }).catch(() => {});
}
function goToPlus() {
  router
    .push({ path: "/clenstvi/checkout/PLUS", query: { noRedirect: "1" } })
    .catch(() => {});
}
</script>

<style scoped>
.tm-page {
  min-height: 100vh;
  background: radial-gradient(
    circle at top,
    #020617 0,
    #020617 48%,
    #020617 100%
  );
  color: #e5e7eb;
  font-family:
    system-ui,
    -apple-system,
    BlinkMacSystemFont,
    "Inter",
    sans-serif;
  position: relative;
  overflow: hidden;
}
.tm-bg-orbit {
  position: fixed;
  inset: -40%;
  background:
    radial-gradient(
      circle at 10% 10%,
      rgba(96, 165, 250, 0.14),
      transparent 55%
    ),
    radial-gradient(
      circle at 80% 0%,
      rgba(244, 114, 182, 0.14),
      transparent 55%
    ),
    radial-gradient(circle at 10% 90%, rgba(34, 197, 94, 0.14), transparent 55%);
  opacity: 0.85;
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
  padding: 1.5rem 1.5rem 3.5rem;
}
.tm-head {
  display: grid;
  grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr);
  gap: 1.2rem;
  margin-bottom: 1.3rem;
}
.tm-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.78rem;
  padding: 0.25rem 0.7rem;
  border-radius: 999px;
  border: 1px solid rgba(74, 222, 128, 0.7);
  background: rgba(15, 23, 42, 0.9);
}
.tm-head-left h1 {
  font-size: clamp(2rem, 3vw, 2.5rem);
  line-height: 1.1;
  margin: 0.7rem 0 0.6rem;
}
.tm-head-left h1 span {
  display: block;
  font-size: 0.95rem;
  color: #cbd5f5;
  margin-top: 0.35rem;
}
.tm-sub {
  color: #cbd5f5;
  font-size: 0.95rem;
  max-width: 42rem;
}
.tm-actions {
  display: flex;
  gap: 0.6rem;
  flex-wrap: wrap;
  margin-top: 0.9rem;
}
.tm-card {
  border-radius: 1.1rem;
  background: rgba(15, 23, 42, 0.98);
  border: 1px solid rgba(148, 163, 184, 0.55);
  box-shadow: 0 18px 40px rgba(15, 23, 42, 0.75);
  padding: 1rem 1.05rem 1.15rem;
}
.tm-summary h2 {
  margin: 0 0 0.6rem;
  font-size: 1.05rem;
}
.tm-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 0.45rem;
  font-size: 0.88rem;
}
.tm-list li {
  display: flex;
  justify-content: space-between;
  gap: 0.7rem;
  border-bottom: 1px dashed rgba(148, 163, 184, 0.22);
  padding-bottom: 0.4rem;
}
.tm-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr);
  gap: 1rem;
}
.tm-muted {
  color: #9ca3af;
  font-size: 0.88rem;
}
.tm-btn {
  border-radius: 999px;
  padding: 0.45rem 1rem;
  border: 1px solid transparent;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  transition: 0.2s ease;
}
.tm-btn-primary {
  background: linear-gradient(135deg, #0a74da, #22c55e);
  color: #022c22;
  box-shadow: 0 0 18px rgba(10, 116, 218, 0.5);
}
.tm-btn-secondary {
  background: rgba(15, 23, 42, 0.9);
  border-color: rgba(148, 163, 184, 0.55);
  color: #e5e7eb;
}
.tm-btn-ghost {
  background: transparent;
  border-color: rgba(148, 163, 184, 0.45);
  color: #e5e7eb;
}
.tm-btn-sm {
  padding: 0.35rem 0.85rem;
  font-size: 0.8rem;
}
.tm-copy-row {
  display: flex;
  gap: 0.6rem;
  align-items: center;
  margin-top: 0.7rem;
  flex-wrap: wrap;
}
.tm-input {
  flex: 1;
  min-width: 240px;
  border-radius: 0.85rem;
  border: 1px solid rgba(148, 163, 184, 0.65);
  background: rgba(15, 23, 42, 0.95);
  padding: 0.55rem 0.75rem;
  font-size: 0.86rem;
  color: #e5e7eb;
  outline: none;
}
.tm-kits {
  margin-top: 1rem;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.8rem;
}
.tm-kit {
  border-radius: 1rem;
  border: 1px solid rgba(148, 163, 184, 0.4);
  background: rgba(2, 6, 23, 0.25);
  padding: 0.85rem 0.9rem;
}
.tm-kit h3 {
  margin: 0 0 0.25rem;
  font-size: 0.95rem;
}
.tm-locked {
  border-style: dashed;
  opacity: 0.95;
}
.tm-locked-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.3rem;
}
.tm-locked-badge {
  font-size: 0.72rem;
  padding: 0.15rem 0.5rem;
  border-radius: 999px;
  border: 1px solid rgba(248, 250, 252, 0.45);
}
.tm-locked-pill {
  font-size: 0.72rem;
}
.tm-stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.7rem;
  margin-top: 0.9rem;
}
.tm-stat {
  border-radius: 1rem;
  border: 1px solid rgba(148, 163, 184, 0.35);
  background: rgba(2, 6, 23, 0.25);
  padding: 0.75rem 0.85rem;
}
.tm-stat-k {
  font-size: 0.8rem;
  color: #9ca3af;
}
.tm-stat-v {
  font-size: 1.35rem;
  font-weight: 800;
  margin-top: 0.15rem;
}
.tm-row {
  display: flex;
  gap: 0.6rem;
  align-items: center;
  margin-top: 0.9rem;
  flex-wrap: wrap;
}
.tm-note {
  margin-top: 0.9rem;
  border-radius: 1rem;
  border: 1px dashed rgba(148, 163, 184, 0.45);
  padding: 0.75rem 0.85rem;
  color: #cbd5f5;
  font-size: 0.86rem;
}
@media (max-width: 960px) {
  .tm-head {
    grid-template-columns: 1fr;
  }
  .tm-grid {
    grid-template-columns: 1fr;
  }
  .tm-kits {
    grid-template-columns: 1fr;
  }
  .tm-stats {
    grid-template-columns: 1fr;
  }
}
</style>
