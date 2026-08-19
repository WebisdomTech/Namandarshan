// Local harness server.
//
// Serves the production build from dist/ and, for routes in the SSR registry,
// returns the server-rendered HTML instead of the SPA shell — the same swap the
// Vercel edge middleware performs. Adding ?__csr=1 forces the plain SPA shell so
// the harness can diff server markup against a pure client render.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createServer as createViteServer } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

export async function startSsrServer(port = 4178) {
  // Load the TypeScript SSR modules through Vite's SSR pipeline.
  const vite = await createViteServer({
    root: ROOT,
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'error',
  });

  const registry = await vite.ssrLoadModule('/ssr/registry.ts');
  const shell = await vite.ssrLoadModule('/ssr/shell.ts');
  // The edge rewrites the request path before matching. Load the same module it
  // uses, so a path the middleware would mangle is mangled here too — otherwise
  // the harness passes on URLs that fail in production.
  const routePath = await vite.ssrLoadModule('/ssr/path.ts');

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, `http://localhost:${port}`);
    // middleware.ts matches and canonicalises `url.pathname` as-is, so the
    // harness must not decode it either: a percent-encoded slug has to reach the
    // renderer in exactly the form production hands it, or canonical URLs and
    // login-redirect links silently diverge from the client render.
    const pathname = url.pathname;
    // Header rather than a query param, so the request URL the renderers see is
    // identical to production (a param would leak into canonical/login redirects).
    const forceCsr = req.headers['x-force-csr'] === '1';

    // Static asset passthrough.
    const filePath = path.join(DIST, pathname);
    if (pathname !== '/' && fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
      res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath)] || 'application/octet-stream' });
      res.end(fs.readFileSync(filePath));
      return;
    }

    if (!forceCsr) {
      // Same normalisation the edge applies before it looks a route up.
      const routedPath = routePath.normalizeRequestPath(pathname);
      const match = registry.matchSsrRoute(routedPath);
      if (match) {
        const search = url.search || '';
        const canonical = routePath.canonicalUrlFor(routedPath);
        try {
          const started = Date.now();
          const result = await match.render(routedPath, search, canonical);
          if (result) {
            const html = shell.renderDocument(result);
            res.writeHead(200, {
              'Content-Type': 'text/html; charset=utf-8',
              'X-SSR': '1',
              'X-SSR-Ms': String(Date.now() - started),
              // Debug values can contain non-Latin-1 text (Devanagari slugs, for
              // one). Node rejects those outright in a header value, which used
              // to throw and drop the whole response to the SPA fallback — an
              // artefact of the harness, not of the render. Escape it instead.
              'X-SSR-Debug': JSON.stringify(result.debug || {}).replace(
                /[^\x20-\x7E]/g,
                (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`
              ),
            });
            res.end(html);
            return;
          }
        } catch (error) {
          console.error(`[ssr] render failed for ${pathname}:`, error);
        }
      }
    }

    // SPA fallback.
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'X-SSR': '0' });
    res.end(fs.readFileSync(path.join(DIST, 'index.html')));
  });

  await new Promise((resolve) => server.listen(port, resolve));
  return {
    port,
    close: async () => {
      await new Promise((resolve) => server.close(resolve));
      await vite.close();
    },
  };
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const port = Number(process.env.PORT || 4178);
  startSsrServer(port).then(() => console.log(`SSR harness on http://localhost:${port}`));
}
