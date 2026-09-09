// End-to-end check on the actual document the edge renderer returns: parse the
// HTML a crawler would receive and assert the graph inside it.

import { describe, expect, it } from 'vitest';
import { renderDocument, type DocumentHead } from '../../../ssr/shell';

const render = (head: DocumentHead) => renderDocument({ head, body: '<main><h1>x</h1></main>' });

const graphsIn = (html: string) =>
  [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(([, b]) =>
    JSON.parse(b)
  );

describe('rendered SSR document', () => {
  const head: DocumentHead = {
    title: 'Badrinath Temple | Namandarshan',
    description: 'Visitor guide to Badrinath Temple.',
    canonical: 'https://namandarshan.com/temples/badrinath-temple',
    image: 'https://namandarshan.com/badri.jpg',
    page: {
      pageType: 'templeGuide',
      title: 'Badrinath Temple',
      faqsVisible: true,
      faqs: [{ question: 'What are the timings?', answer: 'Confirm with the temple.' }],
    },
  };

  it('returns valid, parseable JSON-LD', () => {
    const graphs = graphsIn(render(head));
    expect(graphs).toHaveLength(1);
    expect(graphs[0]['@context']).toBe('https://schema.org');
  });

  it('carries the full temple-guide graph', () => {
    const [graph] = graphsIn(render(head));
    const types = graph['@graph'].map((n: Record<string, unknown>) =>
      Array.isArray(n['@type']) ? n['@type'][0] : n['@type']
    );
    expect(types).toEqual(['Organization', 'WebSite', 'templeGuide', 'BreadcrumbList', 'FAQPage']);
  });

  it('names the breadcrumb leaf after the page, not the slug', () => {
    const [graph] = graphsIn(render(head));
    const crumbs = graph['@graph'].find(
      (n: Record<string, unknown>) => n['@type'] === 'BreadcrumbList'
    );
    expect(crumbs.itemListElement.map((i: { name: string }) => i.name)).toEqual([
      'Home',
      'Temples',
      'Badrinath Temple',
    ]);
  });

  it('renders the FAQ answers that the page also displays', () => {
    const [graph] = graphsIn(render(head));
    const faq = graph['@graph'].find((n: Record<string, unknown>) => n['@type'] === 'FAQPage');
    expect(faq.mainEntity[0].name).toBe('What are the timings?');
    expect(faq.mainEntity[0].acceptedAnswer.text).toBe('Confirm with the temple.');
  });

  it('escapes any < in the data so the block cannot be broken out of', () => {
    const html = render({
      ...head,
      page: { ...head.page, title: 'Temple <script>alert(1)</script>' },
    });
    expect(html).not.toMatch(/<script>alert\(1\)<\/script>/);
    expect(graphsIn(html)).toHaveLength(1);
  });

  it('still emits one canonical link and one title', () => {
    const html = render(head);
    expect((html.match(/rel="canonical"/g) || []).length).toBe(1);
    expect((html.match(/<title/g) || []).length).toBe(1);
  });
});
