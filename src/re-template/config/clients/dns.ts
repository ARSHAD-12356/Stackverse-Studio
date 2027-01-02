export const company = {
  name: 'DNS Homes Private Limited',
  short: 'DNS Homes',
  logo: '/media/dns.png',
  colors: { navy: '#092554', red: '#cb1726', forest: '#0b3029', gold: '#d9b780' },
  tagline: 'Let Us Guide You Home',
  office: '2nd Floor, C/O Sanjay Kumar, Bailey Road, Near Unique Garden Marriage Hall, Rukanpura, Patna 800014',
  email: 'info@dnshomes.in',
  website: 'www.dnshomes.in',
  // Demo placeholder — replace with DNS Homes' official number before client launch.
  phone: '+91 90000 00000',
  whatsapp: '919000000000',
  architect: 'Avatansa Design Studio',
  hours: 'Mon – Sat · 10:00 AM – 6:30 PM',
  about: 'Based in Patna, DNS Homes Private Limited develops residential apartments and plotted communities across Bihar. From three-bedroom family homes at Harmony Heights in Neora to gated plots in Patna, Saran, and Rajgir, every project is planned for everyday comfort and connectivity.',
  note: 'Presentation demo. Images are illustrative. Plans, amenities, contact numbers and travel times are indicative. Confirm details and availability with the developer.',
};

export function whatsappUrl(message: string): string {
  return `https://wa.me/${company.whatsapp}?text=${encodeURIComponent(message)}`;
}

export function phoneUrl(): string {
  return `tel:${company.phone.replace(/\s+/g, '')}`;
}

export type Photo = { src: string; alt: string; video?: string };
const picture = (id: string, alt: string): Photo => ({ src: '/media/' + id + '.webp', alt });
export const photos = {
  heights: picture('heights', 'Harmony Heights in the evening light'),
  aerial: picture('aerial', 'Aerial view of the Harmony Heights towers'),
  night: picture('night', 'Harmony Heights after dark'),
  dusk: picture('dusk', 'Balconies overlooking the landscaped grounds'),
  garden: picture('garden', 'The courtyard play area at Harmony Heights'),
  clubhouse: picture('clubhouse', 'Clubhouse and pool terrace'),
  pool: picture('pool', 'The courtyard swimming pool'),
  floor: picture('floor', 'A three-bedroom layout at Harmony Heights, Tower C'),
  living: picture('living', 'Open-plan living and dining room'),
  balcony: picture('balcony', 'A private balcony overlooking the city'),
  ahana: picture('ahana', 'Entrance to Ahana Estate, Telmar Road'),
  ekma: picture('ekma', 'The main gate at Ekma City'),
  mountain: picture('mountain', 'The palm-lined avenue at Mountain Bliss'),
  road: picture('road', 'On the road to Patna'),
  film: { ...picture('film', 'Mountain Bliss development walkthrough'), video: '/media/mountain-tour.mp4' },
};
export const heroFilm = { src: '/media/highlight.mp4', poster: photos.road.src };

export type Project = {
  name: string;
  kind: 'Apartments' | 'Plots';
  location: string;
  image: Photo;
  description: string;
  sizes: string;
  formats: string[];
  features: string[];
  nearby: [string, string][];
  mapQuery: string;
  coordinates?: string;
};

export const heights: Project = {
  name: 'Harmony Heights', kind: 'Apartments', location: 'Ghuri Chak Rd, Neora, Patna',
  image: photos.heights,
  description: 'Four towers frame a landscaped courtyard with floral pathways. Three-bedroom residences open onto balconies overlooking central greens, with bedrooms planned for family privacy.',
  sizes: '3 BHK & 1 RK (EWS)',
  formats: [
    'Tower A (G+9) · 3 BHK + 2T · 1,323.4 sq ft SBUA',
    'Tower B (G+9) · 3 BHK + 3T · 1,405.3 – 1,489.8 sq ft SBUA',
    'Tower C (B+G+9) · 3 BHK + 3T · 1,402.7 – 1,466.4 sq ft SBUA',
    'Tower D (G+4, EWS) · 1 RK + 1T · 431.6 sq ft SBUA',
  ],
  features: ['Swimming pool', 'Clubhouse', 'Play area', 'Gym', 'Yoga space', 'EV charging'],
  nearby: [['Neora Railway Station', '5 min'], ['Danapur Railway Station', '8 min'], ['AIIMS Patna', '10 min'], ['Bihta Airport', '10 min']],
  mapQuery: '25.578742,84.974738',
  coordinates: '25.578742, 84.974738',
};
export const ahana: Project = {
  name: 'Ahana Estate', kind: 'Plots', location: 'Telmar Road, near Karauta, Patna',
  image: photos.ahana,
  description: 'Choose from five residential plot sizes along Telmar Road near the 4-lane Rajgir Corridor. The layout includes three green parks, a clubhouse, temple, and swimming pool.',
  sizes: '1,000 – 2,400 sq ft',
  formats: ['1,000 sq ft · 40 × 25 ft', '1,200 sq ft · 40 × 30 ft', '1,500 sq ft · 50 × 30 ft', '1,800 sq ft · 50 × 36 ft', '2,400 sq ft · 48 × 50 ft'],
  features: ['Green parks', 'Wide roads', 'Street lighting', 'CCTV & security', 'Clubhouse & pool', '24×7 electricity'],
  nearby: [['Krrish White Bricks LLP', '1 min'], ['Jagdamba Chowk', '5 min'], ['Karauta Station', '6 min'], ['Rural Teacher Training School', '15 min'], ['RSS Chowk', '20 min'], ['Mahato Chowk', '25 min']],
  mapQuery: 'Telmar Road, Karauta, Patna, Bihar',
};
export const ekma: Project = {
  name: 'Ekma City', kind: 'Plots', location: 'Ekma Mashrakh Road, Ekma (Saran)',
  image: photos.ekma,
  description: 'A gated residential layout on Ekma Mashrakh Road featuring three parks, wide 30–35 ft internal roads, and a separate commercial zone just 1 km from Ekma Railway Station.',
  sizes: '1,000 – 2,400 sq ft',
  formats: ['1,000 sq ft · 40 × 25 ft', '1,200 sq ft · 40 × 30 ft', '1,800 sq ft · 40 × 45 ft', '2,200 sq ft · 40 × 55 ft', '2,400 sq ft · 40 × 60 ft'],
  features: ['Main gate', 'Community hall', 'Park area', 'Street lighting', 'Drainage', 'Boundary wall'],
  nearby: [['Ekma Railway Station', '1 km'], ['Jyoti Central High School', '1 km'], ['Ramadhar Singh B.Ed. College', '2.5 km']],
  mapQuery: 'Ekma Mashrakh Road, Ekma, Saran, Bihar',
};
export const mountain: Project = {
  name: 'Mountain Bliss', kind: 'Plots', location: 'Sarmada–Rajgir Road, near Kewali Village, Rajgir',
  image: photos.mountain,
  description: 'Residential plots along Sarmada–Rajgir Road with landscaped parks, a temple, and a central fountain — close to Nalanda University, Rajgir Railway Station, and tourist landmarks.',
  sizes: '600 – 3,000 sq ft',
  formats: ['600 sq ft · 30 × 20 ft', '900 sq ft · 30 × 30 ft', '1,200 sq ft · 40 × 30 ft', '1,800 sq ft · 45 × 40 ft', '2,400 sq ft · 60 × 40 ft', '3,000 sq ft · 60 × 50 ft'],
  features: ['Entry gate', 'Parks', 'Internal roads', 'Temple', 'Fountain', 'Street lighting'],
  nearby: [['Nalanda University', 'Nearby'], ['Rajgir Railway Station', 'Rail'], ['Gov. ITI College', 'Education'], ['Film City & Int. Cricket Stadium', 'Landmark']],
  mapQuery: 'Rajgir, Nalanda, Bihar',
};

export const heightsTowers = [
  { tower: 'Tower A', floors: 'G+9', unit: '3 BHK + 2T', sbua: '1,323.4 sq ft', bua: '1,018 sq ft', carpet: '927 sq ft', balcony: '123 sq ft' },
  { tower: 'Tower B', floors: 'G+9', unit: '3 BHK + 3T', sbua: '1,405.3 – 1,489.8 sq ft', bua: '1,081 – 1,146 sq ft', carpet: '973 – 1,037 sq ft', balcony: '126 – 139 sq ft' },
  { tower: 'Tower C', floors: 'B+G+9', unit: '3 BHK + 3T', sbua: '1,402.7 – 1,466.4 sq ft', bua: '1,079 – 1,128 sq ft', carpet: '975 – 1,019 sq ft', balcony: '115 – 165 sq ft' },
  { tower: 'Tower D', floors: 'G+4 (EWS)', unit: '1 RK + 1T', sbua: '431.6 sq ft', bua: '332 sq ft', carpet: '296 sq ft', balcony: '44 sq ft' },
] as const;

export const heightsSpecs = [
  { label: 'Living & Bedrooms', detail: 'Tile flooring with 2-coat putty finished walls.' },
  { label: 'Kitchen', detail: 'Granite counter, 2 ft wall tile dado, CP fittings & SS sink.' },
  { label: 'Toilets & Plumbing', detail: '7 ft wall tiles, Jaquar/Cera/Parryware eq. & CPVC/UPVC piping.' },
  { label: 'Windows & Balcony', detail: '3-track sliding Alu/UPVC windows with net; mild steel balcony railing.' },
  { label: 'Doors & Electrical', detail: 'Both-side laminated flush doors, modular switches & copper wiring.' },
  { label: 'Security & Power', detail: 'Gated CCTV access, lift CCTV, intercom, EV charging & DG backup.' },
] as const;

export const mapLocations = [
  {
    id: 'harmony-heights',
    label: 'Harmony Heights',
    subtitle: 'Flagship Apartments · Neora, Patna',
    address: 'Ghuri Chak Rd, near Patna–Buxar Highway, Neora, Patna, Bihar',
    mapQuery: '25.578742,84.974738',
    coordinates: '25.578742, 84.974738',
    nearby: heights.nearby,
  },
  {
    id: 'office',
    label: 'Patna Head Office',
    subtitle: 'DNS Homes Private Limited',
    address: company.office,
    mapQuery: 'Unique Garden Marriage Hall, Bailey Road, Rukanpura, Patna 800014',
    nearby: [['Bailey Road (Rukanpura)', 'Main Rd'], ['Danapur Railway Station', 'Short drive'], ['Patna Airport', 'Direct link']] as [string, string][],
  },
  {
    id: 'ahana-estate',
    label: 'Ahana Estate',
    subtitle: 'Residential Plots · Telmar Road',
    address: 'Telmar Road, near Karauta, Rajgir Corridor, Patna, Bihar',
    mapQuery: ahana.mapQuery,
    nearby: ahana.nearby,
  },
  {
    id: 'ekma-city',
    label: 'Ekma City',
    subtitle: 'Gated Plots · Ekma, Saran',
    address: 'Ekma Mashrakh Road, Ekma, Saran, Bihar',
    mapQuery: ekma.mapQuery,
    nearby: ekma.nearby,
  },
  {
    id: 'mountain-bliss',
    label: 'Mountain Bliss',
    subtitle: 'Residential Plots · Rajgir',
    address: 'Sarmada–Rajgir Road, near Kewali Village, Rajgir, Bihar',
    mapQuery: mountain.mapQuery,
    nearby: mountain.nearby,
  },
];

export const plots = [ahana, ekma, mountain];
export const projects = [heights, ...plots];
export const portfolio = [
  [projects.length, 'Featured projects'],
  [plots.length, 'Plotted developments'],
  [4, 'Towers at Harmony Heights'],
] as const;
export const lifestyle = [
  { image: photos.pool, title: 'By the water', copy: 'Start with a morning swim or settle into a lounger beneath the trees.' },
  { image: photos.garden, title: 'Room to play', copy: 'A play area sits in the green courtyard between the towers.' },
  { image: photos.clubhouse, title: 'Time together', copy: 'Meet friends for indoor games or bring the family together in the multipurpose hall.' },
];

export const headlines = {
  classic: ['Find Your Place', 'in Bihar'],
  luxury: ['A higher standard', 'of living'],
  modern: ['Land for', 'your future.'],
};
