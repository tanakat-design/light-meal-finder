// ホットペッパーAPIの中継用 Cloudflare Worker
// キーは Worker の環境変数 HOTPEPPER_API_KEY に保存する（画面やコードには出さない）。
// 許可するフロントエンドのオリジンは ALLOWED_ORIGINS で指定する。

const ALLOWED_ORIGINS = [
  'https://tanakat-design.github.io',
  'http://localhost:8000',
];

const HP_URL = 'https://webservice.recruit.co.jp/hotpepper/gourmet/v1/';

function corsHeaders(origin) {
  const allowed = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
  return {
    'Access-Control-Allow-Origin': allowed,
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin',
  };
}

function json(body, status, origin) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...corsHeaders(origin) },
  });
}

// 受け付けるパラメータだけを通す（想定外のパラメータはHotpepperに渡さない）
const PASS_PARAMS = ['keyword', 'lat', 'lng', 'range', 'budget', 'lunch', 'take_out', 'count', 'genre'];

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const url = new URL(request.url);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }
    if (request.method !== 'GET') {
      return json({ error: 'GETのみ対応しています' }, 405, origin);
    }
    if (url.pathname === '/health') {
      return json({ ok: true }, 200, origin);
    }
    if (url.pathname !== '/search') {
      return json({ error: 'Not Found' }, 404, origin);
    }
    if (!env.HOTPEPPER_API_KEY) {
      return json({ error: 'サーバーにAPIキーが設定されていません' }, 500, origin);
    }

    const params = new URLSearchParams({ key: env.HOTPEPPER_API_KEY, format: 'json', order: '4' });
    for (const name of PASS_PARAMS) {
      const v = url.searchParams.get(name);
      if (v) params.set(name, v);
    }
    // 件数は上限を設ける
    const count = Math.min(Number(params.get('count') || 50), 100);
    params.set('count', String(count));

    const res = await fetch(`${HP_URL}?${params}`, {
      cf: { cacheTtl: 300, cacheEverything: true },
    });
    const text = await res.text();
    return new Response(text, {
      status: res.status,
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=300', ...corsHeaders(origin) },
    });
  },
};
