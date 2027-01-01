const origins = new Map([
  ['http://localhost:5173', 'localhost'],
  ['https://seshassv11-spec.github.io', 'seshassv11-spec.github.io'],
]);

Deno.serve(async (req) => {
  const origin = req.headers.get('origin') ?? '';
  const hostname = origins.get(origin);
  if (!hostname) return new Response(null, { status: 403 });
  const cors = {
    'Access-Control-Allow-Origin': origin,
    'Vary': 'Origin',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
  };
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: cors });
  }
  if (req.method !== 'POST') {
    return Response.json({ success: false }, { status: 405, headers: cors });
  }
  try {
    const { token } = await req.json();
    const secret = Deno.env.get('TURNSTILE_SECRET_KEY');

    if (!secret || typeof token !== 'string' || !token) {
      return Response.json({ success: false }, { status: 400, headers: cors });
    }

    const result = await fetch(
      'https://challenges.cloudflare.com/turnstile/v0/siteverify',
      {
        method: 'POST',
        body: new URLSearchParams({ secret, response: token }),
      }
    );

    const data = await result.json();
    const success = data.success === true &&
      data.hostname === hostname &&
      data.action === 'login';

    return Response.json({ success }, { headers: cors });
  } catch {
    return Response.json({ success: false }, { status: 500, headers: cors });
  }
});