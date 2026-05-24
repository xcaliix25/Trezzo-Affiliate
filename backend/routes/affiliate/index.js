import express from "express";

/**
 * Affiliate hub router (safe minimal)
 * - Fixuje situaci, kdy byl soubor přepsán VSCode metadata JSONem.
 * - Nezavádí žádný bypass auth; jen poskytne router pro mount.
 * - Skutečné affiliate endpointy běží v ../affiliateRoutes.js (podle server.js mountů).
 */
const router = express.Router();

router.get("/_health", (_req, res) => {
  return res.status(200).json({
    ok: true,
    scope: "affiliate",
    router: "routes/affiliate/index.js",
    ts: new Date().toISOString(),
  });
});

export default router;
