import { useCallback, useEffect, useState } from 'react';
import type { AppRoute } from '../types/cms';

export interface RouteState {
  path: AppRoute;
  categoryParam: string | null;
  hash: string | null;
}

function normalizePath(pathname: string): AppRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/about') return '/about';
  if (clean === '/menu') return '/menu';
  if (clean === '/gallery') return '/gallery';
  if (clean === '/admin/login') return '/admin/login';
  if (clean === '/admin' || clean.startsWith('/admin/')) return '/admin';
  return '/';
}

function readLocationState(): RouteState {
  const path = normalizePath(window.location.pathname);
  const params = new URLSearchParams(window.location.search);
  const categoryParam = params.get('category');
  const hash = window.location.hash ? window.location.hash.slice(1) : null;
  return { path, categoryParam, hash };
}

export function useRouter() {
  const [route, setRoute] = useState<RouteState>(() => readLocationState());

  useEffect(() => {
    const handlePopState = () => {
      setRoute(readLocationState());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((to: string) => {
    const url = new URL(to, window.location.origin);
    const nextPath = normalizePath(url.pathname);
    const nextUrl = `${nextPath}${url.search}${url.hash}`;

    if (
      window.location.pathname !== nextPath ||
      window.location.search !== url.search ||
      window.location.hash !== url.hash
    ) {
      window.history.pushState({}, '', nextUrl);
    }

    const params = new URLSearchParams(url.search);
    const hash = url.hash ? url.hash.slice(1) : null;
    setRoute({
      path: nextPath,
      categoryParam: params.get('category'),
      hash,
    });

    if (hash) {
      requestAnimationFrame(() => {
        setTimeout(() => {
          document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' });
        }, 60);
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  return { route, navigate };
}
