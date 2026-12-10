import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const SIGNING_SECRET =
  process.env.TICKET_SIGNING_SECRET || crypto.randomBytes(32).toString('hex');

const HMRL_SLABS = [
  { maxKm: 2, fareInr: 11 },
  { maxKm: 4, fareInr: 17 },
  { maxKm: 6, fareInr: 28 },
  { maxKm: 9, fareInr: 37 },
  { maxKm: 12, fareInr: 47 },
  { maxKm: 15, fareInr: 51 },
  { maxKm: 18, fareInr: 56 },
  { maxKm: 21, fareInr: 61 },
  { maxKm: 24, fareInr: 65 },
  { maxKm: Infinity, fareInr: 69 },
];

const DAY_PASS_FARE_INR = 120;

function computeAuthoritativeUnitFare(
  distanceKm: number,
  ticketType: 'single' | 'return' | 'daypass'
): number {
  if (ticketType === 'daypass') {
    return DAY_PASS_FARE_INR;
  }
  const slab = HMRL_SLABS.find((s) => distanceKm <= s.maxKm) ?? HMRL_SLABS[HMRL_SLABS.length - 1];
  return ticketType === 'return' ? slab.fareInr * 2 : slab.fareInr;
}

function signPayload(payloadStr: string): string {
  return crypto
    .createHmac('sha256', SIGNING_SECRET)
    .update(payloadStr)
    .digest('hex')
    .slice(0, 24);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'hyderabad-metro-api' });
  });

  app.post('/api/tickets/sign', (req, res) => {
    const body = req.body as Record<string, unknown>;
    const fromStation = typeof body.fromStation === 'string' ? body.fromStation.trim().slice(0, 80) : '';
    const toStation = typeof body.toStation === 'string' ? body.toStation.trim().slice(0, 80) : '';
    const passengers = Number(body.passengers);
    const distanceKm = Number(body.distanceKm);
    const durationMin = Number(body.durationMin);
    const ticketTypeRaw = body.ticketType;
    const ticketType: 'single' | 'return' | 'daypass' =
      ticketTypeRaw === 'return' || ticketTypeRaw === 'daypass' ? ticketTypeRaw : 'single';

    if (
      !fromStation ||
      !toStation ||
      fromStation === toStation ||
      !Number.isFinite(passengers) ||
      passengers < 1 ||
      passengers > 6 ||
      !Number.isFinite(distanceKm) ||
      distanceKm <= 0 ||
      distanceKm > 100
    ) {
      return res.status(400).json({ error: 'Invalid ticket request parameters' });
    }

    const unitFare = computeAuthoritativeUnitFare(distanceKm, ticketType);
    const totalFare = unitFare * Math.round(passengers);
    const ticketCode = `HM-${crypto.randomInt(100000, 999999)}`;
    const issuedAtMs = Date.now();
    const validityMs = ticketType === 'single' ? 90 * 60 * 1000 : 18 * 60 * 60 * 1000;
    const expiresAtMs = issuedAtMs + validityMs;

    const payloadObj = {
      id: ticketCode,
      from: fromStation,
      to: toStation,
      pax: Math.round(passengers),
      type: ticketType,
      fare: totalFare,
      iat: issuedAtMs,
      exp: expiresAtMs,
    };
    const payloadStr = JSON.stringify(payloadObj);
    const sig = signPayload(payloadStr);

    return res.json({
      ticketCode,
      unitFare,
      totalFare,
      ticketType,
      distanceKm: Number(distanceKm.toFixed(1)),
      durationMin: Math.max(1, Math.round(Number.isFinite(durationMin) ? durationMin : 15)),
      issuedAt: new Date(issuedAtMs).toISOString(),
      expiresAt: new Date(expiresAtMs).toISOString(),
      signature: sig,
      qrData: JSON.stringify({ ...payloadObj, sig }),
    });
  });

  app.post('/api/tickets/verify', (req, res) => {
    const body = req.body as Record<string, unknown>;
    if (typeof body.qrData !== 'string') {
      return res.status(400).json({ valid: false, reason: 'Missing qrData' });
    }
    try {
      const parsed = JSON.parse(body.qrData) as Record<string, unknown>;
      const sig = typeof parsed.sig === 'string' ? parsed.sig : '';
      const { sig: _removed, ...rest } = parsed;
      const expected = signPayload(JSON.stringify(rest));
      const a = Buffer.from(sig);
      const b = Buffer.from(expected);
      const sigMatches = a.length === b.length && crypto.timingSafeEqual(a, b);
      const notExpired = typeof parsed.exp === 'number' && parsed.exp > Date.now();
      return res.json({
        valid: sigMatches && notExpired,
        expired: !notExpired,
        ticketCode: parsed.id,
      });
    } catch {
      return res.status(400).json({ valid: false, reason: 'Malformed QR payload' });
    }
  });

  app.post('/api/payments/recharge', (req, res) => {
    const body = req.body as Record<string, unknown>;
    const amount = Number(body.amount);
    const method = body.method;
    if (
      !Number.isFinite(amount) ||
      amount < 50 ||
      amount > 5000 ||
      (method !== 'upi' && method !== 'card' && method !== 'netbanking')
    ) {
      return res.status(400).json({ error: 'Invalid recharge amount or payment method' });
    }

    const receiptId = `RCPT-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    return res.json({
      receiptId,
      amount: Math.round(amount),
      method,
      status: 'verified',
      timestamp: new Date().toISOString(),
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use('/api', (_req, res) => {
      res.status(404).json({ error: 'API endpoint not found' });
    });
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Hyderabad Metro server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
