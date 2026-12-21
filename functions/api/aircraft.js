export async function onRequest(context) {
  const { request } = context;
  const url = new URL(request.url);
  const lat = Number(url.searchParams.get('lat'));
  const lon = Number(url.searchParams.get('lon'));
  const radius = Math.round(Number(url.searchParams.get('radius') || 250));
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180 || !Number.isFinite(radius) || radius < 1 || radius > 250) {
    return Response.json({ error: 'Invalid coordinates or radius. Radius must be between 1 and 250 nautical miles.' }, { status: 400 });
  }
  const bucketLat = (Math.round(lat * 2) / 2).toFixed(1);
  const bucketLon = (Math.round(lon * 2) / 2).toFixed(1);
  const cacheKey = new Request(`https://worldview-cache.local/aircraft?lat=${bucketLat}&lon=${bucketLon}&radius=${radius}`);
  const cache = caches.default;
  const cached = await cache.match(cacheKey);
  if (cached) {
    const headers = new Headers(cached.headers);
    headers.set('X-WORLDVIEW-Cache', 'HIT');
    return new Response(cached.body, { status: cached.status, headers });
  }
  const upstream = `https://api.adsb.lol/v2/point/${bucketLat}/${bucketLon}/${radius}`;
  try {
    const response = await fetch(upstream, { headers: { 'Accept': 'application/json', 'User-Agent': 'WORLDVIEW/0.1 (live aircraft visualization)' } });
    if (!response.ok) {
      return Response.json({ error: `Aircraft provider returned ${response.status}. Please retry shortly.` }, { status: response.status === 429 ? 503 : response.status, headers: { 'Cache-Control': 'no-store' } });
    }
    const data = await response.json();
    const body = JSON.stringify(data);
    const headers = new Headers({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=20', 'Access-Control-Allow-Origin': '*', 'X-WORLDVIEW-Cache': 'MISS' });
    const result = new Response(body, { status: 200, headers });
    context.waitUntil(cache.put(cacheKey, result.clone()));
    return result;
  } catch (error) {
    return Response.json({ error: 'Unable to reach the aircraft data provider.', detail: String(error).slice(0, 160) }, { status: 502, headers: { 'Cache-Control': 'no-store' } });
  }
}