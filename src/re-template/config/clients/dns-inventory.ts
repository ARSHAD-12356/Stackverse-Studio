import { ahana, ekma, heights, mountain, photos, type Photo } from './dns';

export type PropertyStatus = 'Available' | 'Booked' | 'Sold';

export type Listing = {
  id: string;
  project: string;
  title: string;
  kind: 'Apartments' | 'Plots';
  locationGroup: 'Neora, Patna' | 'Telmar Rd, Karauta' | 'Ekma, Saran' | 'Rajgir';
  location: string;
  status: PropertyStatus;
  areaSqFt: number;
  dimensions: string;
  ratePerSqFt: number;
  /** Indicative total price in INR (frontend sample data) */
  priceINR: number;
  facing: string;
  image: Photo;
  brochureUrl: string;
  brochureName: string;
  highlights: string[];
  description: string;
  nearby: [string, string][];
  featured?: boolean;
};

export const brochures = [
  {
    id: 'harmony-heights',
    project: 'Harmony Heights',
    subtitle: 'Towers A–D · Floor Plans, Specs & Location Map (9 pages)',
    url: '/brochures/harmony-heights-brochure.pdf',
    fileName: 'DNS-Homes-Harmony-Heights-Brochure.pdf',
    cover: photos.heights,
  },
  {
    id: 'ahana-estate',
    project: 'Ahana Estate',
    subtitle: 'Telmar Road · Plot Sizes, Layout & Landmarks (2 pages)',
    url: '/brochures/ahana-estate-brochure.pdf',
    fileName: 'DNS-Homes-Ahana-Estate-Brochure.pdf',
    cover: photos.ahana,
  },
  {
    id: 'ekma-city',
    project: 'Ekma City',
    subtitle: 'Ekma Mashrakh Rd · Layout Plan & Amenities (2 pages)',
    url: '/brochures/ekma-city-brochure.pdf',
    fileName: 'DNS-Homes-Ekma-City-Brochure.pdf',
    cover: photos.ekma,
  },
  {
    id: 'mountain-bliss',
    project: 'Mountain Bliss',
    subtitle: 'Sarmada–Rajgir Rd · Plot Leisure & Map (2 pages)',
    url: '/brochures/mountain-bliss-brochure.pdf',
    fileName: 'DNS-Homes-Mountain-Bliss-Brochure.pdf',
    cover: photos.mountain,
  },
] as const;

export const propertyVideos = [
  {
    id: 'highlight',
    title: 'Project Connectivity & Overview Film',
    project: 'DNS Homes · Patna & Highway Corridor',
    duration: 'Highlight Reel',
    description: 'Aerial and road-level preview highlighting regional growth corridors, connectivity, and planned residential surroundings.',
    src: '/media/highlight.mp4',
    poster: photos.road.src,
  },
  {
    id: 'mountain-tour',
    title: 'Mountain Bliss Development Walkthrough',
    project: 'Mountain Bliss · Sarmada–Rajgir Road',
    duration: 'Site Tour',
    description: 'A guided look along the internal roads, palm-lined avenue, landscaped park zones, and entry approach at Mountain Bliss.',
    src: '/media/mountain-tour.mp4',
    poster: photos.film.src,
  },
] as const;

export const initialListings: Listing[] = [
  {
    id: 'HH-A-3BHK',
    project: heights.name,
    title: 'Tower A · 3 BHK + 2T Residence',
    kind: 'Apartments',
    locationGroup: 'Neora, Patna',
    location: heights.location,
    status: 'Available',
    areaSqFt: 1323,
    dimensions: '1,323.4 sq ft SBUA · 927 sq ft Carpet',
    ratePerSqFt: 4200,
    priceINR: 5556600,
    facing: 'East / Courtyard View',
    image: photos.heights,
    brochureUrl: brochures[0].url,
    brochureName: brochures[0].fileName,
    highlights: ['G+9 Tower', '123 sq ft Balcony', 'Parallel Kitchen', 'EV Provision'],
    description: 'Well-proportioned three-bedroom family apartment in Tower A overlooking the landscaped central courtyard, with two bathrooms and a dedicated utility balcony.',
    nearby: heights.nearby,
    featured: true,
  },
  {
    id: 'HH-B-3BHK',
    project: heights.name,
    title: 'Tower B · 3 BHK + 3T Corner Suite',
    kind: 'Apartments',
    locationGroup: 'Neora, Patna',
    location: heights.location,
    status: 'Available',
    areaSqFt: 1490,
    dimensions: '1,489.8 sq ft SBUA · 1,037 sq ft Carpet',
    ratePerSqFt: 4350,
    priceINR: 6481500,
    facing: 'North-East Corner',
    image: photos.living,
    brochureUrl: brochures[0].url,
    brochureName: brochures[0].fileName,
    highlights: ['G+9 Tower', '3 Attached/Common Baths', '139 sq ft Balcony', 'DG Backup 500W'],
    description: 'Corner residence in Tower B featuring three bathrooms, bright open-concept living and dining zone, and wide balcony overlooking green pathways.',
    nearby: heights.nearby,
    featured: true,
  },
  {
    id: 'HH-C-3BHK',
    project: heights.name,
    title: 'Tower C · 3 BHK + 3T Wrap Balcony',
    kind: 'Apartments',
    locationGroup: 'Neora, Patna',
    location: heights.location,
    status: 'Booked',
    areaSqFt: 1466,
    dimensions: '1,466.4 sq ft SBUA · 1,019 sq ft Carpet',
    ratePerSqFt: 4400,
    priceINR: 6450400,
    facing: 'Pool & Garden View',
    image: photos.balcony,
    brochureUrl: brochures[0].url,
    brochureName: brochures[0].fileName,
    highlights: ['B+G+9 Tower', '165 sq ft Wrap Balcony', 'Lift & Lobby CCTV', 'Clubhouse Access'],
    description: 'Premium Tower C unit with an expansive wrap-around balcony extending the living room outdoors, basement parking access, and direct view of the landscaped greens.',
    nearby: heights.nearby,
  },
  {
    id: 'HH-D-1RK',
    project: heights.name,
    title: 'Tower D · 1 RK + 1T (EWS Unit)',
    kind: 'Apartments',
    locationGroup: 'Neora, Patna',
    location: heights.location,
    status: 'Sold',
    areaSqFt: 432,
    dimensions: '431.6 sq ft SBUA · 296 sq ft Carpet',
    ratePerSqFt: 3200,
    priceINR: 1382400,
    facing: 'East Facing',
    image: photos.dusk,
    brochureUrl: brochures[0].url,
    brochureName: brochures[0].fileName,
    highlights: ['G+4 EWS Tower', '44 sq ft Balcony', 'Gated Security', 'Low Maintenance'],
    description: 'Compact starter apartment in Tower D designed for individuals or small households looking for gated community living near Neora and Danapur stations.',
    nearby: heights.nearby,
  },
  {
    id: 'AE-1200',
    project: ahana.name,
    title: 'Ahana Estate · Plot Type D (1,200 sq ft)',
    kind: 'Plots',
    locationGroup: 'Telmar Rd, Karauta',
    location: ahana.location,
    status: 'Available',
    areaSqFt: 1200,
    dimensions: '40 × 30 ft',
    ratePerSqFt: 1350,
    priceINR: 1620000,
    facing: 'East / Park Road',
    image: photos.ahana,
    brochureUrl: brochures[1].url,
    brochureName: brochures[1].fileName,
    highlights: ['Wide Roads', '3 Green Parks', 'Clubhouse & Pool', '24×7 Electricity'],
    description: 'Popular mid-sized residential plot along Telmar Road near the 4-lane Rajgir Corridor, ideal for building a spacious 2–3 bedroom independent home.',
    nearby: ahana.nearby,
    featured: true,
  },
  {
    id: 'AE-1800',
    project: ahana.name,
    title: 'Ahana Estate · Plot Type B (1,800 sq ft)',
    kind: 'Plots',
    locationGroup: 'Telmar Rd, Karauta',
    location: ahana.location,
    status: 'Available',
    areaSqFt: 1800,
    dimensions: '50 × 36 ft',
    ratePerSqFt: 1400,
    priceINR: 2520000,
    facing: 'North-East',
    image: photos.pool,
    brochureUrl: brochures[1].url,
    brochureName: brochures[1].fileName,
    highlights: ['Near Clubhouse', 'CCTV & Gate', 'Street Lighting', 'Temple Zone'],
    description: 'Larger 1,800 sq ft residential plot positioned near internal green pockets and the clubhouse/swimming pool amenity zone.',
    nearby: ahana.nearby,
  },
  {
    id: 'AE-2400',
    project: ahana.name,
    title: 'Ahana Estate · Plot Type A (2,400 sq ft)',
    kind: 'Plots',
    locationGroup: 'Telmar Rd, Karauta',
    location: ahana.location,
    status: 'Booked',
    areaSqFt: 2400,
    dimensions: '48 × 50 ft',
    ratePerSqFt: 1450,
    priceINR: 3480000,
    facing: 'Corner / Main Avenue',
    image: photos.clubhouse,
    brochureUrl: brochures[1].url,
    brochureName: brochures[1].fileName,
    highlights: ['Flagship Size', '4-Lane Corridor Access', 'Gated Boundary', 'Park Proximity'],
    description: 'Our largest residential plot category at Ahana Estate with generous frontage, suitable for a duplex villa or multi-generational residence.',
    nearby: ahana.nearby,
  },
  {
    id: 'EC-1000',
    project: ekma.name,
    title: 'Ekma City · Plot Type E (1,000 sq ft)',
    kind: 'Plots',
    locationGroup: 'Ekma, Saran',
    location: ekma.location,
    status: 'Available',
    areaSqFt: 1000,
    dimensions: '40 × 25 ft',
    ratePerSqFt: 950,
    priceINR: 950000,
    facing: 'East Facing',
    image: photos.ekma,
    brochureUrl: brochures[2].url,
    brochureName: brochures[2].fileName,
    highlights: ['1 km to Station', '30–35 ft Roads', 'Drainage & Lights', 'Boundary Wall'],
    description: 'Entry-level residential plot inside Ekma City’s gated community just 1 km from Ekma Railway Station and Jyoti Central High School.',
    nearby: ekma.nearby,
    featured: true,
  },
  {
    id: 'EC-2200',
    project: ekma.name,
    title: 'Ekma City · Plot Type B (2,200 sq ft)',
    kind: 'Plots',
    locationGroup: 'Ekma, Saran',
    location: ekma.location,
    status: 'Sold',
    areaSqFt: 2200,
    dimensions: '40 × 55 ft',
    ratePerSqFt: 1000,
    priceINR: 2200000,
    facing: 'Main Gate Road',
    image: photos.road,
    brochureUrl: brochures[2].url,
    brochureName: brochures[2].fileName,
    highlights: ['Commercial Zone Front', 'Community Hall', '3 Parks', '24×7 Water'],
    description: 'Expansive plot with strong depth near the Ekma Mashrakh Road commercial strip, planned drainage, and community hall.',
    nearby: ekma.nearby,
  },
  {
    id: 'MB-1200',
    project: mountain.name,
    title: 'Mountain Bliss · Plot Type C (1,200 sq ft)',
    kind: 'Plots',
    locationGroup: 'Rajgir',
    location: mountain.location,
    status: 'Available',
    areaSqFt: 1200,
    dimensions: '40 × 30 ft',
    ratePerSqFt: 1100,
    priceINR: 1320000,
    facing: 'Avenue Facing',
    image: photos.mountain,
    brochureUrl: brochures[3].url,
    brochureName: brochures[3].fileName,
    highlights: ['Near Nalanda Univ.', 'Central Fountain', 'Temple & Parks', 'Internal Roads'],
    description: 'Scenic residential plot along Sarmada–Rajgir Road close to Nalanda University, Rajgir Railway Station, and regional tourism landmarks.',
    nearby: mountain.nearby,
  },
];

export type LeadStatus = 'New' | 'Contacted' | 'Site Visit' | 'Closed';

export type LeadRecord = {
  id: string;
  name: string;
  phone: string;
  project: string;
  source: 'Enquiry Form' | 'Site Visit' | 'Brochure' | 'WhatsApp';
  date: string;
  slot?: string;
  mode?: string;
  status: LeadStatus;
  note: string;
};

export const initialLeads: LeadRecord[] = [
  {
    id: 'LD-1042',
    name: 'Rakesh Kumar',
    phone: '+91 98XXX X4120',
    project: 'Harmony Heights · Tower A',
    source: 'Site Visit',
    date: '05 Jan 2027',
    slot: '10:30 AM – 12:00 PM',
    mode: 'In-Person',
    status: 'Site Visit',
    note: 'Interested in East-facing 3 BHK+2T on 4th–6th floor.',
  },
  {
    id: 'LD-1041',
    name: 'Priya Sinha',
    phone: '+91 94XXX X8812',
    project: 'Ahana Estate · 1,200 sq ft',
    source: 'Enquiry Form',
    date: '03 Jan 2027',
    status: 'Contacted',
    note: 'Requested road width and park-facing plot options.',
  },
  {
    id: 'LD-1040',
    name: 'Amitabh Verma',
    phone: '+91 70XXX X2904',
    project: 'Ekma City · 1,000 sq ft',
    source: 'WhatsApp',
    date: '02 Jan 2027',
    status: 'New',
    note: 'Checking availability near main entrance road.',
  },
  {
    id: 'LD-1039',
    name: 'Sunita Devi',
    phone: '+91 99XXX X6531',
    project: 'Mountain Bliss · 1,200 sq ft',
    source: 'Brochure',
    date: '01 Jan 2027',
    status: 'Closed',
    note: 'Downloaded brochure; requested follow-up next month.',
  },
];

export const areaUnits = [
  { key: 'sqft', label: 'Square Feet (sq ft)', factorToSqFt: 1 },
  { key: 'sqyd', label: 'Square Yard (Gaj)', factorToSqFt: 9 },
  { key: 'sqm', label: 'Square Meter (sq m)', factorToSqFt: 10.7639 },
  { key: 'dismil', label: 'Dismil (Decimal)', factorToSqFt: 435.6 },
  { key: 'katha', label: 'Katha (Patna std.)', factorToSqFt: 1361 },
  { key: 'bigha', label: 'Bigha (20 Katha)', factorToSqFt: 27220 },
  { key: 'acre', label: 'Acre', factorToSqFt: 43560 },
] as const;

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatLakhs(amount: number): string {
  if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(2)} Cr`;
  return `₹${(amount / 100000).toFixed(2)} L`;
}
