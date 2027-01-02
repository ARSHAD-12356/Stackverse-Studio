import { photos } from './dns';
import type { PropertyStatus } from './dns-inventory';

export type PlotUnit = {
  id: string;
  code: string;
  townshipId: 'ahana' | 'ekma' | 'mountain';
  block: string;
  dimensions: string;
  areaSqFt: number;
  facing: string;
  corner: boolean;
  parkFacing: boolean;
  ratePerSqFt: number;
  status: PropertyStatus;
  row: number;
  col: number;
};

export type TownshipLayout = {
  id: 'ahana' | 'ekma' | 'mountain';
  name: string;
  location: string;
  roadLabel: string;
  amenityLabel: string;
  note: string;
  rateBase: number;
  plots: PlotUnit[];
};

function makePlots(
  townshipId: 'ahana' | 'ekma' | 'mountain',
  prefix: string,
  rateBase: number,
  sizes: { dim: string; sqft: number }[]
): PlotUnit[] {
  const statuses: PropertyStatus[] = [
    'Available', 'Available', 'Booked', 'Available', 'Sold', 'Available',
    'Available', 'Sold', 'Available', 'Booked', 'Available', 'Available',
    'Booked', 'Available', 'Available', 'Sold', 'Available', 'Available',
    'Available', 'Booked', 'Sold', 'Available', 'Available', 'Available',
  ];
  const facings = ['East', 'North-East', 'West', 'North', 'South-East', 'East'];
  const items: PlotUnit[] = [];
  let idx = 0;
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 6; col++) {
      const size = sizes[(row + col) % sizes.length];
      const block = row < 2 ? 'A' : 'B';
      const num = 101 + row * 10 + col;
      const corner = col === 0 || col === 5;
      const parkFacing = row === 1 || row === 2;
      const plcBonus = (corner ? 75 : 0) + (parkFacing ? 50 : 0);
      items.push({
        id: `${prefix}-${block}${num}`,
        code: `${block}-${num}`,
        townshipId,
        block: `Block ${block}`,
        dimensions: size.dim,
        areaSqFt: size.sqft,
        facing: facings[(row * 2 + col) % facings.length],
        corner,
        parkFacing,
        ratePerSqFt: rateBase + plcBonus,
        status: statuses[idx % statuses.length],
        row,
        col,
      });
      idx++;
    }
  }
  return items;
}

export const initialTownships: TownshipLayout[] = [
  {
    id: 'ahana',
    name: 'Ahana Estate',
    location: 'Telmar Road, near Karauta, Patna',
    roadLabel: '40 ft Main Boulevard · Rajgir Corridor Entry',
    amenityLabel: 'Central Green Park · Clubhouse · Pool',
    note: 'Interactive layout preview using authentic brochure plot sizes (1,000–2,400 sq ft). Exact plot numbers & availability are simulated sample data.',
    rateBase: 1350,
    plots: makePlots('ahana', 'AE', 1350, [
      { dim: '40 × 25 ft', sqft: 1000 },
      { dim: '40 × 30 ft', sqft: 1200 },
      { dim: '50 × 30 ft', sqft: 1500 },
      { dim: '50 × 36 ft', sqft: 1800 },
      { dim: '48 × 50 ft', sqft: 2400 },
    ]),
  },
  {
    id: 'ekma',
    name: 'Ekma City',
    location: 'Ekma Mashrakh Road, Ekma (Saran)',
    roadLabel: '35 ft Main Gate Avenue · Commercial Strip Front',
    amenityLabel: 'Community Hall · 3 Landscaped Parks',
    note: 'Interactive layout preview using authentic brochure plot sizes (1,000–2,400 sq ft). Statuses & sample rates are simulated for demo.',
    rateBase: 950,
    plots: makePlots('ekma', 'EC', 950, [
      { dim: '40 × 25 ft', sqft: 1000 },
      { dim: '40 × 30 ft', sqft: 1200 },
      { dim: '40 × 45 ft', sqft: 1800 },
      { dim: '40 × 55 ft', sqft: 2200 },
      { dim: '40 × 60 ft', sqft: 2400 },
    ]),
  },
  {
    id: 'mountain',
    name: 'Mountain Bliss',
    location: 'Sarmada–Rajgir Road, Rajgir',
    roadLabel: 'Palm-Lined Entry Avenue · Sarmada–Rajgir Rd',
    amenityLabel: 'Central Fountain · Temple · Green Parks',
    note: 'Interactive layout preview using authentic brochure plot sizes (600–3,000 sq ft). Exact plot status & pricing are sample demo data.',
    rateBase: 1100,
    plots: makePlots('mountain', 'MB', 1100, [
      { dim: '30 × 20 ft', sqft: 600 },
      { dim: '30 × 30 ft', sqft: 900 },
      { dim: '40 × 30 ft', sqft: 1200 },
      { dim: '45 × 40 ft', sqft: 1800 },
      { dim: '60 × 40 ft', sqft: 2400 },
      { dim: '60 × 50 ft', sqft: 3000 },
    ]),
  },
];

export const masterPlanZones = [
  {
    id: 'tower-a',
    label: 'Tower A',
    kind: 'Residential · G+9',
    x: 16,
    y: 44,
    summary: '3 BHK + 2T apartments with 1,323.4 sq ft SBUA, 927 sq ft carpet area, and 123 sq ft private balcony facing central greens.',
    specs: ['G+9 Floors', '3 BHK + 2T', '6 Flats / Floor', 'EV Provision'],
  },
  {
    id: 'tower-b',
    label: 'Tower B',
    kind: 'Residential · G+9',
    x: 42,
    y: 35,
    summary: 'Spacious 3 BHK + 3T corner apartments ranging from 1,405.3 to 1,489.8 sq ft SBUA with open-concept living and dining.',
    specs: ['G+9 Floors', '3 BHK + 3T', '8 Flats / Floor', 'DG Backup 500W'],
  },
  {
    id: 'tower-c',
    label: 'Tower C',
    kind: 'Residential · B+G+9',
    x: 72,
    y: 32,
    summary: 'Basement parking + G+9 tower offering 3 BHK + 3T layouts (1,402.7–1,466.4 sq ft SBUA) with wrap-around balconies up to 165 sq ft.',
    specs: ['B+G+9 Floors', '3 BHK + 3T', '165 sq ft Balcony', 'Basement Parking'],
  },
  {
    id: 'tower-d',
    label: 'Tower D (EWS)',
    kind: 'EWS Homes · G+4',
    x: 90,
    y: 36,
    summary: 'Compact 1 RK + 1T apartments (431.6 sq ft SBUA, 296 sq ft carpet, 44 sq ft balcony) inside the secured gated perimeter.',
    specs: ['G+4 Floors', '1 RK + 1T', '431.6 sq ft SBUA', 'Gated Access'],
  },
  {
    id: 'courtyard',
    label: 'Central Courtyard & Pool',
    kind: 'Amenities Core',
    x: 36,
    y: 66,
    summary: 'Landscaped floral pathways linking the residential towers with a swimming pool, sun deck, kids’ play zone, yoga space & fountain.',
    specs: ['Swimming Pool', 'Floral Pathways', 'Yoga Zone', 'Open-Air Theatre'],
  },
  {
    id: 'gate',
    label: 'Main Gate & Security',
    kind: 'Access Control',
    x: 62,
    y: 78,
    summary: 'Secured entry driveway with 24×7 CCTV surveillance covering parking lanes, ground-floor lobbies, and lift cars plus flat intercom.',
    specs: ['24×7 CCTV', 'Intercom Link', 'Wide Roads', 'Ample Parking'],
  },
] as const;

export type FacilityCategory = 'All' | 'Transit' | 'Healthcare' | 'Education' | 'Landmarks';

export type NearbyFacility = {
  project: string;
  name: string;
  category: Exclude<FacilityCategory, 'All'>;
  distance: string;
  note: string;
};

export const verifiedFacilities: NearbyFacility[] = [
  { project: 'Harmony Heights', name: 'Neora Railway Station', category: 'Transit', distance: '5 min', note: 'Local & regional rail access' },
  { project: 'Harmony Heights', name: 'Danapur Railway Station', category: 'Transit', distance: '8 min', note: 'Major Patna rail junction' },
  { project: 'Harmony Heights', name: 'Bihta Airport', category: 'Transit', distance: '10 min', note: 'Upcoming aviation hub' },
  { project: 'Harmony Heights', name: 'AIIMS Patna', category: 'Healthcare', distance: '10 min', note: 'Tertiary medical institute' },
  { project: 'Ahana Estate', name: 'Krrish White Bricks LLP', category: 'Landmarks', distance: '1 min', note: 'Immediate Telmar Rd landmark' },
  { project: 'Ahana Estate', name: 'Jagdamba Chowk', category: 'Landmarks', distance: '5 min', note: 'Market & highway connector' },
  { project: 'Ahana Estate', name: 'Karauta Railway Station', category: 'Transit', distance: '6 min', note: 'Direct rail link near Patna' },
  { project: 'Ahana Estate', name: 'Rural Teacher Training School', category: 'Education', distance: '15 min', note: 'Regional education campus' },
  { project: 'Ahana Estate', name: 'RSS Chowk', category: 'Landmarks', distance: '20 min', note: 'Patna–Bakhtiyarpur road hub' },
  { project: 'Ekma City', name: 'Ekma Railway Station', category: 'Transit', distance: '1 km', note: 'Walking / short e-rickshaw ride' },
  { project: 'Ekma City', name: 'Jyoti Central High School', category: 'Education', distance: '1 km', note: 'Established local school' },
  { project: 'Ekma City', name: 'Ramadhar Singh B.Ed. College', category: 'Education', distance: '2.5 km', note: 'Higher education institute' },
  { project: 'Mountain Bliss', name: 'Nalanda University', category: 'Education', distance: 'Nearby', note: 'International university campus' },
  { project: 'Mountain Bliss', name: 'Rajgir Railway Station', category: 'Transit', distance: 'Nearby', note: 'Rail connectivity to Patna/Gaya' },
  { project: 'Mountain Bliss', name: 'Gov. ITI College', category: 'Education', distance: 'Nearby', note: 'Technical institute' },
  { project: 'Mountain Bliss', name: 'Film City & Int. Cricket Stadium', category: 'Landmarks', distance: 'Nearby', note: 'Major Rajgir growth corridor' },
];

export const tourChapters = [
  {
    id: 'highlight-2',
    badge: '01 · Highlight Video 2',
    title: 'Township Plot Avenue Flythrough',
    subtitle: 'Numbered plot layout, palm-lined boulevard & gate approach',
    description: 'Aerial 3D walkthrough showcasing organized plot blocks, wide avenues, green buffers, and vehicular flow across the plotted development.',
    src: '/media/highlight-2.mp4',
    poster: '/media/highlight-2.webp',
  },
  {
    id: 'mountain-tour',
    badge: '02 · Site Tour',
    title: 'Mountain Bliss Development Walkthrough',
    subtitle: 'Sarmada–Rajgir Road · Parks & Internal Roads',
    description: 'Step through the entrance, landscaped park strips, and internal road grid connecting residential plot clusters along the Rajgir corridor.',
    src: '/media/mountain-tour.mp4',
    poster: photos.film.src,
  },
  {
    id: 'highlight',
    badge: '03 · Highlight Video',
    title: 'Connectivity & Growth Corridor Film',
    subtitle: 'Patna · Bihta · Regional Highway Access',
    description: 'Cinematic introduction to the highways, emerging infrastructure, and residential destinations around DNS Homes developments.',
    src: '/media/highlight.mp4',
    poster: photos.road.src,
  },
] as const;

export const analyticsMonthly = [
  { month: 'Aug', enquiries: 24, visits: 11 },
  { month: 'Sep', enquiries: 38, visits: 17 },
  { month: 'Oct', enquiries: 52, visits: 24 },
  { month: 'Nov', enquiries: 46, visits: 21 },
  { month: 'Dec', enquiries: 63, visits: 29 },
  { month: 'Jan', enquiries: 58, visits: 26 },
] as const;

export const analyticsByProject = [
  { project: 'Harmony Heights', share: 38, leads: 107 },
  { project: 'Ahana Estate', share: 31, leads: 87 },
  { project: 'Ekma City', share: 18, leads: 51 },
  { project: 'Mountain Bliss', share: 13, leads: 36 },
] as const;

export type CrmFollowUp = {
  id: string;
  name: string;
  phone: string;
  project: string;
  source: 'Enquiry Form' | 'Site Visit' | 'Plot Map' | 'Brochure' | 'WhatsApp';
  stage: 'New' | 'Contacted' | 'Site Visit' | 'Negotiation' | 'Closed';
  nextFollowUp: string;
  note: string;
};

export const initialFollowUps: CrmFollowUp[] = [
  {
    id: 'CRM-301',
    name: 'Manish Tiwari',
    phone: '+91 98XXX X7201',
    project: 'Harmony Heights · Tower B',
    source: 'Site Visit',
    stage: 'Negotiation',
    nextFollowUp: '03 Jan 2027',
    note: 'Liked 3 BHK+3T corner layout; reviewing payment schedule.',
  },
  {
    id: 'CRM-302',
    name: 'Neha Singh',
    phone: '+91 91XXX X5510',
    project: 'Ahana Estate · Block A (A-104)',
    source: 'Plot Map',
    stage: 'Site Visit',
    nextFollowUp: '04 Jan 2027',
    note: 'Selected park-facing plot on interactive map; weekend visit.',
  },
  {
    id: 'CRM-303',
    name: 'Vikash Prasad',
    phone: '+91 82XXX X1988',
    project: 'Mountain Bliss · 1,200 sq ft',
    source: 'WhatsApp',
    stage: 'Contacted',
    nextFollowUp: '05 Jan 2027',
    note: 'Requested Rajgir station distance & brochure PDF.',
  },
  {
    id: 'CRM-304',
    name: 'Kavita Kumari',
    phone: '+91 77XXX X4302',
    project: 'Ekma City · 1,000 sq ft',
    source: 'Enquiry Form',
    stage: 'New',
    nextFollowUp: '03 Jan 2027',
    note: 'Looking for starter plot near Ekma station.',
  },
];
