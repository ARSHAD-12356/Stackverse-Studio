export const studio = {
  name: 'Stackverse Studio',
  logo: '/stackverse/logo.png',
  logoWhite: '/stackverse/logo-white.png',
  icon: '/stackverse/icon.png',
  email: 'hello@stackversestudio.com',
  phone: '+91 91423 12801',
  whatsapp: '919142312801',
};

export type Template = {
  slug: string;
  name: string;
  category: string;
  summary: string;
  highlights: string[];
  preview: string;
  mobilePreview: string;
};

export const templates: Template[] = [
  {
    slug: 'classic-professional',
    name: 'Classic Estate',
    category: 'Business Presence',
    summary: 'Trustworthy real estate website focused on company identity, project showcase, Google Maps, direct calling, WhatsApp & enquiries.',
    highlights: ['Company & project showcase', 'Google Maps & WhatsApp', 'Enquiry & site visit forms'],
    preview: '/previews/classic-professional.webp',
    mobilePreview: '/previews/classic-professional-mobile.webp',
  },
  {
    slug: 'luxury-estate',
    name: 'Professional Estate',
    category: 'Property Discovery',
    summary: 'Built for serious lead generation with search, budget/size filters, price calculator, unit converter, comparison, brochures & CRM preview.',
    highlights: ['Search, filters & compare', 'Price calculator & brochures', 'Booking & admin preview'],
    preview: '/previews/luxury-estate.webp',
    mobilePreview: '/previews/luxury-estate-mobile.webp',
  },
  {
    slug: 'modern-animated',
    name: 'Premium Estate',
    category: 'Smart Digital Platform',
    summary: 'Cinematic animated platform with interactive plot map, master plan, wishlist, smart recommendations, virtual tour & sales analytics.',
    highlights: ['Interactive plot map & tour', 'EMI, wishlist & smart match', 'CRM, follow-ups & analytics'],
    preview: '/previews/modern-animated.webp',
    mobilePreview: '/previews/modern-animated-mobile.webp',
  },
];
