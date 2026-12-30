// Parts of the site that can be switched off without deleting anything.
// false = hidden (menus, footer, copy, and the page itself); the homepage card stays, marked "Coming Soon";
// true  = everything is back. Restart is automatic in dev; for the live site, build again.
//
// How it reaches the pages:
//  - HTML:         <!--if:digitalMarketing-->shown<!--else-->shown when off<!--endif-->  (vite.config.js)
//  - content.json: an entry with "feature": "digitalMarketing" is skipped when off      (js/render.js)
export const features = {
  digitalMarketing: false,
};

// Pages that belong to a feature. When it is off they are not built, and in dev they go to "/".
export const featureRoutes = {
  'digital-marketing-services': 'digitalMarketing',
};
