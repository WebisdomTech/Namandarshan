import { describe, expect, it } from 'vitest';
import { getPostAuthPath, isValidInternalPath, getLoginUrl } from './authRouting';

describe('isValidInternalPath', () => {
  it('validates internal paths', () => {
    expect(isValidInternalPath('/temples')).toBe(true);
    expect(isValidInternalPath('/temples/slug?city=ujjain#packages')).toBe(true);
    expect(isValidInternalPath('/login')).toBe(true);
  });

  it('rejects external or invalid paths', () => {
    expect(isValidInternalPath('https://evil.com')).toBe(false);
    expect(isValidInternalPath('//evil.com')).toBe(false);
    expect(isValidInternalPath('evil.com')).toBe(false);
    expect(isValidInternalPath(null)).toBe(false);
    expect(isValidInternalPath(undefined)).toBe(false);
  });
});

describe('getPostAuthPath', () => {
  it('sends pandits to their dashboard when no redirect override is provided', () => {
    expect(getPostAuthPath({ role: 'pandit', redirectUrl: null, from: '/' })).toBe('/pandit-dashboard');
  });

  it('keeps a custom redirect for devotees if valid', () => {
    expect(getPostAuthPath({ role: 'user', redirectUrl: '/my-trips', from: '/' })).toBe('/my-trips');
  });

  it('rejects invalid custom redirects and uses fallback', () => {
    expect(getPostAuthPath({ role: 'user', redirectUrl: 'https://evil.com', from: '/' })).toBe('/devotee-dashboard');
    expect(getPostAuthPath({ role: 'user', redirectUrl: '//evil.com', from: '/' })).toBe('/devotee-dashboard');
  });

  it('sends devotees to their dashboard when no redirect override is provided', () => {
    expect(getPostAuthPath({ role: 'user', redirectUrl: null, from: '/' })).toBe('/devotee-dashboard');
  });
});

describe('getLoginUrl', () => {
  it('preserves pathname, search, and hash for normal pages', () => {
    const loc = { pathname: '/temples/mahakaleshwar', search: '?city=ujjain', hash: '#packages' };
    expect(getLoginUrl(loc as any)).toBe('/login?redirect=%2Ftemples%2Fmahakaleshwar%3Fcity%3Dujjain%23packages');
  });

  it('preserves the redirect param if already on the login page', () => {
    const loc = { pathname: '/login', search: '?redirect=%2Fmy-trips', hash: '' };
    expect(getLoginUrl(loc as any)).toBe('/login?redirect=%2Fmy-trips');
  });

  it('prevents nested redirects or malicious redirects on the login page', () => {
    const loc = { pathname: '/login', search: '?redirect=https%3A%2F%2Fevil.com', hash: '' };
    expect(getLoginUrl(loc as any)).toBe('/login');
  });
  
  it('handles checkout flow redirect from /booking', () => {
    const loc = { pathname: '/booking', search: '', hash: '' };
    expect(getLoginUrl(loc as any)).toBe('/login?redirect=%2Fbooking');
  });
});
