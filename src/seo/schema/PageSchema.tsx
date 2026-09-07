// Emits exactly one JSON-LD graph for the current route.
//
// Rendered through Helmet so the block lands in <head> alongside the rest of the
// page metadata, matching where ssr/shell.ts writes it on the server.
//
// Adoption note: a route that renders <PageSchema> must also have its server
// renderer emit the same graph, and must stop passing the equivalent data through
// <SEO schemas> — scripts/ssr-verify.mjs compares the JSON-LD script count between
// the server response and the React render, so the two sides move together.

import { Helmet } from 'react-helmet-async';
import { buildPageSchema, serializeSchema, type PageRecord } from './buildPageSchema';

interface PageSchemaProps {
  page: PageRecord;
}

const PageSchema = ({ page }: PageSchemaProps) => {
  const json = serializeSchema(buildPageSchema(page));
  if (!json) return null;

  return (
    <Helmet>
      <script id="page-jsonld" type="application/ld+json">
        {json}
      </script>
    </Helmet>
  );
};

export default PageSchema;
