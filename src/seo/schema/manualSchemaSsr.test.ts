// Server side of the manual-schema rule, checked on the document a crawler receives:
// the shell directly, and the real blog-detail renderer behind a mocked CMS API.

import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderDocument, type DocumentHead } from '../../../ssr/shell';
import { renderBlogDetail } from '../../../ssr/renderers/blogDetail';

const SLUG = 'diwali-2026-date-significance-traditions-complete-guide-region-wise';
const CANONICAL = `https://namandarshan.com/blog/${SLUG}`;

// Same shape as the live CMS record: a whole <script> tag stored as a string,
// containing a full hand-written graph.
const MANUAL_JSON = JSON.stringify(
  {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Organization', '@id': 'https://namandarshan.com/#organization', name: 'Naman Darshan' },
      { '@type': 'WebSite', '@id': 'https://namandarshan.com/#website', url: 'https://namandarshan.com/' },
      { '@type': 'WebPage', '@id': `${CANONICAL}#webpage`, url: CANONICAL },
      {
        '@type': 'Article',
        '@id': `${CANONICAL}#article`,
        headline: 'Diwali 2026: Date, Significance, Traditions & Complete Guide — Region-Wise',
        author: { '@type': 'Person', name: 'Naman Darshan' },
        mainEntityOfPage: { '@id': `${CANONICAL}#webpage` },
      },
      { '@type': 'BreadcrumbList', '@id': `${CANONICAL}#breadcrumb`, itemListElement: [] },
      {
        '@type': 'FAQPage',
        '@id': `${CANONICAL}#faq`,
        mainEntity: [{ '@type': 'Question', name: 'Is <b>Diwali</b> on 8 Nov?', acceptedAnswer: { '@type': 'Answer', text: 'Yes.' } }],
      },
    ],
  },
  null,
  2
);
const MANUAL_FIELD = `<script type="application/ld+json">\n${MANUAL_JSON}\n</script>`;

/** Every <script> element whose type is application/ld+json, any attributes. */
const ldScripts = (html: string) =>
  [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
    .filter(([, attrs]) => /type=["']?application\/ld\+json/i.test(attrs))
    .map(([, attrs, body]) => ({ attrs, body }));

const typesIn = (json: unknown): string[] => {
  const g = (json as { '@graph'?: Array<Record<string, unknown>> })['@graph'] ?? [json as Record<string, unknown>];
  return g.map((n) => String(n['@type']));
};

const head = (extra: Partial<DocumentHead> = {}): DocumentHead => ({
  title: 'Diwali 2026 | Namandarshan',
  description: 'Diwali guide',
  canonical: CANONICAL,
  page: { pageType: 'article', title: 'Diwali 2026', author: { type: 'Person', name: 'Naman Darshan' } },
  ...extra,
});
const doc = (h: DocumentHead) => renderDocument({ head: h, body: '<main><h1>x</h1></main>' });

describe('SSR shell — manual JSON-LD', () => {
  it('ships exactly the manual schema and no generated graph', () => {
    const scripts = ldScripts(doc(head({ manualSchema: MANUAL_FIELD })));
    expect(scripts).toHaveLength(1);
    expect(scripts[0].attrs).toContain('id="manual-jsonld-0"');
    expect(scripts[0].attrs).toContain('data-rh="true"');
    const json = JSON.parse(scripts[0].body);
    // Exactly the author's entities — one Article, nothing appended.
    expect(typesIn(json)).toEqual(['Organization', 'WebSite', 'WebPage', 'Article', 'BreadcrumbList', 'FAQPage']);
    expect(json).toEqual(JSON.parse(MANUAL_JSON));
  });

  it('preserves the entered JSON text (only "<" is JSON-escaped)', () => {
    const [{ body }] = ldScripts(doc(head({ manualSchema: MANUAL_FIELD })));
    expect(body).toBe(MANUAL_JSON.replace(/</g, '\\u003c'));
  });

  it('preserves a custom, non-Article manual schema as entered', () => {
    const custom = '{"@context":"https://schema.org","@type":"Event","name":"Lakshmi Puja","startDate":"2026-11-08T18:00:00+05:30"}';
    const scripts = ldScripts(doc(head({ manualSchema: custom })));
    expect(scripts.map((s) => s.body)).toEqual([custom]);
  });

  it('ships no JSON-LD (and no fallback graph) when the manual schema is invalid', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const html = doc(head({ manualSchema: '<script type="application/ld+json">{ "@type": "Article", }</script>' }));
    expect(ldScripts(html)).toHaveLength(0);
    expect(html).toContain('<meta name="schema-manual-invalid" content="true" />');
    expect(html).not.toContain('"@type": "Article", }');
    expect(warn).toHaveBeenCalledWith(expect.stringMatching(/invalid manual JSON-LD/));
    warn.mockRestore();
  });

  it('keeps the generated graph, unchanged, when there is no manual schema', () => {
    const baseline = doc(head());
    for (const manualSchema of [undefined, '', null, '   ']) {
      expect(doc(head({ manualSchema }))).toBe(baseline);
    }
    const scripts = ldScripts(baseline);
    expect(scripts).toHaveLength(1);
    expect(scripts[0].attrs.trim()).toBe('type="application/ld+json"');
    expect(typesIn(JSON.parse(scripts[0].body))).toEqual([
      'Organization',
      'WebSite',
      'WebPage',
      'BreadcrumbList',
      'Article',
    ]);
  });

  it('does not touch title, description, canonical, Open Graph or Twitter tags', () => {
    const strip = (html: string) =>
      html.replace(/<script\b[^>]*application\/ld\+json[\s\S]*?<\/script>/gi, '').replace(/<meta name="schema-manual-invalid"[^>]*>/, '');
    expect(strip(doc(head({ manualSchema: MANUAL_FIELD })))).toBe(strip(doc(head())));
  });
});

describe('blog detail renderer — manual JSON-LD from the CMS', () => {
  const blog = (structuredData: unknown) => ({
    _id: 'b1',
    title: 'Diwali 2026: Date, Significance, Traditions & Complete Guide — Region-Wise',
    slug: SLUG,
    author: 'Naman Darshan',
    publishDate: '2026-10-26T18:55:00.000Z',
    content: '<h2>Date</h2><p>Body</p>',
    faqs: [{ question: 'Is Diwali on 8 Nov?', answer: 'Yes.' }],
    structuredData,
  });

  const mockApi = (record: unknown) =>
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes(`/blogs/${SLUG}`)) return new Response(JSON.stringify({ success: true, data: record }), { status: 200 });
        return new Response(JSON.stringify({ success: true, data: [] }), { status: 200 });
      })
    );

  afterEach(() => vi.unstubAllGlobals());

  const renderPage = async () => {
    const result = await renderBlogDetail(`/blog/${SLUG}`, '', CANONICAL);
    if (!result || 'status' in result) throw new Error('blog did not render');
    return renderDocument(result);
  };

  it('renders the CMS schema as the only JSON-LD on the page', async () => {
    mockApi(blog(MANUAL_FIELD));
    const scripts = ldScripts(await renderPage());
    expect(scripts).toHaveLength(1);
    const types = typesIn(JSON.parse(scripts[0].body));
    expect(types.filter((t) => t === 'Article')).toHaveLength(1);
    expect(JSON.parse(scripts[0].body)).toEqual(JSON.parse(MANUAL_JSON));
  });

  it('keeps the bootstrap script intact when the CMS field contains "</script>"', async () => {
    mockApi(blog(MANUAL_FIELD));
    const html = await renderPage();
    const boot = html.match(/<script>window\.__INITIAL_BLOG_DATA__ = ([\s\S]*?);<\/script>/);
    expect(boot).not.toBeNull();
    const data = JSON.parse(boot![1]);
    expect(data.structuredData).toBe(MANUAL_FIELD);
    expect(data.slug).toBe(SLUG);
  });

  it('falls back to the generated Article graph for a blog without manual schema', async () => {
    mockApi(blog(''));
    const scripts = ldScripts(await renderPage());
    expect(scripts).toHaveLength(1);
    const json = JSON.parse(scripts[0].body);
    expect(typesIn(json)).toEqual(['Organization', 'WebSite', 'WebPage', 'BreadcrumbList', 'Article', 'FAQPage']);
    const article = json['@graph'].find((n: Record<string, unknown>) => n['@type'] === 'Article');
    expect(article['@id']).toBe(`${CANONICAL}#article`);
  });
});
