// @vitest-environment jsdom
//
// Client side of the manual-schema rule, exercised the way production boots:
// the edge renderer's <head> is in the document, React hydrates server markup that
// does not match (hand-written SSR, see src/main.tsx), recovers by re-rendering,
// and the blog route publishes its record only after it has mounted.
//
// That discarded hydration render is what used to leave a stale, partial Helmet
// graph behind next to the full one; a MutationObserver records every JSON-LD
// script ever inserted so a transient generated graph would also fail the test.

import { Suspense, act, lazy, type ReactNode } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { Helmet, HelmetProvider } from 'react-helmet-async';
import { MemoryRouter, Link, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { renderDocument } from '../../../ssr/shell';
import { manualSchemaId, parseManualSchema } from './manualSchema';
import { PageSchemaProvider, usePageSchema, type PublishedPage } from './PageSchemaContext';
import RoutePageSchema, { resetServerManualSchemaCapture } from './RoutePageSchema';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const SLUG = 'diwali-2026-date-significance-traditions-complete-guide-region-wise';
const PATH = `/blog/${SLUG}`;
const CANONICAL = `https://namandarshan.com${PATH}`;

const MANUAL_JSON = JSON.stringify(
  {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebPage', '@id': `${CANONICAL}#webpage`, url: CANONICAL },
      { '@type': 'Article', '@id': `${CANONICAL}#article`, headline: 'Diwali 2026 <Guide>' },
    ],
  },
  null,
  2
);
const MANUAL_FIELD = `<script type="application/ld+json">\n${MANUAL_JSON}\n</script>`;
const FAQ_JSON = '{"@context":"https://schema.org","@type":"FAQPage","mainEntity":[]}';
const TWO_BLOCKS = `${MANUAL_FIELD}\n<script type="application/ld+json">${FAQ_JSON}</script>`;

const blocksOf = (raw: unknown) => {
  const r = parseManualSchema(raw);
  if (r.status !== 'valid') throw new Error('fixture must be valid');
  return r.blocks;
};

// ---------------------------------------------------------------- harness

let root: Root | null = null;
let host: HTMLElement | null = null;
let observer: MutationObserver | null = null;
let inserted: HTMLScriptElement[] = [];

const ldScripts = () =>
  Array.from(document.head.querySelectorAll<HTMLScriptElement>('script[type="application/ld+json"]'));

const settle = async (ms = 60) => {
  for (let i = 0; i < 6; i++) {
    await act(async () => {
      await new Promise((r) => setTimeout(r, ms / 6));
    });
  }
};

/** Puts the edge renderer's real <head> for this page into the document. */
const loadServerHead = (manualSchema: unknown) => {
  const html = renderDocument({
    head: {
      title: 'Diwali 2026 | Namandarshan',
      description: 'Diwali guide',
      canonical: CANONICAL,
      page: { pageType: 'article', title: 'Diwali 2026', author: { type: 'Person', name: 'Naman Darshan' } },
      manualSchema,
    },
    body: '<main><h1>server</h1></main>',
  });
  const parsed = new DOMParser().parseFromString(html, 'text/html');
  document.head.innerHTML = parsed.head.innerHTML;
};

const watchInserts = () => {
  inserted = [];
  observer = new MutationObserver((records) => {
    for (const r of records)
      r.addedNodes.forEach((n) => {
        if (n instanceof HTMLScriptElement && n.type === 'application/ld+json') inserted.push(n);
      });
  });
  observer.observe(document.head, { childList: true });
};

/** Stand-in for BlogTemplate: lazy route that publishes its record after mount. */
const makeBlogRoute = (record: PublishedPage) => {
  const Page = () => {
    usePageSchema(record);
    return (
      <>
        <Helmet>
          <title>Diwali 2026 | Namandarshan</title>
        </Helmet>
        <main>
          <h1>client</h1>
        </main>
      </>
    );
  };
  return lazy(() => new Promise<{ default: () => JSX.Element }>((r) => setTimeout(() => r({ default: Page }), 5)));
};

const OtherPage = () => (
  <main>
    <h1>About</h1>
  </main>
);

const App = ({ blog, initial = PATH, extra }: { blog: ReturnType<typeof makeBlogRoute>; initial?: string; extra?: ReactNode }) => {
  const Blog = blog;
  return (
    <HelmetProvider>
      <MemoryRouter initialEntries={[initial]}>
        <PageSchemaProvider>
          <RoutePageSchema />
          {extra}
          <Suspense fallback={null}>
            <Routes>
              <Route path="/blog/:slug" element={<Blog />} />
              <Route path="/about-us" element={<OtherPage />} />
            </Routes>
          </Suspense>
        </PageSchemaProvider>
      </MemoryRouter>
    </HelmetProvider>
  );
};

const blogRecord = (manualSchema: unknown): PublishedPage => ({
  pageType: 'article',
  canonical: CANONICAL,
  title: 'Diwali 2026: Date, Significance, Traditions & Complete Guide — Region-Wise',
  author: { type: 'Person', name: 'Naman Darshan' },
  manualSchema,
});

/** Boots like src/main.tsx on an SSR response: hydrate non-matching server markup. */
const hydrateOverServerMarkup = async (ui: JSX.Element) => {
  host = document.createElement('div');
  host.id = 'root';
  host.innerHTML = '<main><h1>server markup that React cannot match</h1></main>';
  document.body.appendChild(host);
  await act(async () => {
    root = hydrateRoot(host!, ui, { onRecoverableError: () => {} });
  });
  await settle();
};

const clientRender = async (ui: JSX.Element) => {
  host = document.createElement('div');
  document.body.appendChild(host);
  await act(async () => {
    root = createRoot(host!);
    root.render(ui);
  });
  await settle();
};

beforeEach(() => {
  resetServerManualSchemaCapture();
  window.history.replaceState(null, '', PATH);
  document.head.innerHTML = '';
  document.body.innerHTML = '';
  if (!window.requestAnimationFrame) {
    window.requestAnimationFrame = (cb: FrameRequestCallback) => window.setTimeout(() => cb(performance.now()), 0);
    window.cancelAnimationFrame = (id: number) => window.clearTimeout(id);
  }
});

afterEach(() => {
  observer?.disconnect();
  act(() => root?.unmount());
  root = null;
  host = null;
});

// ------------------------------------------------------------------ tests

describe('hydrated DOM — page with manual JSON-LD', () => {
  it('ends with exactly the server-rendered manual schema, never a generated graph', async () => {
    loadServerHead(MANUAL_FIELD);
    expect(ldScripts()).toHaveLength(1); // raw SSR: manual only
    watchInserts();

    await hydrateOverServerMarkup(<App blog={makeBlogRoute(blogRecord(MANUAL_FIELD))} />);

    const scripts = ldScripts();
    expect(scripts).toHaveLength(1);
    expect(scripts[0].id).toBe(manualSchemaId(0));
    expect(scripts[0].getAttribute('data-schema-source')).toBe('manual');
    expect(scripts[0].textContent).toBe(blocksOf(MANUAL_FIELD)[0]);
    expect(JSON.parse(scripts[0].textContent!)).toEqual(JSON.parse(MANUAL_JSON));
    expect(document.getElementById('page-jsonld')).toBeNull();
    // No generated (or stale partial) graph was inserted at any point.
    expect(inserted.filter((s) => s.getAttribute('data-schema-source') !== 'manual')).toHaveLength(0);
  });

  it('keeps several manual blocks once each, with stable unique ids', async () => {
    loadServerHead(TWO_BLOCKS);
    watchInserts();
    await hydrateOverServerMarkup(<App blog={makeBlogRoute(blogRecord(TWO_BLOCKS))} />);

    const scripts = ldScripts();
    expect(scripts.map((s) => s.id)).toEqual([manualSchemaId(0), manualSchemaId(1)]);
    expect(scripts.map((s) => s.textContent)).toEqual(blocksOf(TWO_BLOCKS));
    expect(inserted.filter((s) => s.getAttribute('data-schema-source') !== 'manual')).toHaveLength(0);
  });

  it('client-side navigation to a manual-schema blog ends manual-only', async () => {
    // SPA shell (no SSR head), blog fetched on the client.
    await clientRender(<App blog={makeBlogRoute(blogRecord(MANUAL_FIELD))} />);
    const scripts = ldScripts();
    expect(scripts).toHaveLength(1);
    expect(scripts[0].id).toBe(manualSchemaId(0));
    expect(document.getElementById('page-jsonld')).toBeNull();
  });

  it('drops the manual schema when the user navigates to another page', async () => {
    loadServerHead(MANUAL_FIELD);
    await hydrateOverServerMarkup(
      <App blog={makeBlogRoute(blogRecord(MANUAL_FIELD))} extra={<Link to="/about-us" id="go">About</Link>} />
    );
    await act(async () => {
      document.getElementById('go')!.dispatchEvent(new MouseEvent('click', { bubbles: true, button: 0 }));
    });
    await settle();
    expect(document.querySelector('[data-schema-source="manual"]')).toBeNull();
    const generated = document.getElementById('page-jsonld');
    expect(generated).not.toBeNull();
    expect(JSON.parse(generated!.textContent!)['@graph'][0]['@id']).toBe('https://namandarshan.com/about-us#webpage');
  });

  it('renders no JSON-LD at all when the manual schema is invalid', async () => {
    const broken = '<script type="application/ld+json">{ "@type": "Article", }</script>';
    const warn = console.warn;
    console.warn = () => {};
    loadServerHead(broken);
    console.warn = warn;
    expect(ldScripts()).toHaveLength(0);
    watchInserts();

    await hydrateOverServerMarkup(<App blog={makeBlogRoute(blogRecord(broken))} />);

    expect(ldScripts()).toHaveLength(0);
    expect(inserted).toHaveLength(0);
  });
});

describe('hydrated DOM — page without manual JSON-LD', () => {
  it('SSR + hydration leaves no stale partial graph behind', async () => {
    loadServerHead('');
    const [serverGraph] = ldScripts();
    expect(serverGraph.hasAttribute('data-rh')).toBe(false); // generated SSR graph, unchanged
    await hydrateOverServerMarkup(<App blog={makeBlogRoute(blogRecord(''))} />);

    const helmetGraphs = ldScripts().filter((s) => s.id === 'page-jsonld');
    // Exactly one client graph, and it is the complete one (has the headline).
    expect(helmetGraphs).toHaveLength(1);
    const article = JSON.parse(helmetGraphs[0].textContent!)['@graph'].find(
      (n: Record<string, unknown>) => n['@type'] === 'Article'
    );
    expect(article.headline).toBeTruthy();
    // The generated server graph is still kept alongside it, as before this change.
    expect(ldScripts()).toHaveLength(2);
  });

  it('still gets the generated Article graph from RoutePageSchema', async () => {
    await clientRender(<App blog={makeBlogRoute(blogRecord(''))} />);
    const generated = document.getElementById('page-jsonld');
    expect(generated).not.toBeNull();
    const graph = JSON.parse(generated!.textContent!)['@graph'];
    const article = graph.find((n: Record<string, unknown>) => n['@type'] === 'Article');
    expect(article['@id']).toBe(`${CANONICAL}#article`);
    expect(article.headline).toBe('Diwali 2026: Date, Significance, Traditions & Complete Guide — Region-Wise');
    expect(document.querySelector('[data-schema-source="manual"]')).toBeNull();
  });
});
