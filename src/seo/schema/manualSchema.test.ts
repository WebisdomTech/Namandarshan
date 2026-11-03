import { describe, expect, it } from 'vitest';
import {
  manualSchemaId,
  parseManualSchema,
  renderManualSchemaScripts,
} from './manualSchema';

const article = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'Article', '@id': 'https://namandarshan.com/blog/x#article', headline: 'X' },
  ],
};
const pretty = JSON.stringify(article, null, 2);

const valid = (raw: unknown): string[] => {
  const r = parseManualSchema(raw);
  if (r.status !== 'valid') throw new Error(`expected valid, got ${JSON.stringify(r)}`);
  return r.blocks;
};
const invalidReason = (raw: unknown): string => {
  const r = parseManualSchema(raw);
  if (r.status !== 'invalid') throw new Error(`expected invalid, got ${r.status}`);
  return r.error;
};

describe('parseManualSchema', () => {
  it('treats absent / empty values as "no manual schema"', () => {
    for (const raw of [undefined, null, '', '   \n ', {}, []]) {
      expect(parseManualSchema(raw)).toEqual({ status: 'none' });
    }
  });

  it('keeps a raw JSON string byte-for-byte (only trimmed)', () => {
    expect(valid(`\n  ${pretty}\n`)).toEqual([pretty]);
  });

  it('unwraps a pasted <script type="application/ld+json"> tag without touching its JSON', () => {
    expect(valid(`<script type="application/ld+json">\n${pretty}\n</script>`)).toEqual([pretty]);
    expect(valid(`<SCRIPT TYPE='application/ld+json'>${pretty}</SCRIPT>`)).toEqual([pretty]);
  });

  it('keeps several pasted script tags as separate blocks, in order', () => {
    const second = '{"@context":"https://schema.org","@type":"FAQPage"}';
    expect(
      valid(`<script type="application/ld+json">${pretty}</script>\n<!-- faq -->\n<script type="application/ld+json">${second}</script>`)
    ).toEqual([pretty, second]);
  });

  it('serialises a value the backend stored as an object (Mixed field)', () => {
    expect(JSON.parse(valid(article)[0])).toEqual(article);
  });

  it('escapes "<" so a value cannot close the script tag, without changing the data', () => {
    const tricky = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Article', headline: '</script><script>alert(1)</script>' });
    const [block] = valid(tricky);
    expect(block).not.toContain('<');
    expect(JSON.parse(block)).toEqual(JSON.parse(tricky));
  });

  it('rejects malformed or unusable input with a clear reason', () => {
    expect(invalidReason('{ "@type": "Article", }')).toMatch(/^Structured data is not valid JSON/);
    expect(invalidReason('<script type="application/ld+json">{ nope }</script>')).toMatch(/^Script tag 1 is not valid JSON/);
    expect(invalidReason('42')).toMatch(/object or array/);
    expect(invalidReason(`<script>${pretty}</script>`)).toMatch(/application\/ld\+json/);
    expect(invalidReason(`<script type="application/ld+json">${pretty}</script> trailing text`)).toMatch(/outside/);
    expect(invalidReason(`<script type="application/ld+json">${pretty}`)).toMatch(/unclosed/);
    expect(invalidReason('<script type="application/ld+json">{}</script>')).toMatch(/empty/);
    expect(invalidReason(true)).toMatch(/object or array/);
    expect(invalidReason('<p>not schema</p>')).toMatch(/must be JSON or <script/);
  });
});

describe('renderManualSchemaScripts', () => {
  it('emits Helmet-managed scripts with stable, unique ids', () => {
    const html = renderManualSchemaScripts(['{"a":1}', '{"b":2}']);
    expect(html).toBe(
      `<script id="${manualSchemaId(0)}" type="application/ld+json" data-schema-source="manual" data-rh="true">{"a":1}</script>\n    ` +
        `<script id="${manualSchemaId(1)}" type="application/ld+json" data-schema-source="manual" data-rh="true">{"b":2}</script>`
    );
  });
});
