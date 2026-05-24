import { createRequire as __createRequire } from "module";
const require = __createRequire(import.meta.url);

// backend/controllers/affiliateController.js
// -------------------------------------------
// Affiliate program pro TrezzoMarket
// - Každý uživatel může mít svůj affiliate kód
// - Sledování prokliků (click) a registrací (registration)
// - Přehled pro uživatele

const path = require('path');
const fs = require('fs').promises;


// SSoT: resolve DATA_DIR via utils/paths.js (keep this controller CJS)
let DATA_DIR = path.join(__dirname, '..', 'data');
(async () => {
  try {
    const mod = await import('../utils/paths.js');
    if (typeof mod.getDataDir === 'function') {
      const resolved = mod.getDataDir();
      if (resolved) DATA_DIR = resolved;
    }
  } catch (_) {
    // keep default
  }
})();

const AFFILIATES_FILE = path.join(DATA_DIR, 'affiliates.json');
const AFFILIATE_EVENTS_FILE = path.join(DATA_DIR, 'affiliate_events.json');

function normalizeEmail(email) {
  return (email || '').trim().toLowerCase();
}

async function ensureAffiliateFiles() {
  await fs.mkdir(DATA_DIR, { recursive: true });

  const filesToInit = [AFFILIATES_FILE, AFFILIATE_EVENTS_FILE];

  for (const file of filesToInit) {
    try {
      await fs.access(file);
    } catch (err) {
      if (err.code === 'ENOENT') {
        await fs.writeFile(file, JSON.stringify([], null, 2), 'utf-8');
        console.log(`📄 Affiliate modul vytvořil soubor: ${file}`);
      } else {
        throw err;
      }
    }
  }
}

async function readJsonSafe(filePath, defaultValue = []) {
  try {
    const content = await fs.readFile(filePath, 'utf-8');
    if (!content.trim()) return defaultValue;
    return JSON.parse(content);
  } catch (err) {
    if (err.code === 'ENOENT') return defaultValue;
    console.error(`❌ Chyba čtení souboru ${filePath}:`, err);
    throw err;
  }
}

async function writeJsonSafe(filePath, data) {
  const json = JSON.stringify(data, null, 2);
  await fs.writeFile(filePath, json, 'utf-8');
}

function generateAffiliateCode(email) {
  const base = normalizeEmail(email).replace(/[^a-z0-9]/g, '').slice(0, 6);
  const rand = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `TM-${base.toUpperCase()}-${rand}`;
}

/**
 * GET /api/affiliate/me
 * - vrátí affiliate kód + souhrn pro daného uživatele
 * - pokud kód ještě nemá, vytvoří nový
 */
async function getMyAffiliateSummary(req, res, next) {
  try {
    const currentEmail = normalizeEmail(req.user.email);

    await ensureAffiliateFiles();
    const affiliates = await readJsonSafe(AFFILIATES_FILE, []);
    const events = await readJsonSafe(AFFILIATE_EVENTS_FILE, []);

    let record = affiliates.find(
      (a) => normalizeEmail(a.ownerEmail) === currentEmail
    );

    if (!record) {
      const nowIso = new Date().toISOString();
      record = {
        ownerEmail: currentEmail,
        code: generateAffiliateCode(currentEmail),
        createdAt: nowIso,
        active: true,
        totalClicks: 0,
        totalRegistrations: 0,
        totalEstimatedCommissionCZK: 0,
        lastClickAt: null,
        lastRegistrationAt: null
      };
      affiliates.push(record);
      await writeJsonSafe(AFFILIATES_FILE, affiliates);
    }

    // sečti statistiky z event logu pro jistotu (kdyby někdy došlo k nesouladu)
    const myEvents = events.filter(
      (ev) => ev.affiliateCode === record.code && ev.targetEmail === currentEmail
    );

    const clicks = myEvents.filter((ev) => ev.type === 'CLICK').length;
    const regs = myEvents.filter((ev) => ev.type === 'REGISTRATION').length;

    // základní odhad provize – placeholder (např. 50 Kč za registraci do budoucna)
    const estimatedPerRegistrationCZK = 50;
    const estimatedCommission = regs * estimatedPerRegistrationCZK;

    return res.json({
      code: record.code,
      active: record.active,
      createdAt: record.createdAt,
      stats: {
        totalClicks: record.totalClicks ?? clicks,
        totalRegistrations: record.totalRegistrations ?? regs,
        totalEstimatedCommissionCZK:
          record.totalEstimatedCommissionCZK ?? estimatedCommission,
        lastClickAt: record.lastClickAt || null,
        lastRegistrationAt: record.lastRegistrationAt || null
      }
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/affiliate/rotate
 * - vygeneruje nový affiliate kód (např. když starý unikne)
 */
async function rotateAffiliateCode(req, res, next) {
  try {
    const currentEmail = normalizeEmail(req.user.email);

    await ensureAffiliateFiles();
    const affiliates = await readJsonSafe(AFFILIATES_FILE, []);

    let record = affiliates.find(
      (a) => normalizeEmail(a.ownerEmail) === currentEmail
    );

    if (!record) {
      return res
        .status(404)
        .json({ message: 'Affiliate profil zatím neexistuje.' });
    }

    record.code = generateAffiliateCode(currentEmail);
    record.lastRotatedAt = new Date().toISOString();

    await writeJsonSafe(
      AFFILIATES_FILE,
      affiliates.map((a) =>
        normalizeEmail(a.ownerEmail) === currentEmail ? record : a
      )
    );

    return res.json({
      message: 'Affiliate kód byl otočen.',
      code: record.code
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/affiliate/track-click
 * - veřejný endpoint (bez auth)
 * - volá se z frontendu při návštěvě s parametrem ?ref=KOD
 * Body: { code, source?, userAgent? }
 */
async function trackAffiliateClick(req, res, next) {
  try {
    const { code, source } = req.body || {};
    const userAgent = req.headers['user-agent'] || 'unknown';

    if (!code || typeof code !== 'string') {
      return res.status(400).json({ message: 'Chybí affiliate kód.' });
    }

    await ensureAffiliateFiles();
    const affiliates = await readJsonSafe(AFFILIATES_FILE, []);
    const events = await readJsonSafe(AFFILIATE_EVENTS_FILE, []);

    const record = affiliates.find((a) => a.code === code);
    if (!record || record.active === false) {
      // Pokud kód neexistuje, neděláme nic (aby šlo bezpečně posílat cokoliv)
      return res.status(204).end();
    }

    const nowIso = new Date().toISOString();

    const newEvent = {
      id: `aff_evt_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
      affiliateCode: code,
      type: 'CLICK',
      targetEmail: record.ownerEmail,
      source: source || 'unknown',
      userAgent,
      createdAt: nowIso
    };

    events.push(newEvent);

    record.totalClicks = (record.totalClicks || 0) + 1;
    record.lastClickAt = nowIso;

    await Promise.all([
      writeJsonSafe(AFFILIATE_EVENTS_FILE, events),
      writeJsonSafe(
        AFFILIATES_FILE,
        affiliates.map((a) => (a.code === code ? record : a))
      )
    ]);

    return res.status(201).json({ message: 'Klik byl zaznamenán.' });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/affiliate/track-registration
 * - může se volat po úspěšné registraci, pokud měl uživatel ref kód
 * Body: { code, registeredEmail }
 */
async function trackAffiliateRegistration(req, res, next) {
  try {
    const { code, registeredEmail } = req.body || {};
    const normalizedRegistered = normalizeEmail(registeredEmail);

    if (!code || !normalizedRegistered) {
      return res.status(400).json({
        message: 'Chybí affiliate kód nebo e-mail registrovaného uživatele.'
      });
    }

    await ensureAffiliateFiles();
    const affiliates = await readJsonSafe(AFFILIATES_FILE, []);
    const events = await readJsonSafe(AFFILIATE_EVENTS_FILE, []);

    const record = affiliates.find((a) => a.code === code);
    if (!record || record.active === false) {
      return res.status(204).end();
    }

    const nowIso = new Date().toISOString();

    const newEvent = {
      id: `aff_evt_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
      affiliateCode: code,
      type: 'REGISTRATION',
      targetEmail: record.ownerEmail,
      registeredEmail: normalizedRegistered,
      createdAt: nowIso
    };

    events.push(newEvent);

    record.totalRegistrations = (record.totalRegistrations || 0) + 1;
    const estimatedPerRegistrationCZK = 50; // placeholder
    record.totalEstimatedCommissionCZK =
      (record.totalEstimatedCommissionCZK || 0) + estimatedPerRegistrationCZK;
    record.lastRegistrationAt = nowIso;

    await Promise.all([
      writeJsonSafe(AFFILIATE_EVENTS_FILE, events),
      writeJsonSafe(
        AFFILIATES_FILE,
        affiliates.map((a) => (a.code === code ? record : a))
      )
    ]);

    return res
      .status(201)
      .json({ message: 'Registrace byla přiřazena affiliate kódu.' });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/affiliate/my-events?limit=100
 * - přehled eventů pro daného uživatele (jen jeho)
 */
async function getMyAffiliateEvents(req, res, next) {
  try {
    const currentEmail = normalizeEmail(req.user.email);
    let limit = parseInt(req.query.limit, 10);
    if (Number.isNaN(limit) || limit <= 0) limit = 100;
    if (limit > 300) limit = 300;

    await ensureAffiliateFiles();
    const events = await readJsonSafe(AFFILIATE_EVENTS_FILE, []);

    const myEvents = events
      .filter((ev) => normalizeEmail(ev.targetEmail) === currentEmail)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, limit);

    return res.json(myEvents);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getMyAffiliateSummary,
  rotateAffiliateCode,
  trackAffiliateClick,
  trackAffiliateRegistration,
  getMyAffiliateEvents
};
