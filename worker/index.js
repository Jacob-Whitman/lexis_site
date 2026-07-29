/**
 * Meow Counter — Cloudflare Worker
 * KV keys: meow_total, meow_today, meow_today_date, meow_meows
 */

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

function todayStr() {
  return new Date().toISOString().slice(0, 10); // YYYY-MM-DD UTC
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', ...CORS },
  });
}

async function getCounts(KV) {
  const [total, today, todayDate, meows] = await Promise.all([
    KV.get('meow_total'),
    KV.get('meow_today'),
    KV.get('meow_today_date'),
    KV.get('meow_meows'),
  ]);

  const t = parseInt(total  || '0', 10);
  const m = parseInt(meows  || '0', 10);
  const d = todayDate === todayStr() ? parseInt(today || '0', 10) : 0;

  // Reset today counter if it's a new day
  if (todayDate !== todayStr()) {
    await Promise.all([
      KV.put('meow_today', '0'),
      KV.put('meow_today_date', todayStr()),
    ]);
  }

  return { total: t, today: d, meows: m };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: CORS });
    }

    const KV = env.MEOW_KV;

    // GET / — return current counts
    if (request.method === 'GET') {
      const counts = await getCounts(KV);
      return json(counts);
    }

    // POST /meow — increment meow button count
    if (request.method === 'POST' && url.pathname === '/meow') {
      const counts = await getCounts(KV);
      counts.meows += 1;
      await KV.put('meow_meows', String(counts.meows));
      return json(counts);
    }

    // POST /adjust — adjust total + today by delta (±1)
    if (request.method === 'POST' && url.pathname === '/adjust') {
      const body = await request.json().catch(() => ({}));
      const delta = body.delta === -1 ? -1 : 1;
      const counts = await getCounts(KV);
      counts.total += delta;
      counts.today += delta;
      await Promise.all([
        KV.put('meow_total', String(counts.total)),
        KV.put('meow_today', String(counts.today)),
      ]);
      return json(counts);
    }

    return json({ error: 'not found' }, 404);
  },
};
