// Approved global identity for Naman Darshan structured data.
//
// This is the ONLY place these facts are defined. Every Organization and WebSite
// node on the site is generated from here, so the name, legal operator, phone and
// email can no longer drift between templates.
//
// Every value below is published and visible on the site:
//   - name / legalName ...... footer copyright line (src/components/layout/Footer.tsx)
//   - telephone ............. TopBar WhatsApp contact (src/components/layout/TopBar.tsx)
//   - email ................. TopBar "For Sales" contact
//   - sameAs ................ TopBar and Footer social links
//
// Do not add a property here unless it is approved AND visibly rendered. If a fact
// is unknown, omit it rather than guessing — an absent property is valid, a wrong
// one is a misrepresentation.
//
// The site-wide graph is mirrored literally in index.html so the SPA shell ships it
// too. src/seo/schema/siteIdentity.test.ts fails the build if the two drift apart.

export interface SiteIdentity {
  url: string;
  name: string;
  legalName: string;
  logo: string;
  telephone: string;
  email: string;
  areaServed: string;
  availableLanguage: string[];
  sameAs: string[];
}

export const SITE: SiteIdentity = {
  url: 'https://namandarshan.com',
  name: 'Naman Darshan',
  legalName: 'Traininglobe Consultancy Pvt Ltd',

  // Stable public asset. Deliberately not the hashed /assets/naman-*.webp build
  // artifact, whose filename changes on every rebuild of the source image.
  logo: 'https://namandarshan.com/naman_logo.png',

  // E.164. Rendered as "+91 87969 73199" in the TopBar.
  telephone: '+918796973199',
  email: 'sales@namandarshan.com',

  areaServed: 'IN',
  availableLanguage: ['Hindi', 'English'],

  sameAs: [
    'https://www.facebook.com/people/Naman-Darshan/61562897897801/',
    'https://www.instagram.com/namandarshanofficial/',
    'https://www.linkedin.com/company/naman-darshan/',
    'https://www.youtube.com/@Naman.Darshan',
  ],
};

/** Stable node identifiers, reused verbatim on every indexable page. */
export const SCHEMA_IDS = {
  organization: `${SITE.url}/#organization`,
  website: `${SITE.url}/#website`,
} as const;
