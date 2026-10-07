import { describe, it, expect } from 'vitest';
import { renderTempleDetail } from '../../ssr/renderers/templeDetail';

describe('Temple SSR Invalid-Slug 404 Verification', () => {
  it('returns valid RenderResult for an existing temple slug', async () => {
    const result = await renderTempleDetail(
      '/temples/shree-somnath-jyotirling-temple',
      '',
      'https://namandarshan.com/temples/shree-somnath-jyotirling-temple'
    );
    expect(result).not.toBeNull();
    expect(result).not.toHaveProperty('status', 404);
    if (result && 'head' in result) {
      expect(result.head.title).toContain('Somnath');
    }
  });

  it('returns { status: 404 } for non-existent temple: this-temple-does-not-exist-xyz', async () => {
    const result = await renderTempleDetail(
      '/temples/this-temple-does-not-exist-xyz',
      '',
      'https://namandarshan.com/temples/this-temple-does-not-exist-xyz'
    );
    expect(result).toEqual({ status: 404 });
  });

  it('returns { status: 404 } for non-existent temple: random-invalid-temple-999999', async () => {
    const result = await renderTempleDetail(
      '/temples/random-invalid-temple-999999',
      '',
      'https://namandarshan.com/temples/random-invalid-temple-999999'
    );
    expect(result).toEqual({ status: 404 });
  });

  it('returns { status: 404 } for non-existent temple: not-a-real-temple', async () => {
    const result = await renderTempleDetail(
      '/temples/not-a-real-temple',
      '',
      'https://namandarshan.com/temples/not-a-real-temple'
    );
    expect(result).toEqual({ status: 404 });
  });
});
