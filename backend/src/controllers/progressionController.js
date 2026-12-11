const { z } = require('zod');
const progressionService = require('../services/progressionService');

const unlockSchema = z.object({
  playerId: z.string().uuid(),
  itemId: z.string().min(1).max(64),
});

const matchResultSchema = z.object({
  playerId: z.string().uuid(),
  mode: z.string().min(1).max(32).default('arena'),
  mapId: z.string().min(1).max(64),
  skinId: z.string().min(1).max(64),
  score: z.number().int().min(0).max(1000000),
  eliminations: z.number().int().min(0).max(500),
});

async function getProgression(req, res, next) {
  try {
    const data = await progressionService.getPlayerProgression(req.params.playerId);
    if (!data) {
      return res.status(404).json({ ok: false, error: 'Player progression not found' });
    }
    return res.json({ ok: true, data });
  } catch (err) {
    return next(err);
  }
}

async function unlockSkin(req, res, next) {
  try {
    const parsed = unlockSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ ok: false, error: parsed.error.flatten() });
    }
    const result = await progressionService.purchaseSkin(parsed.data.playerId, parsed.data.itemId);
    return res.json(result);
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({ ok: false, error: err.message });
    }
    return next(err);
  }
}

async function unlockMap(req, res, next) {
  try {
    const parsed = unlockSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ ok: false, error: parsed.error.flatten() });
    }
    const result = await progressionService.purchaseMap(parsed.data.playerId, parsed.data.itemId);
    return res.json(result);
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({ ok: false, error: err.message });
    }
    return next(err);
  }
}

async function recordMatch(req, res, next) {
  try {
    const parsed = matchResultSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ ok: false, error: parsed.error.flatten() });
    }
    const result = await progressionService.recordMatchResult(parsed.data);
    return res.json(result);
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({ ok: false, error: err.message });
    }
    return next(err);
  }
}

module.exports = {
  getProgression,
  unlockSkin,
  unlockMap,
  recordMatch,
};
