import React from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { AppRoutes } from './App';
import { buildRouteStructuredData } from './lib/seo';
import { CANONICAL_ROUTE_META, SITE_CANONICAL_DOMAIN } from './lib/routeMeta';

export function renderRoute(url: string): {
  html: string;
  structuredData: Record<string, unknown> | Record<string, unknown>[] | null;
} {
  const html = renderToString(
    <StaticRouter location={url}>
      <AppRoutes />
    </StaticRouter>
  );
  const structuredData = buildRouteStructuredData(url, SITE_CANONICAL_DOMAIN);
  return { html, structuredData };
}

export { CANONICAL_ROUTE_META, SITE_CANONICAL_DOMAIN };
