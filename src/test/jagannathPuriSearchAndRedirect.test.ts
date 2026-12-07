import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import fs from 'fs';
import path from 'path';
import middleware from '../../middleware';
import { isHiddenDarshanResult } from '../utils/darshanVisibility';

const ORIGIN = 'https://namandarshan.com';
const OLD_PATH = '/darshan/jagannath-temple-darshan-vipdarshan';
const NEW_PATH = '/darshan/jagannath-puri-temple-darshan-vipdarshan';

async function runMiddleware(pathname: string) {
  return middleware(new Request(`${ORIGIN}${pathname}`, { redirect: 'manual' }));
}

describe('Jagannath Puri search filtering and URL redirect', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network disabled in tests')));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('removes "Puri Jagannath" while keeping "Jagannath Puri Temple" and other Puri results', () => {
    const searchApiResults = [
      { title: 'Jagannath Temple', url: '/temples/jagannath-temple', category: 'Temple' },
      { title: 'Jal Mandir, Pawapuri', url: '/temples/jal-mandir-temple', category: 'Temple' },
      { title: 'Puri Jagannath', url: '/darshan/jagannath-temple-darshan-vipdarshan', category: 'Darshan' },
      { title: 'Jagannath Puri Temple', url: '/darshan/jagannath-puri-temple-darshan-vipdarshan', category: 'Darshan' },
      { title: 'Jal Mandir, Pawapuri', url: '/darshan/jal-mandir-pawapuri-darshan-assistance', category: 'Darshan' },
      { title: 'Jagannath Puri Prasadam Online – Jagannath Puri Khaja Prasad', url: '/prasadam/jagannath-puri-khaja-temple', category: 'Prasadam' },
    ];

    const filtered = searchApiResults.filter((item) => !isHiddenDarshanResult(item));

    expect(filtered.map((item) => item.title)).toEqual([
      'Jagannath Temple',
      'Jal Mandir, Pawapuri',
      'Jagannath Puri Temple',
      'Jal Mandir, Pawapuri',
      'Jagannath Puri Prasadam Online – Jagannath Puri Khaja Prasad',
    ]);
    expect(filtered.some((item) => item.url === OLD_PATH)).toBe(false);
    expect(filtered.some((item) => item.url === NEW_PATH)).toBe(true);
  });

  it('excludes retired "Puri Jagannath" darshan records in catalog/listing format too', () => {
    const darshanRecords = [
      { id: 21, name: 'Puri Jagannath', slug: 'jagannath-temple-darshan-vipdarshan' },
      { id: 85, name: 'Jagannath Puri Temple', slug: 'jagannath-puri-temple-darshan-vipdarshan' },
    ];

    const filtered = darshanRecords.filter((item) => !isHiddenDarshanResult(item));
    expect(filtered).toHaveLength(1);
    expect(filtered[0].name).toBe('Jagannath Puri Temple');
    expect(filtered[0].slug).toBe('jagannath-puri-temple-darshan-vipdarshan');
  });

  it('redirects /darshan/jagannath-temple-darshan-vipdarshan to /darshan/jagannath-puri-temple-darshan-vipdarshan with 301', async () => {
    const res = await runMiddleware(OLD_PATH);
    expect(res.status).toBe(301);
    expect(res.headers.get('location')).toBe(`${ORIGIN}${NEW_PATH}`);

    const slashed = await runMiddleware(`${OLD_PATH}/?utm_source=search`);
    expect(slashed.status).toBe(301);
    expect(slashed.headers.get('location')).toBe(`${ORIGIN}${NEW_PATH}?utm_source=search`);

    const destination = await runMiddleware(NEW_PATH);
    expect(destination.status).toBe(200);
    expect(destination.headers.get('location')).toBeNull();
  });

  it('includes 301 redirect rules in both vercel.json and customHttp.yml', () => {
    const root = path.resolve(__dirname, '../..');
    const vercel = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8'));
    const customHttp = fs.readFileSync(path.join(root, 'customHttp.yml'), 'utf8');

    const vercelRule = vercel.redirects.find(
      (r: { source: string; destination: string; statusCode: number }) => r.source === OLD_PATH
    );
    expect(vercelRule).toBeDefined();
    expect(vercelRule.destination).toBe(NEW_PATH);
    expect(vercelRule.statusCode).toBe(301);

    expect(customHttp).toContain(`source: "${OLD_PATH}"`);
    expect(customHttp).toContain(`target: "${NEW_PATH}"`);
  });
});
