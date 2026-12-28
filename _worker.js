const CANONICAL_HOST = 'commercialscaffoldingmiltonkeynes.co.uk';
const PAGE_ROUTES = new Set([
  '/', '/get-a-quote/', '/project-brief/', '/scaffolding-licence-milton-keynes/',
  '/choosing-a-scaffolding-contractor/', '/about/', '/privacy/', '/cookies/', '/terms/'
]);
const NOINDEX_ROUTES = new Set(['/get-a-quote/', '/privacy/', '/cookies/', '/terms/', '/404.html']);
const CSP = "default-src 'none'; base-uri 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'none'; object-src 'none'; frame-src 'none'; frame-ancestors 'none'; form-action 'none'; upgrade-insecure-requests";

function finish(response, { preview = false, noindex = false, html = false } = {}) {
  const headers = new Headers(response.headers);
  headers.set('Content-Security-Policy', CSP);
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('X-Frame-Options', 'DENY');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), clipboard-write=(self)');
  headers.set('Strict-Transport-Security', 'max-age=31536000');
  if (preview || noindex || response.status === 404) headers.set('X-Robots-Tag', 'noindex, follow');
  if (html) headers.set('Cache-Control', 'no-cache');
  return new Response(response.body, { status:response.status, statusText:response.statusText, headers });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const preview = url.hostname !== CANONICAL_HOST && url.hostname !== 'www.' + CANONICAL_HOST;

    if (url.hostname === 'www.' + CANONICAL_HOST) {
      url.hostname = CANONICAL_HOST;
      url.protocol = 'https:';
      return finish(Response.redirect(url.toString(), 308));
    }

    // There is deliberately no enquiry recipient or body processing in this release.
    if (url.pathname === '/api/enquiry' || url.pathname === '/api/enquiry/') {
      return finish(new Response(JSON.stringify({
        error:'Quote requests are not open yet. No enquiry has been accepted or forwarded.'
      }), {
        status:503,
        headers:{ 'Content-Type':'application/json; charset=utf-8', 'Cache-Control':'no-store' }
      }), { preview, noindex:true });
    }

    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return finish(new Response('Method not allowed.', {
        status:405, headers:{ 'Allow':'GET, HEAD', 'Content-Type':'text/plain; charset=utf-8', 'Cache-Control':'no-store' }
      }), { preview, noindex:true });
    }

    if (preview && url.pathname === '/robots.txt') {
      // Crawlers must be able to read the noindex response header.
      return finish(new Response(request.method === 'HEAD' ? null : 'User-agent: *\nAllow: /\n', {
        headers:{ 'Content-Type':'text/plain; charset=utf-8', 'Cache-Control':'no-store' }
      }), { preview:true });
    }

    if (url.pathname.endsWith('/index.html')) {
      const cleanPath = url.pathname.slice(0, -10);
      if (PAGE_ROUTES.has(cleanPath)) {
        url.pathname = cleanPath;
        return finish(Response.redirect(url.toString(), 308), { preview });
      }
    }
    if (url.pathname !== '/' && !url.pathname.endsWith('/') && PAGE_ROUTES.has(url.pathname + '/')) {
      url.pathname += '/';
      return finish(Response.redirect(url.toString(), 308), { preview });
    }

    const asset = url.pathname.startsWith('/assets/');
    const file = url.pathname === '/robots.txt' || url.pathname === '/sitemap.xml';
    if (!PAGE_ROUTES.has(url.pathname) && !asset && !file) {
      const notFoundURL = new URL('/404.html', url);
      const notFound = await env.ASSETS.fetch(new Request(notFoundURL, { method:request.method, headers:request.headers }));
      return finish(new Response(request.method === 'HEAD' ? null : notFound.body, {
        status:404,
        headers:notFound.headers
      }), { preview, noindex:true, html:true });
    }

    const response = await env.ASSETS.fetch(request);
    return finish(response, {
      preview,
      noindex:NOINDEX_ROUTES.has(url.pathname),
      html:PAGE_ROUTES.has(url.pathname) || (response.headers.get('Content-Type') || '').includes('text/html')
    });
  }
};
