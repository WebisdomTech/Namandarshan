import { Location } from 'react-router-dom';

export const isValidInternalPath = (path: string | null | undefined): boolean => {
  if (!path || typeof path !== 'string') return false;
  // Must start with exactly one '/' and not contain '//'
  if (!path.startsWith('/') || path.startsWith('//')) return false;

  try {
    // Attempt to parse to ensure it's not a trick absolute URL
    const url = new URL(path, 'http://localhost');
    return url.origin === 'http://localhost';
  } catch (e) {
    return false;
  }
};

export const getPostAuthPath = ({
  role,
  redirectUrl,
  from,
}: {
  role?: string;
  redirectUrl?: string | null;
  from?: string | null;
}) => {
  // redirectUrl is assumed to be retrieved via URLSearchParams.get() which already decodes it, so no double decoding.
  const targetPath = redirectUrl || (from !== '/' ? from : null);

  // Apply strict security validation
  if (isValidInternalPath(targetPath)) {
    return targetPath as string;
  }

  // Fallbacks
  if (role === 'pandit' || role === 'astrologer') return '/pandit-dashboard';
  return '/devotee-dashboard';
};

export const getLoginUrl = (location: Location | { pathname: string; search: string; hash: string }) => {
  const currentPath = location.pathname + location.search + location.hash;
  
  if (location.pathname === '/login') {
    const searchParams = new URLSearchParams(location.search);
    const existingRedirect = searchParams.get('redirect');
    if (isValidInternalPath(existingRedirect)) {
      return `/login?redirect=${encodeURIComponent(existingRedirect!)}`;
    }
    return '/login';
  }
  
  return `/login?redirect=${encodeURIComponent(currentPath)}`;
};
