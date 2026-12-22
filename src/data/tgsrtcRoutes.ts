import { StopNode, TELANGANA_STOPS } from './telanganaStops';

export type { StopNode };

export type RouteDataSource = 'community_gtfs_sample' | 'statewide_sample';

export interface TripStop {
  stopId: string;
  time: string; // HH:MM 24h
}

export type ServiceType =
  | 'Palle Velugu'
  | 'City Ordinary'
  | 'Metro Express'
  | 'Metro Deluxe'
  | 'Pushpak'
  | 'Express'
  | 'Super Luxury'
  | 'Indra AC'
  | 'Rajadhani'
  | 'Garuda Plus'
  | 'Lahari';

export interface ServiceTypeInfo {
  label: ServiceType;
  shortDesc: string;
  accentColor: string;
  isAc: boolean;
  freeForWomenMahalakshmi: boolean;
  group: 'rural' | 'city' | 'airport' | 'express' | 'luxury' | 'ac';
}

export const SERVICE_TYPE_ORDER: ServiceType[] = [
  'Palle Velugu',
  'City Ordinary',
  'Metro Express',
  'Metro Deluxe',
  'Pushpak',
  'Express',
  'Super Luxury',
  'Indra AC',
  'Rajadhani',
  'Garuda Plus',
  'Lahari',
];

export const SERVICE_TYPE_INFO: Record<ServiceType, ServiceTypeInfo> = {
  'Palle Velugu': {
    label: 'Palle Velugu',
    shortDesc: 'Rural non-AC · Connects villages & mandals',
    accentColor: '#0F766E',
    isAc: false,
    freeForWomenMahalakshmi: true,
    group: 'rural',
  },
  'City Ordinary': {
    label: 'City Ordinary',
    shortDesc: 'Urban non-AC · All city stops',
    accentColor: '#047857',
    isAc: false,
    freeForWomenMahalakshmi: true,
    group: 'city',
  },
  'Metro Express': {
    label: 'Metro Express',
    shortDesc: 'Fast city non-AC · Limited urban stops',
    accentColor: '#0369A1',
    isAc: false,
    freeForWomenMahalakshmi: true,
    group: 'city',
  },
  'Metro Deluxe': {
    label: 'Metro Deluxe',
    shortDesc: 'Cushioned city non-AC · Major junctions',
    accentColor: '#1D4ED8',
    isAc: false,
    freeForWomenMahalakshmi: false,
    group: 'city',
  },
  Pushpak: {
    label: 'Pushpak',
    shortDesc: 'RGIA Airport Liner AC · Luggage racks',
    accentColor: '#0E7490',
    isAc: true,
    freeForWomenMahalakshmi: false,
    group: 'airport',
  },
  Express: {
    label: 'Express',
    shortDesc: 'Intercity non-AC · Fast town-to-town',
    accentColor: '#B45309',
    isAc: false,
    freeForWomenMahalakshmi: true,
    group: 'express',
  },
  'Super Luxury': {
    label: 'Super Luxury',
    shortDesc: 'Non-AC pushback · Long-distance highways',
    accentColor: '#7C2D12',
    isAc: false,
    freeForWomenMahalakshmi: false,
    group: 'luxury',
  },
  'Indra AC': {
    label: 'Indra AC',
    shortDesc: 'AC semi-luxury · Major district corridors',
    accentColor: '#4338CA',
    isAc: true,
    freeForWomenMahalakshmi: false,
    group: 'ac',
  },
  Rajadhani: {
    label: 'Rajadhani',
    shortDesc: 'AC highway express · Capital connectors',
    accentColor: '#6D28D9',
    isAc: true,
    freeForWomenMahalakshmi: false,
    group: 'ac',
  },
  'Garuda Plus': {
    label: 'Garuda Plus',
    shortDesc: 'Multi-axle AC · Premium long haul',
    accentColor: '#334155',
    isAc: true,
    freeForWomenMahalakshmi: false,
    group: 'ac',
  },
  Lahari: {
    label: 'Lahari',
    shortDesc: 'AC Sleeper / Semi-Sleeper · Overnight routes',
    accentColor: '#BE123C',
    isAc: true,
    freeForWomenMahalakshmi: false,
    group: 'ac',
  },
};

export interface BusTrip {
  tripId: string;
  routeNumber: string;
  serviceType: ServiceType;
  directionLabel: string;
  busCode: string;
  stops: TripStop[];
}

export interface RouteMeta {
  routeNumber: string;
  name: string;
  corridor: string;
  serviceType: BusTrip['serviceType'];
  colorHex: string;
  description: string;
  dataSource: RouteDataSource;
}

export interface TransitDataset {
  label: string;
  stops: StopNode[];
  routesMeta: Record<string, RouteMeta>;
  trips: BusTrip[];
}

export const BUILTIN_ROUTES_META: Record<string, RouteMeta> = {
  // 8 Core Community GTFS Sample Routes
  K121: { routeNumber: 'K121', name: 'Kondareddypally – MGBS', corridor: 'Srisailam Hwy · Nagarkurnool – Hyderabad', serviceType: 'Palle Velugu', colorHex: '#0F766E', description: 'Direct service from Kondareddypally, Veldanda, Kalwakurthy, Amangal, and Kadthal to MGBS.', dataSource: 'community_gtfs_sample' },
  K123: { routeNumber: 'K123', name: 'Achampet – Kalwakurthy – MGBS', corridor: 'Srisailam Hwy · Achampet – MGBS', serviceType: 'Express', colorHex: '#0369A1', description: 'Connects Achampet, Kalwakurthy, Amangal, and Pahadi Shareef to MGBS.', dataSource: 'community_gtfs_sample' },
  MPT3: { routeNumber: 'MPT3', name: 'MGBS – Yadagirigutta', corridor: 'Warangal Hwy · NH163', serviceType: 'Express', colorHex: '#B45309', description: 'MGBS via Amberpet, Uppal, Ghatkesar, Bibinagar, and Bhongir to Yadagirigutta.', dataSource: 'community_gtfs_sample' },
  H008: { routeNumber: 'H008', name: 'MGBS – JBS – Yadagirigutta', corridor: 'Secunderabad – Bhongir – Yadagirigutta', serviceType: 'Super Luxury', colorHex: '#4338CA', description: 'Connects MGBS and Secunderabad JBS through Uppal and Bhongir to Yadagirigutta.', dataSource: 'community_gtfs_sample' },
  '532': { routeNumber: '532', name: 'Kondareddypally (Keshampet) / Amangal – Shamshabad – Afzalgunj', corridor: 'Keshampet – Shamshabad – Afzalgunj & Srisailam Hwy', serviceType: 'City Ordinary', colorHex: '#047857', description: 'Serves Kondareddypally (Keshampet), Keshampet, Peddashapur, Shamshabad, Aramghar, Zoo Park, and Afzalgunj, plus Amangal/Kondapreddypally corridor trips.', dataSource: 'community_gtfs_sample' },
  '532K': { routeNumber: '532K', name: 'Kalwakurthy – Afzalgunj', corridor: 'Kalwakurthy – Amangal – Afzalgunj', serviceType: 'Express', colorHex: '#1D4ED8', description: 'Links Kalwakurthy, Amangal, Kadthal, and Tukkuguda to Afzalgunj.', dataSource: 'community_gtfs_sample' },
  '532MZ': { routeNumber: '532MZ', name: 'Amangal / Maheshwaram – MGBS', corridor: 'Maheshwaram – Afzalgunj – MGBS', serviceType: 'City Ordinary', colorHex: '#7C2D12', description: 'Connects Amangal, Maheshwaram Gate, and Afzalgunj through to MGBS.', dataSource: 'community_gtfs_sample' },
  NGT1: { routeNumber: 'NGT1', name: 'MGBS – Nalgonda', corridor: 'Vijayawada Hwy · NH65', serviceType: 'Express', colorHex: '#6D28D9', description: 'MGBS via Dilsukhnagar, LB Nagar, Hayathnagar, Pedda Amberpet, Choutuppal, and Narkatpally to Nalgonda.', dataSource: 'community_gtfs_sample' },

  // Hyderabad City Local Connectors (Authentic TGSRTC Route Numbers)
  '219': { routeNumber: '219', name: 'Secunderabad JBS – KPHB – Miyapur – Patancheru', corridor: 'NH65 North-West City Corridor', serviceType: 'Metro Express', colorHex: '#0F766E', description: 'High-frequency Metro Express linking JBS, Bowenpally, Kukatpally, Miyapur, Lingampally, and Patancheru.', dataSource: 'statewide_sample' },
  '225L': { routeNumber: '225L', name: 'Lingampally – Ameerpet – Koti – LB Nagar', corridor: 'North-West to South-East Cross-City', serviceType: 'Metro Express', colorHex: '#0369A1', description: 'Iconic cross-town Metro Express linking Lingampally, Miyapur, KPHB, SR Nagar, Ameerpet, Panjagutta, Lakdikapul, Koti, Dilsukhnagar, and LB Nagar.', dataSource: 'statewide_sample' },
  '90L': { routeNumber: '90L', name: 'Secunderabad JBS – Tarnaka – Uppal – LB Nagar', corridor: 'East Ring Road City Corridor', serviceType: 'Metro Express', colorHex: '#0E7490', description: 'Connects JBS, Tarnaka, Habsiguda, Uppal, Nagole, and LB Nagar.', dataSource: 'statewide_sample' },
  '107J': { routeNumber: '107J', name: 'Secunderabad JBS – Amberpet – Dilsukhnagar – LB Nagar', corridor: 'Central-East Inner City Corridor', serviceType: 'Metro Express', colorHex: '#0369A1', description: 'Links JBS, Amberpet, Dilsukhnagar, and LB Nagar.', dataSource: 'statewide_sample' },
  '156': { routeNumber: '156', name: 'Hayathnagar – LB Nagar – Koti – Tolichowki – Gachibowli', corridor: 'East-West Long City Corridor', serviceType: 'Metro Express', colorHex: '#0F766E', description: 'Long cross-city Metro Express connecting Hayathnagar, Vanasthalipuram, LB Nagar, Dilsukhnagar, Koti, Nampally, Lakdikapul, Tolichowki, and Gachibowli.', dataSource: 'statewide_sample' },
  '49M': { routeNumber: '49M', name: 'Secunderabad JBS – Paradise – Panjagutta – Mehdipatnam', corridor: 'Central Business Corridor', serviceType: 'Metro Deluxe', colorHex: '#1D4ED8', description: 'Comfortable Metro Deluxe linking JBS, Paradise, Begumpet, Panjagutta, and Mehdipatnam.', dataSource: 'statewide_sample' },
  '216': { routeNumber: '216', name: 'BHEL / Lingampally – Gachibowli – Tolichowki – Mehdipatnam', corridor: 'IT Corridor – Mehdipatnam', serviceType: 'Metro Deluxe', colorHex: '#1D4ED8', description: 'Serves Lingampally, Gachibowli, Tolichowki, and Mehdipatnam.', dataSource: 'statewide_sample' },
  '113I': { routeNumber: '113I', name: 'Mehdipatnam – Lakdikapul – Amberpet – Ramanthapur – Uppal', corridor: 'Inner City Cross-Link', serviceType: 'Metro Deluxe', colorHex: '#1D4ED8', description: 'Links Mehdipatnam, Lakdikapul, Amberpet, Ramanthapur, and Uppal.', dataSource: 'statewide_sample' },
  '113M': { routeNumber: '113M', name: 'Gachibowli – Mehdipatnam – LB Nagar – Uppal', corridor: 'Inner City Cross Corridor', serviceType: 'Metro Express', colorHex: '#0369A1', description: 'Links IT corridor, Mehdipatnam, Dilsukhnagar, LB Nagar, and Uppal.', dataSource: 'statewide_sample' },
  '5K': { routeNumber: '5K', name: 'Secunderabad JBS – Lakdikapul – Mehdipatnam', corridor: 'Tank Bund – Central Corridor', serviceType: 'City Ordinary', colorHex: '#047857', description: 'Links JBS, Paradise, Lakdikapul, and Mehdipatnam via central Hyderabad.', dataSource: 'statewide_sample' },
  '280': { routeNumber: '280', name: 'Secunderabad JBS – Uppal – Pocharam – Ghatkesar', corridor: 'Warangal Hwy City Feeder', serviceType: 'City Ordinary', colorHex: '#047857', description: 'Connects JBS, Tarnaka, Habsiguda, Uppal, Pocharam, and Ghatkesar.', dataSource: 'statewide_sample' },
  '299': { routeNumber: '299', name: 'Hayathnagar – LB Nagar – Dilsukhnagar – Koti – MGBS', corridor: 'NH65 East City Ordinary', serviceType: 'City Ordinary', colorHex: '#047857', description: 'High-frequency ordinary linking Hayathnagar, Vanasthalipuram, LB Nagar, Dilsukhnagar, Koti, and MGBS.', dataSource: 'statewide_sample' },
  '10H': { routeNumber: '10H', name: 'Secunderabad JBS – Panjagutta – Shamshabad', corridor: 'Central – Airport Corridor', serviceType: 'Metro Express', colorHex: '#334155', description: 'Links JBS, Ameerpet, Mehdipatnam, Aramghar, and Shamshabad.', dataSource: 'statewide_sample' },
  '290U': { routeNumber: '290U', name: 'MGBS – Uppal – LB Nagar – Abdullapurmet', corridor: 'East Hyderabad Outer Corridor', serviceType: 'City Ordinary', colorHex: '#047857', description: 'Links MGBS, Amberpet, Ramanthapur, Uppal, Nagole, LB Nagar, Pedda Amberpet, and Abdullapurmet.', dataSource: 'statewide_sample' },
  '251': { routeNumber: '251', name: 'Secunderabad JBS – ECIL – Alwal – Shamirpet', corridor: 'North-East Suburbs', serviceType: 'City Ordinary', colorHex: '#4338CA', description: 'Connects JBS, Tarnaka, Habsiguda, ECIL, Alwal, and Shamirpet.', dataSource: 'statewide_sample' },
  '252N': { routeNumber: '252N', name: 'Shamshabad – Aramghar – Nehru Zoological Park – Afzalgunj', corridor: 'NH44 – Zoo Park – Afzalgunj', serviceType: 'City Ordinary', colorHex: '#0F766E', description: 'Direct city service linking Shamshabad, Aramghar, Nehru Zoological Park, Bahadurpura, Afzalgunj, and MGBS.', dataSource: 'statewide_sample' },
  '251A': { routeNumber: '251A', name: 'Shamshabad – Nehru Zoological Park – Bahadurpura – MGBS', corridor: 'Airport – Zoo Park – MGBS', serviceType: 'Metro Express', colorHex: '#0369A1', description: 'Frequent service via Aramghar, Nehru Zoological Park, Bahadurpura, Charminar, Afzalgunj, and MGBS.', dataSource: 'statewide_sample' },
  '251V': { routeNumber: '251V', name: 'Kacharam – Vardhaman College – Shamshabad – Mehdipatnam', corridor: 'Shamshabad – Kacharam Campus Link', serviceType: 'City Ordinary', colorHex: '#0F766E', description: 'Direct TGSRTC corridor linking Kacharam, Vardhaman College of Engineering, Sultanpally X Roads, Narkhoda, Rallaguda, Shamshabad, Aramghar, and Mehdipatnam.', dataSource: 'statewide_sample' },
  '300': { routeNumber: '300', name: 'Mehdipatnam – Aramghar – Chandrayangutta – LB Nagar – Uppal', corridor: 'South-East Ring Road Corridor', serviceType: 'Metro Express', colorHex: '#0E7490', description: 'Major cross-city corridor connecting Mehdipatnam, Attapur, Aramghar, Chandrayangutta, Santoshnagar, LB Nagar, Nagole, and Uppal.', dataSource: 'statewide_sample' },
  '229': { routeNumber: '229', name: 'MGBS – Charminar – Falaknuma – JBS', corridor: 'Old City – Secunderabad Link', serviceType: 'City Ordinary', colorHex: '#7C2D12', description: 'Connects Old City stops, Chandrayangutta, Santoshnagar, Dilsukhnagar, and JBS.', dataSource: 'statewide_sample' },

  // Pushpak AC Airport Liner Services (Official Route Codes)
  AJ: { routeNumber: 'AJ', name: 'Miyapur – KPHB – Gachibowli – RGIA Shamshabad', corridor: 'Pushpak Airport Liner · IT Corridor', serviceType: 'Pushpak', colorHex: '#0E7490', description: '24/7 AC airport liner from Miyapur X Roads via Kukatpally and Gachibowli to Shamshabad RGIA.', dataSource: 'statewide_sample' },
  AL: { routeNumber: 'AL', name: 'Secunderabad JBS – Uppal – LB Nagar – RGIA Shamshabad', corridor: 'Pushpak Airport Liner · East Hyderabad', serviceType: 'Pushpak', colorHex: '#0E7490', description: 'AC airport liner linking JBS, Tarnaka, Uppal, Nagole, LB Nagar, and Pahadi Shareef to Shamshabad.', dataSource: 'statewide_sample' },
  AC: { routeNumber: 'AC', name: 'Secunderabad JBS – Begumpet – Mehdipatnam – RGIA', corridor: 'Pushpak Airport Liner · Central-West', serviceType: 'Pushpak', colorHex: '#0E7490', description: 'AC airport liner linking JBS, Begumpet, Panjagutta, Mehdipatnam, and Aramghar to Shamshabad.', dataSource: 'statewide_sample' },
  AA: { routeNumber: 'AA', name: 'Secunderabad JBS – Nampally – Afzalgunj – RGIA', corridor: 'Pushpak Airport Liner · Central Old City', serviceType: 'Pushpak', colorHex: '#0E7490', description: 'AC airport liner linking JBS, Paradise, Nampally, Afzalgunj, MGBS, and Aramghar to Shamshabad.', dataSource: 'statewide_sample' },

  // Statewide Inter-District & Local Mandal Routes
  SLM1: { routeNumber: 'SLM1', name: 'Srisailam – Achampet – MGBS', corridor: 'Nallamala Forest & Temple Hwy', serviceType: 'Express', colorHex: '#0F766E', description: 'Connects Srisailam, Amrabad, Mannanur, Achampet, Uppununthala, and Kalwakurthy to MGBS.', dataSource: 'statewide_sample' },
  VNG1: { routeNumber: 'VNG1', name: 'Charakonda – Vangoor – Kalwakurthy – Nagarkurnool', corridor: 'Nagarkurnool Local Mandal Link', serviceType: 'Palle Velugu', colorHex: '#047857', description: 'Connects Charakonda, Vangoor, Rachalapally, Veldanda, Kalwakurthy, Telkapally, Tadoor, and Nagarkurnool.', dataSource: 'statewide_sample' },
  KLP1: { routeNumber: 'KLP1', name: 'Kollapur – Nagarkurnool – Jadcherla – MGBS', corridor: 'South Nagarkurnool – Hyderabad', serviceType: 'Express', colorHex: '#0369A1', description: 'Connects Kollapur, Lingal, Telkapally, Nagarkurnool, Bijinapally, Thimmajipet, Jadcherla, and Shamshabad to MGBS.', dataSource: 'statewide_sample' },
  KLP2: { routeNumber: 'KLP2', name: 'Kollapur – Pentlavelli – Balmoor – Achampet – Kalwakurthy', corridor: 'Nallamala Village Feeder', serviceType: 'Palle Velugu', colorHex: '#0D9488', description: 'Connects Kollapur, Pentlavelli, Lingal, Balmoor, Achampet, Uppununthala, and Kalwakurthy.', dataSource: 'statewide_sample' },
  KDK1: { routeNumber: 'KDK1', name: 'Kandukur – Maheshwaram – Shamshabad – MGBS', corridor: 'South Ranga Reddy Local Link', serviceType: 'Palle Velugu', colorHex: '#6D28D9', description: 'Links Kandukur, Maheshwaram Gate, Tukkuguda, and Shamshabad to MGBS.', dataSource: 'statewide_sample' },
  SGR1: { routeNumber: 'SGR1', name: 'MGBS – Ibrahimpatnam – Manchal – Devarakonda – Sagar', corridor: 'Nagarjuna Sagar Hwy', serviceType: 'Express', colorHex: '#4338CA', description: 'Connects MGBS, Dilsukhnagar, LB Nagar, Adibatla, Ibrahimpatnam, Manchal, Yacharam, Chintapally, Mallepally, Devarakonda, and Nagarjuna Sagar.', dataSource: 'statewide_sample' },
  MBN1: { routeNumber: 'MBN1', name: 'MGBS – Shadnagar – Mahabubnagar – Gadwal – Alampur', corridor: 'NH44 South Corridor', serviceType: 'Super Luxury', colorHex: '#B45309', description: 'Connects MGBS, Aramghar, Shamshabad, Kothur, Nandigama, Shadnagar, Jadcherla, Mahabubnagar, Wanaparthy, Gadwal, and Alampur.', dataSource: 'statewide_sample' },
  MBN2: { routeNumber: 'MBN2', name: 'Mahabubnagar – Kalwakurthy – Devarakonda – Nalgonda – Miryalaguda', corridor: 'South Telangana Cross-Corridor', serviceType: 'Express', colorHex: '#047857', description: 'Direct cross-corridor linking Mahabubnagar, Jadcherla, Kalwakurthy, Vangoor, Charakonda, Devarakonda, Mallepally, Nalgonda, and Miryalaguda.', dataSource: 'statewide_sample' },
  GDW1: { routeNumber: 'GDW1', name: 'Mahabubnagar – Atmakur – Gadwal – Ieeja – Alampur', corridor: 'Jogulamba Gadwal Local Link', serviceType: 'Palle Velugu', colorHex: '#7C2D12', description: 'Links Mahabubnagar, Devarkadra, Atmakur, Gadwal, Ieeja, and Alampur.', dataSource: 'statewide_sample' },
  NRP1: { routeNumber: 'NRP1', name: 'Mahabubnagar – Narayanpet – Kosgi – Vikarabad', corridor: 'West Palamuru Corridor', serviceType: 'Palle Velugu', colorHex: '#BE123C', description: 'Links Mahabubnagar, Devarkadra, Makthal, Narayanpet, Kosgi, and Vikarabad.', dataSource: 'statewide_sample' },
  VKB1: { routeNumber: 'VKB1', name: 'MGBS – Chevella – Vikarabad – Dharur – Tandur', corridor: 'Ananthagiri Corridor', serviceType: 'Express', colorHex: '#047857', description: 'Connects MGBS, Mehdipatnam, Moinabad, Chevella, Vikarabad, Dharur, and Tandur.', dataSource: 'statewide_sample' },
  VKB2: { routeNumber: 'VKB2', name: 'MGBS – Parigi – Kodangal – Narayanpet', corridor: 'South-West Ranga Reddy – Narayanpet', serviceType: 'Express', colorHex: '#0E7490', description: 'Connects MGBS via Chevella, Parigi, and Kodangal to Narayanpet.', dataSource: 'statewide_sample' },
  SGD1: { routeNumber: 'SGD1', name: 'MGBS – Patancheru – Sangareddy – Zaheerabad', corridor: 'NH65 West Corridor', serviceType: 'Express', colorHex: '#0E7490', description: 'Connects MGBS, Patancheru, Sangareddy, Sadasivpet, and Zaheerabad.', dataSource: 'statewide_sample' },
  MDK1: { routeNumber: 'MDK1', name: 'Secunderabad JBS – Medak – Narsapur – Patancheru', corridor: 'Medak – Sangareddy Ring', serviceType: 'Express', colorHex: '#6D28D9', description: 'Connects JBS, Medchal, Toopran, Chegunta, Ramayampet, Medak, Narsapur, and Patancheru.', dataSource: 'statewide_sample' },
  NRK1: { routeNumber: 'NRK1', name: 'Sangareddy – Jogipet – Narayankhed – Kamareddy', corridor: 'North Sangareddy – Kamareddy', serviceType: 'Palle Velugu', colorHex: '#1D4ED8', description: 'Connects Sangareddy, Jogipet, Narayankhed, Banswada, Yellareddy, and Kamareddy.', dataSource: 'statewide_sample' },
  SHK1: { routeNumber: 'SHK1', name: 'BHEL / Lingampally – Shankarpally – Vikarabad', corridor: 'West Suburban Link', serviceType: 'Palle Velugu', colorHex: '#0F766E', description: 'Connects Lingampally, Shankarpally, and Vikarabad.', dataSource: 'statewide_sample' },
  YDR1: { routeNumber: 'YDR1', name: 'MGBS – Pochampally – Valigonda – Mothkur – Yadagirigutta', corridor: 'Yadadri Rural Loop', serviceType: 'Palle Velugu', colorHex: '#B45309', description: 'Connects MGBS, Dilsukhnagar, LB Nagar, Pochampally, Valigonda, Choutuppal, Ramannapet, Gundala, Mothkur, Alair, Wangapally, and Yadagirigutta.', dataSource: 'statewide_sample' },
  YDR2: { routeNumber: 'YDR2', name: 'Secunderabad JBS – Turkapally – Yadagirigutta – Rajapet – Jangaon', corridor: 'North Yadadri Village Link', serviceType: 'Palle Velugu', colorHex: '#0F766E', description: 'Connects JBS, ECIL, Shamirpet, Turkapally (Yadadri), Yadagirigutta, Rajapet, Alair, and Jangaon.', dataSource: 'statewide_sample' },
  NGT2: { routeNumber: 'NGT2', name: 'MGBS – Nalgonda – Halia – Peddavoora – Sagar', corridor: 'Nalgonda – Sagar Hwy', serviceType: 'Express', colorHex: '#6D28D9', description: 'Connects MGBS, Dilsukhnagar, LB Nagar, Choutuppal, Chityal, Munugode, Chandur, Nalgonda, Tipparthy, Halia, Peddavoora, and Nagarjuna Sagar.', dataSource: 'statewide_sample' },
  KHM1: { routeNumber: 'KHM1', name: 'MGBS – Suryapet – Khammam – Kothagudem – Bhadrachalam', corridor: 'NH65 & Godavari Corridor', serviceType: 'Super Luxury', colorHex: '#BE123C', description: 'Connects MGBS, Dilsukhnagar, LB Nagar, Pedda Amberpet, Narkatpally, Kattangur, Nakrekal, Suryapet, Khammam, Julurpad, Kothagudem, Burgampahad, and Bhadrachalam.', dataSource: 'statewide_sample' },
  SRY1: { routeNumber: 'SRY1', name: 'Nalgonda – Nidamanoor – Miryalaguda – Kodad – Suryapet', corridor: 'South-East Krishna-Musi Loop', serviceType: 'Express', colorHex: '#9333EA', description: 'Connects Nalgonda, Tipparthy, Nidamanoor, Miryalaguda, Nereducherla, Huzurnagar, Kodad, and Suryapet.', dataSource: 'statewide_sample' },
  KHM2: { routeNumber: 'KHM2', name: 'Khammam – Chintakani – Madhira – Sathupalli – Dammapeta – Kothagudem', corridor: 'South Khammam – Bhadradri Link', serviceType: 'Express', colorHex: '#047857', description: 'Connects Khammam, Chintakani, Madhira, Wyra, Kalluru, Sathupalli, Dammapeta, Aswaraopeta, and Kothagudem.', dataSource: 'statewide_sample' },
  KTG1: { routeNumber: 'KTG1', name: 'Bhadrachalam – Burgampahad – Aswapuram – Manuguru – Eturnagaram', corridor: 'Godavari Tribal Belt', serviceType: 'Palle Velugu', colorHex: '#0F766E', description: 'Connects Bhadrachalam, Burgampahad, Aswapuram, Manuguru, Charla, and Eturnagaram.', dataSource: 'statewide_sample' },
  WGL1: { routeNumber: 'WGL1', name: 'MGBS – Uppal – Pocharam – Bhongir – Jangaon – Warangal', corridor: 'NH163 Trunk', serviceType: 'Super Luxury', colorHex: '#0E7490', description: 'Connects MGBS, Koti, Amberpet, Ramanthapur, Uppal, Pocharam, Ghatkesar, Bibinagar, Bhongir, Raigiri, Alair, Pembarthy, Jangaon, Raghunathpally, Station Ghanpur, Kazipet, Hanumakonda, and Warangal.', dataSource: 'statewide_sample' },
  WGL3: { routeNumber: 'WGL3', name: 'Secunderabad JBS – Uppal – Bhongir – Jangaon – Warangal', corridor: 'NH163 JBS Express', serviceType: 'Express', colorHex: '#0369A1', description: 'Direct service from Secunderabad JBS, Tarnaka, Habsiguda, Uppal, Pocharam, Bhongir, and Jangaon to Hanumakonda and Warangal.', dataSource: 'statewide_sample' },
  WGL2: { routeNumber: 'WGL2', name: 'Warangal – Mulugu – Medaram – Eturnagaram', corridor: 'NH163 East Forest Belt', serviceType: 'Express', colorHex: '#0D9488', description: 'Connects Warangal, Hanumakonda, Mulugu, Pasra, Medaram, and Eturnagaram.', dataSource: 'statewide_sample' },
  BPL1: { routeNumber: 'BPL1', name: 'Hanumakonda – Parkal – Bhupalpally – Mahadevpur – Kaleshwaram', corridor: 'Godavari Triveni Corridor', serviceType: 'Express', colorHex: '#1D4ED8', description: 'Connects Hanumakonda, Parkal, Bhupalpally, Kataram, Mahadevpur, and Kaleshwaram.', dataSource: 'statewide_sample' },
  MBD1: { routeNumber: 'MBD1', name: 'Warangal – Thorrur – Mahabubabad – Khammam', corridor: 'East Telangana Cross-Corridor', serviceType: 'Express', colorHex: '#B45309', description: 'Connects Warangal, Wardhannapet, Thorrur, Maripeda, Mahabubabad, Dornakal, and Khammam.', dataSource: 'statewide_sample' },
  MBD2: { routeNumber: 'MBD2', name: 'Warangal – Narsampet – Mahabubabad – Yellandu – Kothagudem', corridor: 'Warangal – Coal Belt Link', serviceType: 'Express', colorHex: '#7C2D12', description: 'Connects Warangal, Narsampet, Mahabubabad, Yellandu, and Kothagudem.', dataSource: 'statewide_sample' },
  JNG1: { routeNumber: 'JNG1', name: 'Jangaon – Palakurthi – Thirumalagiri – Suryapet', corridor: 'Jangaon – Suryapet Link', serviceType: 'Palle Velugu', colorHex: '#6D28D9', description: 'Connects Jangaon, Palakurthi, Thorrur, Tungaturthy, Thirumalagiri, and Suryapet.', dataSource: 'statewide_sample' },
  KRM1: { routeNumber: 'KRM1', name: 'MGBS – JBS – Alwal – Siddipet – Karimnagar – Mancherial', corridor: 'Rajiv Rahadari Trunk', serviceType: 'Rajadhani', colorHex: '#1D4ED8', description: 'Connects MGBS, JBS, Paradise, Alwal, Shamirpet, Pragnapur, Gajwel, Siddipet, Husnabad, Karimnagar, Peddapalli, Godavarikhani, and Mancherial.', dataSource: 'statewide_sample' },
  KRM2: { routeNumber: 'KRM2', name: 'Karimnagar – Sircilla – Vemulawada – Jagtial – Nizamabad', corridor: 'Mid-Manair & Temple Link', serviceType: 'Express', colorHex: '#0F766E', description: 'Connects Karimnagar, Choppadandi, Sircilla, Vemulawada, Jagtial, Korutla, Metpally, Armoor, and Nizamabad.', dataSource: 'statewide_sample' },
  KRM3: { routeNumber: 'KRM3', name: 'Karimnagar – Huzurabad – Jammikunta – Warangal', corridor: 'Karimnagar – Warangal Trunk', serviceType: 'Express', colorHex: '#0369A1', description: 'Connects Karimnagar, Manakondur, Huzurabad, Jammikunta, Kazipet, Hanumakonda, and Warangal.', dataSource: 'statewide_sample' },
  SDP1: { routeNumber: 'SDP1', name: 'Siddipet – Dubbak – Sircilla / Cheriyal – Jangaon', corridor: 'Siddipet District Links', serviceType: 'Palle Velugu', colorHex: '#047857', description: 'Connects Dubbak, Gambhiraopet, Sircilla, Siddipet, Cheriyal, and Jangaon.', dataSource: 'statewide_sample' },
  MNT1: { routeNumber: 'MNT1', name: 'Karimnagar – Peddapalli – Manthani – Bhupalpally', corridor: 'Godavari South Bank', serviceType: 'Palle Velugu', colorHex: '#334155', description: 'Connects Karimnagar, Sulthanabad, Peddapalli, Manthani, Kataram, and Bhupalpally.', dataSource: 'statewide_sample' },
  MNC1: { routeNumber: 'MNC1', name: 'Karimnagar – Jagtial – Mancherial – Asifabad – Kagaznagar', corridor: 'North-East Godavari & Coal Belt', serviceType: 'Express', colorHex: '#047857', description: 'Connects Karimnagar, Jagtial, Dharmapuri, Luxettipet, Mancherial, Bellampalli, Asifabad, Kagaznagar, and Sirpur.', dataSource: 'statewide_sample' },
  CHN1: { routeNumber: 'CHN1', name: 'Mancherial – Chennur – Mahadevpur – Kaleshwaram', corridor: 'Pranahita – Godavari Link', serviceType: 'Palle Velugu', colorHex: '#0E7490', description: 'Connects Mancherial, Chennur, Mahadevpur, and Kaleshwaram.', dataSource: 'statewide_sample' },
  ADB1: { routeNumber: 'ADB1', name: 'MGBS – JBS – Paradise – Kamareddy – Nirmal – Adilabad', corridor: 'NH44 North Trunk', serviceType: 'Garuda Plus', colorHex: '#334155', description: 'Connects MGBS, JBS, Paradise, Bowenpally, Kompally, Medchal, Toopran, Biknoor, Kamareddy, Armoor, Balkonda, Nirmal, Ichoda, and Adilabad.', dataSource: 'statewide_sample' },
  ADB2: { routeNumber: 'ADB2', name: 'Adilabad – Boath – Utnoor – Jannaram – Mancherial', corridor: 'Sahyadri Tribal Belt', serviceType: 'Palle Velugu', colorHex: '#047857', description: 'Connects Adilabad, Boath, Ichoda, Utnoor, Jannaram, Luxettipet, and Mancherial.', dataSource: 'statewide_sample' },
  NZB1: { routeNumber: 'NZB1', name: 'MGBS – JBS – Kamareddy – Nizamabad – Bodhan – Banswada', corridor: 'North-West Trunk', serviceType: 'Super Luxury', colorHex: '#4338CA', description: 'Connects MGBS, JBS, Paradise, Bowenpally, Medchal, Toopran, Kamareddy, Dichpally, Nizamabad, Bodhan, Varni, and Banswada.', dataSource: 'statewide_sample' },
  NZB2: { routeNumber: 'NZB2', name: 'Nizamabad – Armoor – Morthad – Jagtial – Karimnagar', corridor: 'NH63 Northern Cross-Corridor', serviceType: 'Express', colorHex: '#0F766E', description: 'Connects Nizamabad, Armoor, Morthad, Metpally, Korutla, Jagtial, and Karimnagar.', dataSource: 'statewide_sample' },
  NRM1: { routeNumber: 'NRM1', name: 'Nizamabad – Nirmal – Khanapur – Jannaram', corridor: 'West Godavari Corridor', serviceType: 'Express', colorHex: '#7C2D12', description: 'Connects Nizamabad, Balkonda, Nirmal, Khanapur, and Jannaram.', dataSource: 'statewide_sample' },
  NRM2: { routeNumber: 'NRM2', name: 'Bodhan – Mudhole – Bhainsa – Nirmal', corridor: 'West Nirmal – Godavari Border', serviceType: 'Express', colorHex: '#7C2D12', description: 'Connects Bodhan, Mudhole, Bhainsa, and Nirmal.', dataSource: 'statewide_sample' },
  KMR1: { routeNumber: 'KMR1', name: 'Kamareddy – Yellareddy – Banswada – Bichkunda', corridor: 'West Kamareddy Link', serviceType: 'Palle Velugu', colorHex: '#6D28D9', description: 'Connects Kamareddy, Yellareddy, Banswada, and Bichkunda.', dataSource: 'statewide_sample' },
  VF1: { routeNumber: 'VF1', name: 'Kalwakurthy – Urakonda – Talakondapally – Amangal – Madgul', corridor: 'South Ranga Reddy & Nagarkurnool Village Feeder', serviceType: 'Palle Velugu', colorHex: '#0F766E', description: 'Connects Kalwakurthy, Urakonda, Talakondapally, Amangal, Madgul, and Padara.', dataSource: 'statewide_sample' },
  VF2: { routeNumber: 'VF2', name: 'Shadnagar – Shabad – Kulkacharla – Vikarabad – Yalal – Tandur', corridor: 'West Village Feeder', serviceType: 'Palle Velugu', colorHex: '#047857', description: 'Connects Shadnagar, Shabad, Kulkacharla, Vikarabad, Yalal, and Tandur.', dataSource: 'statewide_sample' },
  VF3: { routeNumber: 'VF3', name: 'Nalgonda – Marriguda – Miryalaguda – Damercherla – Mattampally – Munagala – Kodad', corridor: 'Nalgonda & Suryapet Village Feeder', serviceType: 'Palle Velugu', colorHex: '#6D28D9', description: 'Connects Nalgonda, Marriguda, Miryalaguda, Damercherla, Mattampally, Munagala, and Kodad.', dataSource: 'statewide_sample' },
  VF4: { routeNumber: 'VF4', name: 'Yadagirigutta – Kolanupaka – Bachannapet – Jangaon – Kesamudram – Kuravi', corridor: 'Yadadri – Jangaon – Mahabubabad Feeder', serviceType: 'Palle Velugu', colorHex: '#B45309', description: 'Connects Yadagirigutta, Kolanupaka, Bachannapet, Jangaon, Kesamudram, Mahabubabad, and Kuravi.', dataSource: 'statewide_sample' },
  VF5: { routeNumber: 'VF5', name: 'Khammam – Bonakal – Yerrupalem – Karepalli – Bhadrachalam – Dummugudem', corridor: 'Khammam & Godavari Village Feeder', serviceType: 'Palle Velugu', colorHex: '#BE123C', description: 'Connects Khammam, Bonakal, Yerrupalem, Karepalli, Bhadrachalam, Dummugudem, Mangapet, and Wazedu.', dataSource: 'statewide_sample' },
  VF6: { routeNumber: 'VF6', name: 'Siddipet – Chinnakodur – Wargal – Karimnagar – Kodimial – Kamanpur – Mancherial', corridor: 'Siddipet – Karimnagar – Coal Belt Feeder', serviceType: 'Palle Velugu', colorHex: '#1D4ED8', description: 'Connects Siddipet, Chinnakodur, Wargal, Karimnagar, Kodimial, Kamanpur, Dandepally, Mancherial, and Mandamarri.', dataSource: 'statewide_sample' },
  VF7: { routeNumber: 'VF7', name: 'Adilabad – Indervelly – Narnoor – Jainoor – Kerameri – Asifabad', corridor: 'Adilabad & Asifabad Tribal Village Feeder', serviceType: 'Palle Velugu', colorHex: '#0E7490', description: 'Connects Adilabad, Kuntala, Indervelly, Narnoor, Jainoor, Kerameri, and Asifabad.', dataSource: 'statewide_sample' },
  VF8: { routeNumber: 'VF8', name: 'Nirmal – Basar – Kotagiri – Pitlam – Madnoor – Sangareddy – Kandi – Kohir', corridor: 'North-West Godavari & Sangareddy Feeder', serviceType: 'Palle Velugu', colorHex: '#4338CA', description: 'Connects Nirmal, Basar, Kotagiri, Pitlam, Madnoor, Sangareddy, Kandi, and Kohir.', dataSource: 'statewide_sample' },
  VF9: { routeNumber: 'VF9', name: 'Gadwal – Maldakal – Makthal – Krishna', corridor: 'South-West Jogulamba & Narayanpet Feeder', serviceType: 'Palle Velugu', colorHex: '#7C2D12', description: 'Connects Gadwal, Maldakal, Makthal, and Krishna.', dataSource: 'statewide_sample' },

  // Indra AC & Lahari Sleeper Intercity Services
  'WGL-IND': { routeNumber: 'WGL-IND', name: 'MGBS – Uppal – Bhongir – Jangaon – Warangal', corridor: 'NH163 Indra AC Intercity', serviceType: 'Indra AC', colorHex: '#4338CA', description: 'Fast air-conditioned intercity service between MGBS and Warangal via Uppal, Bhongir, and Jangaon.', dataSource: 'statewide_sample' },
  'KRM-IND': { routeNumber: 'KRM-IND', name: 'MGBS – JBS – Siddipet – Karimnagar', corridor: 'Rajiv Rahadari Indra AC', serviceType: 'Indra AC', colorHex: '#4338CA', description: 'Non-stop style AC intercity service linking MGBS, JBS, Gajwel, Siddipet, and Karimnagar.', dataSource: 'statewide_sample' },
  'KHM-IND': { routeNumber: 'KHM-IND', name: 'MGBS – Suryapet – Khammam – Kothagudem', corridor: 'NH65 Indra AC Intercity', serviceType: 'Indra AC', colorHex: '#4338CA', description: 'Air-conditioned intercity service linking MGBS, LB Nagar, Suryapet, Khammam, and Kothagudem.', dataSource: 'statewide_sample' },
  'NZB-IND': { routeNumber: 'NZB-IND', name: 'MGBS – JBS – Kamareddy – Nizamabad', corridor: 'NH44 Indra AC Intercity', serviceType: 'Indra AC', colorHex: '#4338CA', description: 'Air-conditioned intercity service linking MGBS, JBS, Medchal, Kamareddy, and Nizamabad.', dataSource: 'statewide_sample' },
  'MBN-IND': { routeNumber: 'MBN-IND', name: 'MGBS – Shamshabad – Shadnagar – Mahabubnagar', corridor: 'NH44 South Indra AC', serviceType: 'Indra AC', colorHex: '#4338CA', description: 'Air-conditioned intercity service connecting MGBS, Aramghar, Shamshabad, Shadnagar, Jadcherla, and Mahabubnagar.', dataSource: 'statewide_sample' },
  'SLM-IND': { routeNumber: 'SLM-IND', name: 'MGBS – Kalwakurthy – Achampet – Srisailam', corridor: 'Nallamala Temple Indra AC', serviceType: 'Indra AC', colorHex: '#4338CA', description: 'Air-conditioned temple corridor service via Kalwakurthy, Achampet, and Mannanur to Srisailam.', dataSource: 'statewide_sample' },
  'ADB-LAH': { routeNumber: 'ADB-LAH', name: 'MGBS – JBS – Kamareddy – Nirmal – Adilabad', corridor: 'NH44 North Lahari AC Sleeper', serviceType: 'Lahari', colorHex: '#BE123C', description: 'Overnight Lahari AC sleeper/semi-sleeper service between MGBS and Adilabad.', dataSource: 'statewide_sample' },
  'BHM-LAH': { routeNumber: 'BHM-LAH', name: 'MGBS – Suryapet – Khammam – Bhadrachalam', corridor: 'Godavari Lahari AC Sleeper', serviceType: 'Lahari', colorHex: '#BE123C', description: 'Overnight Lahari AC sleeper/semi-sleeper service between MGBS, Suryapet, Khammam, Kothagudem, and Bhadrachalam.', dataSource: 'statewide_sample' },
};

function addMinutes(hhmm: string, mins: number): string {
  const [h, m] = hhmm.split(':').map(Number);
  const total = (h * 60 + m + mins) % 1440;
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

function makeBidirectionalCorridor(
  routeNumber: string,
  serviceType: BusTrip['serviceType'],
  busCode: string,
  stopIds: string[],
  offsetsMins: number[],
  departuresOut: string[],
  departuresRet: string[],
  labelOut: string,
  labelRet: string
): BusTrip[] {
  const trips: BusTrip[] = [];
  const totalSpan = offsetsMins[offsetsMins.length - 1];

  departuresOut.forEach((dep, idx) => {
    trips.push({
      tripId: `${routeNumber}-OUT-${idx + 1}`,
      routeNumber,
      serviceType,
      directionLabel: labelOut,
      busCode,
      stops: stopIds.map((stopId, sIdx) => ({
        stopId,
        time: addMinutes(dep, offsetsMins[sIdx]),
      })),
    });
  });

  const revIds = [...stopIds].reverse();
  const revOffsets = [...offsetsMins].reverse().map((o) => totalSpan - o);

  departuresRet.forEach((dep, idx) => {
    trips.push({
      tripId: `${routeNumber}-RET-${idx + 1}`,
      routeNumber,
      serviceType,
      directionLabel: labelRet,
      busCode,
      stops: revIds.map((stopId, sIdx) => ({
        stopId,
        time: addMinutes(dep, revOffsets[sIdx]),
      })),
    });
  });

  return trips;
}

export const BUILTIN_TRIPS: BusTrip[] = [
  // =====================================================
  // 1. EXACT COMMUNITY GTFS SAMPLE TRIPS (8 REAL ROUTES)
  // =====================================================
  {
    tripId: 'K121-01',
    routeNumber: 'K121',
    serviceType: 'Palle Velugu',
    directionLabel: 'Kondareddypally → MGBS, Hyderabad',
    busCode: 'TS-09-Z-4121',
    stops: [
      { stopId: 'kondareddypally', time: '09:18' },
      { stopId: 'veldanda', time: '09:32' },
      { stopId: 'kalwakurthy', time: '09:48' },
      { stopId: 'amangal', time: '10:12' },
      { stopId: 'kadthal', time: '10:28' },
      { stopId: 'tukkuguda', time: '10:48' },
      { stopId: 'chandrayangutta', time: '11:08' },
      { stopId: 'mgbs', time: '11:30' },
    ],
  },
  {
    tripId: 'K121-02',
    routeNumber: 'K121',
    serviceType: 'Palle Velugu',
    directionLabel: 'Kondareddypally → MGBS, Hyderabad',
    busCode: 'TS-09-Z-4124',
    stops: [
      { stopId: 'kondareddypally', time: '13:30' },
      { stopId: 'veldanda', time: '13:44' },
      { stopId: 'kalwakurthy', time: '14:00' },
      { stopId: 'amangal', time: '14:25' },
      { stopId: 'kadthal', time: '14:42' },
      { stopId: 'tukkuguda', time: '15:02' },
      { stopId: 'chandrayangutta', time: '15:22' },
      { stopId: 'mgbs', time: '15:45' },
    ],
  },
  {
    tripId: 'K121-R1',
    routeNumber: 'K121',
    serviceType: 'Palle Velugu',
    directionLabel: 'MGBS, Hyderabad → Kondareddypally',
    busCode: 'TS-09-Z-4121',
    stops: [
      { stopId: 'mgbs', time: '16:15' },
      { stopId: 'chandrayangutta', time: '16:38' },
      { stopId: 'tukkuguda', time: '16:58' },
      { stopId: 'kadthal', time: '17:18' },
      { stopId: 'amangal', time: '17:34' },
      { stopId: 'kalwakurthy', time: '17:58' },
      { stopId: 'veldanda', time: '18:14' },
      { stopId: 'kondareddypally', time: '18:28' },
    ],
  },
  {
    tripId: 'K121-R2',
    routeNumber: 'K121',
    serviceType: 'Palle Velugu',
    directionLabel: 'MGBS, Hyderabad → Kondareddypally',
    busCode: 'TS-09-Z-4124',
    stops: [
      { stopId: 'mgbs', time: '11:45' },
      { stopId: 'chandrayangutta', time: '12:08' },
      { stopId: 'tukkuguda', time: '12:28' },
      { stopId: 'kadthal', time: '12:48' },
      { stopId: 'amangal', time: '13:04' },
      { stopId: 'kalwakurthy', time: '13:28' },
      { stopId: 'veldanda', time: '13:44' },
      { stopId: 'kondareddypally', time: '13:58' },
    ],
  },
  {
    tripId: 'K123-01',
    routeNumber: 'K123',
    serviceType: 'Express',
    directionLabel: 'Achampet → MGBS, Hyderabad',
    busCode: 'TS-12-Z-2209',
    stops: [
      { stopId: 'achampet', time: '07:30' },
      { stopId: 'kalwakurthy', time: '08:25' },
      { stopId: 'amangal', time: '08:55' },
      { stopId: 'kadthal', time: '09:12' },
      { stopId: 'pahadi-shareef', time: '09:38' },
      { stopId: 'chandrayangutta', time: '09:56' },
      { stopId: 'mgbs', time: '10:20' },
    ],
  },
  {
    tripId: 'K123-02',
    routeNumber: 'K123',
    serviceType: 'Express',
    directionLabel: 'Kalwakurthy → MGBS, Hyderabad',
    busCode: 'TS-12-Z-2214',
    stops: [
      { stopId: 'kalwakurthy', time: '11:15' },
      { stopId: 'amangal', time: '11:45' },
      { stopId: 'kadthal', time: '12:02' },
      { stopId: 'pahadi-shareef', time: '12:28' },
      { stopId: 'chandrayangutta', time: '12:46' },
      { stopId: 'mgbs', time: '13:10' },
    ],
  },
  {
    tripId: 'K123-R1',
    routeNumber: 'K123',
    serviceType: 'Express',
    directionLabel: 'MGBS, Hyderabad → Achampet',
    busCode: 'TS-12-Z-2209',
    stops: [
      { stopId: 'mgbs', time: '14:30' },
      { stopId: 'chandrayangutta', time: '14:52' },
      { stopId: 'pahadi-shareef', time: '15:10' },
      { stopId: 'kadthal', time: '15:36' },
      { stopId: 'amangal', time: '15:54' },
      { stopId: 'kalwakurthy', time: '16:24' },
      { stopId: 'achampet', time: '17:20' },
    ],
  },
  {
    tripId: 'K123-R2',
    routeNumber: 'K123',
    serviceType: 'Express',
    directionLabel: 'MGBS, Hyderabad → Achampet',
    busCode: 'TS-12-Z-2214',
    stops: [
      { stopId: 'mgbs', time: '09:30' },
      { stopId: 'chandrayangutta', time: '09:52' },
      { stopId: 'pahadi-shareef', time: '10:10' },
      { stopId: 'kadthal', time: '10:36' },
      { stopId: 'amangal', time: '10:54' },
      { stopId: 'kalwakurthy', time: '11:24' },
      { stopId: 'achampet', time: '12:20' },
    ],
  },
  {
    tripId: 'MPT3-01',
    routeNumber: 'MPT3',
    serviceType: 'Express',
    directionLabel: 'MGBS, Hyderabad → Yadagirigutta Bus Station',
    busCode: 'TS-11-Z-7703',
    stops: [
      { stopId: 'mgbs', time: '11:50' },
      { stopId: 'amberpet', time: '12:04' },
      { stopId: 'uppal', time: '12:18' },
      { stopId: 'pocharam', time: '12:30' },
      { stopId: 'ghatkesar', time: '12:38' },
      { stopId: 'bibinagar', time: '12:56' },
      { stopId: 'bhongir', time: '13:16' },
      { stopId: 'raigiri', time: '13:27' },
      { stopId: 'yadagirigutta', time: '13:41' },
    ],
  },
  {
    tripId: 'MPT3-02',
    routeNumber: 'MPT3',
    serviceType: 'Express',
    directionLabel: 'MGBS, Hyderabad → Yadagirigutta Bus Station',
    busCode: 'TS-11-Z-7709',
    stops: [
      { stopId: 'mgbs', time: '16:20' },
      { stopId: 'amberpet', time: '16:34' },
      { stopId: 'uppal', time: '16:48' },
      { stopId: 'pocharam', time: '17:00' },
      { stopId: 'ghatkesar', time: '17:08' },
      { stopId: 'bibinagar', time: '17:26' },
      { stopId: 'bhongir', time: '17:46' },
      { stopId: 'raigiri', time: '17:57' },
      { stopId: 'yadagirigutta', time: '18:11' },
    ],
  },
  {
    tripId: 'MPT3-03',
    routeNumber: 'MPT3',
    serviceType: 'Express',
    directionLabel: 'MGBS, Hyderabad → Yadagirigutta Bus Station',
    busCode: 'TS-11-Z-7715',
    stops: [
      { stopId: 'mgbs', time: '19:15' },
      { stopId: 'amberpet', time: '19:29' },
      { stopId: 'uppal', time: '19:43' },
      { stopId: 'pocharam', time: '19:55' },
      { stopId: 'ghatkesar', time: '20:03' },
      { stopId: 'bibinagar', time: '20:21' },
      { stopId: 'bhongir', time: '20:41' },
      { stopId: 'raigiri', time: '20:52' },
      { stopId: 'yadagirigutta', time: '21:06' },
    ],
  },
  {
    tripId: 'MPT3-R1',
    routeNumber: 'MPT3',
    serviceType: 'Express',
    directionLabel: 'Yadagirigutta Bus Station → MGBS, Hyderabad',
    busCode: 'TS-11-Z-7703',
    stops: [
      { stopId: 'yadagirigutta', time: '08:30' },
      { stopId: 'raigiri', time: '08:44' },
      { stopId: 'bhongir', time: '08:55' },
      { stopId: 'bibinagar', time: '09:15' },
      { stopId: 'ghatkesar', time: '09:33' },
      { stopId: 'pocharam', time: '09:41' },
      { stopId: 'uppal', time: '09:53' },
      { stopId: 'amberpet', time: '10:07' },
      { stopId: 'mgbs', time: '10:25' },
    ],
  },
  {
    tripId: 'MPT3-R2',
    routeNumber: 'MPT3',
    serviceType: 'Express',
    directionLabel: 'Yadagirigutta Bus Station → MGBS, Hyderabad',
    busCode: 'TS-11-Z-7709',
    stops: [
      { stopId: 'yadagirigutta', time: '14:15' },
      { stopId: 'raigiri', time: '14:29' },
      { stopId: 'bhongir', time: '14:40' },
      { stopId: 'bibinagar', time: '15:00' },
      { stopId: 'ghatkesar', time: '15:18' },
      { stopId: 'pocharam', time: '15:26' },
      { stopId: 'uppal', time: '15:38' },
      { stopId: 'amberpet', time: '15:52' },
      { stopId: 'mgbs', time: '16:10' },
    ],
  },
  {
    tripId: 'H008-01',
    routeNumber: 'H008',
    serviceType: 'Super Luxury',
    directionLabel: 'MGBS, Hyderabad → Yadagirigutta Bus Station',
    busCode: 'TS-09-Z-8808',
    stops: [
      { stopId: 'mgbs', time: '15:45' },
      { stopId: 'secunderabad-jbs', time: '16:08' },
      { stopId: 'uppal', time: '16:24' },
      { stopId: 'ghatkesar', time: '16:42' },
      { stopId: 'bibinagar', time: '16:58' },
      { stopId: 'bhongir', time: '17:16' },
      { stopId: 'yadagirigutta', time: '17:35' },
    ],
  },
  {
    tripId: 'H008-02',
    routeNumber: 'H008',
    serviceType: 'Super Luxury',
    directionLabel: 'MGBS, Hyderabad → Yadagirigutta Bus Station',
    busCode: 'TS-09-Z-8812',
    stops: [
      { stopId: 'mgbs', time: '07:30' },
      { stopId: 'secunderabad-jbs', time: '07:52' },
      { stopId: 'uppal', time: '08:08' },
      { stopId: 'ghatkesar', time: '08:26' },
      { stopId: 'bibinagar', time: '08:42' },
      { stopId: 'bhongir', time: '09:00' },
      { stopId: 'yadagirigutta', time: '09:19' },
    ],
  },
  {
    tripId: 'H008-R1',
    routeNumber: 'H008',
    serviceType: 'Super Luxury',
    directionLabel: 'Yadagirigutta Bus Station → MGBS, Hyderabad',
    busCode: 'TS-09-Z-8808',
    stops: [
      { stopId: 'yadagirigutta', time: '12:10' },
      { stopId: 'bhongir', time: '12:28' },
      { stopId: 'bibinagar', time: '12:44' },
      { stopId: 'ghatkesar', time: '13:00' },
      { stopId: 'uppal', time: '13:18' },
      { stopId: 'secunderabad-jbs', time: '13:34' },
      { stopId: 'mgbs', time: '13:58' },
    ],
  },
  {
    tripId: 'H008-R2',
    routeNumber: 'H008',
    serviceType: 'Super Luxury',
    directionLabel: 'Yadagirigutta Bus Station → MGBS, Hyderabad',
    busCode: 'TS-09-Z-8812',
    stops: [
      { stopId: 'yadagirigutta', time: '18:10' },
      { stopId: 'bhongir', time: '18:28' },
      { stopId: 'bibinagar', time: '18:44' },
      { stopId: 'ghatkesar', time: '19:00' },
      { stopId: 'uppal', time: '19:18' },
      { stopId: 'secunderabad-jbs', time: '19:34' },
      { stopId: 'mgbs', time: '19:58' },
    ],
  },
  {
    tripId: '532-01',
    routeNumber: '532',
    serviceType: 'City Ordinary',
    directionLabel: 'Kondapreddypally → Afzalgunj, Hyderabad',
    busCode: 'TS-08-Z-5321',
    stops: [
      { stopId: 'kondapreddypally', time: '04:00' },
      { stopId: 'amangal', time: '04:32' },
      { stopId: 'kadthal', time: '04:50' },
      { stopId: 'tukkuguda', time: '05:14' },
      { stopId: 'chandrayangutta', time: '05:40' },
      { stopId: 'afzalgunj', time: '06:10' },
    ],
  },
  {
    tripId: '532-02',
    routeNumber: '532',
    serviceType: 'City Ordinary',
    directionLabel: 'Kondareddypally Twd Afzalgunj → Afzalgunj, Hyderabad',
    busCode: 'TS-08-Z-5324',
    stops: [
      { stopId: 'kondareddypally-twd-afzalgunj', time: '10:15' },
      { stopId: 'maheshwaram-gate', time: '10:42' },
      { stopId: 'tukkuguda', time: '11:02' },
      { stopId: 'pahadi-shareef', time: '11:25' },
      { stopId: 'chandrayangutta', time: '11:55' },
      { stopId: 'afzalgunj', time: '12:45' },
    ],
  },
  {
    tripId: '532-03',
    routeNumber: '532',
    serviceType: 'City Ordinary',
    directionLabel: 'Amangal Bus Station → Afzalgunj, Hyderabad',
    busCode: 'TS-08-Z-5327',
    stops: [
      { stopId: 'amangal', time: '11:10' },
      { stopId: 'kadthal', time: '11:32' },
      { stopId: 'maheshwaram-gate', time: '12:04' },
      { stopId: 'tukkuguda', time: '12:26' },
      { stopId: 'pahadi-shareef', time: '12:52' },
      { stopId: 'chandrayangutta', time: '13:26' },
      { stopId: 'afzalgunj', time: '14:10' },
    ],
  },
  {
    tripId: '532-04',
    routeNumber: '532',
    serviceType: 'City Ordinary',
    directionLabel: 'Amangal Bus Station → Afzalgunj, Hyderabad',
    busCode: 'TS-08-Z-5329',
    stops: [
      { stopId: 'amangal', time: '12:35' },
      { stopId: 'kadthal', time: '12:57' },
      { stopId: 'maheshwaram-gate', time: '13:29' },
      { stopId: 'tukkuguda', time: '13:51' },
      { stopId: 'pahadi-shareef', time: '14:17' },
      { stopId: 'chandrayangutta', time: '14:51' },
      { stopId: 'afzalgunj', time: '15:35' },
    ],
  },
  {
    tripId: '532-R1',
    routeNumber: '532',
    serviceType: 'City Ordinary',
    directionLabel: 'Afzalgunj, Hyderabad → Amangal / Kondapreddypally',
    busCode: 'TS-08-Z-5327',
    stops: [
      { stopId: 'afzalgunj', time: '16:40' },
      { stopId: 'chandrayangutta', time: '17:18' },
      { stopId: 'pahadi-shareef', time: '17:44' },
      { stopId: 'tukkuguda', time: '18:08' },
      { stopId: 'kadthal', time: '18:38' },
      { stopId: 'amangal', time: '19:00' },
      { stopId: 'kondapreddypally', time: '19:32' },
    ],
  },
  {
    tripId: '532-R2',
    routeNumber: '532',
    serviceType: 'City Ordinary',
    directionLabel: 'Afzalgunj, Hyderabad → Kondareddypally Twd Afzalgunj',
    busCode: 'TS-08-Z-5324',
    stops: [
      { stopId: 'afzalgunj', time: '13:45' },
      { stopId: 'chandrayangutta', time: '14:25' },
      { stopId: 'pahadi-shareef', time: '14:52' },
      { stopId: 'tukkuguda', time: '15:14' },
      { stopId: 'maheshwaram-gate', time: '15:34' },
      { stopId: 'kondareddypally-twd-afzalgunj', time: '16:00' },
    ],
  },
  ...makeBidirectionalCorridor(
    '532',
    'City Ordinary',
    'TS-08-Z-5328',
    [
      'kondareddypally-keshampet',
      'keshampet',
      'peddashapur',
      'shamshabad',
      'aramghar',
      'nehru-zoological-park',
      'bahadurpura',
      'afzalgunj',
    ],
    [0, 14, 52, 68, 90, 102, 108, 120],
    ['06:00', '07:45', '09:30', '11:30', '13:45', '16:00', '18:15'],
    ['06:15', '08:00', '10:00', '12:00', '14:15', '16:30', '18:45'],
    'Kondareddypally (Keshampet) → Keshampet → Shamshabad → Zoo Park → Afzalgunj',
    'Afzalgunj → Zoo Park → Aramghar → Shamshabad → Keshampet → Kondareddypally (Keshampet)'
  ),
  {
    tripId: '532K-01',
    routeNumber: '532K',
    serviceType: 'Express',
    directionLabel: 'Kalwakurthy → Afzalgunj, Hyderabad',
    busCode: 'TS-08-Z-5335',
    stops: [
      { stopId: 'kalwakurthy', time: '06:45' },
      { stopId: 'amangal', time: '07:15' },
      { stopId: 'kadthal', time: '07:34' },
      { stopId: 'tukkuguda', time: '07:58' },
      { stopId: 'chandrayangutta', time: '08:26' },
      { stopId: 'afzalgunj', time: '08:58' },
    ],
  },
  {
    tripId: '532K-R1',
    routeNumber: '532K',
    serviceType: 'Express',
    directionLabel: 'Afzalgunj, Hyderabad → Kalwakurthy',
    busCode: 'TS-08-Z-5335',
    stops: [
      { stopId: 'afzalgunj', time: '15:15' },
      { stopId: 'chandrayangutta', time: '15:47' },
      { stopId: 'tukkuguda', time: '16:15' },
      { stopId: 'kadthal', time: '16:39' },
      { stopId: 'amangal', time: '16:58' },
      { stopId: 'kalwakurthy', time: '17:28' },
    ],
  },
  {
    tripId: '532MZ-01',
    routeNumber: '532MZ',
    serviceType: 'City Ordinary',
    directionLabel: 'Maheshwaram Gate → MGBS, Hyderabad',
    busCode: 'TS-08-Z-5342',
    stops: [
      { stopId: 'maheshwaram-gate', time: '08:40' },
      { stopId: 'tukkuguda', time: '09:02' },
      { stopId: 'pahadi-shareef', time: '09:24' },
      { stopId: 'chandrayangutta', time: '09:50' },
      { stopId: 'afzalgunj', time: '10:25' },
      { stopId: 'mgbs', time: '10:38' },
    ],
  },
  {
    tripId: '532MZ-02',
    routeNumber: '532MZ',
    serviceType: 'City Ordinary',
    directionLabel: 'Amangal Bus Station → MGBS, Hyderabad',
    busCode: 'TS-08-Z-5348',
    stops: [
      { stopId: 'amangal', time: '14:00' },
      { stopId: 'kadthal', time: '14:20' },
      { stopId: 'maheshwaram-gate', time: '14:48' },
      { stopId: 'tukkuguda', time: '15:08' },
      { stopId: 'chandrayangutta', time: '15:36' },
      { stopId: 'afzalgunj', time: '16:12' },
      { stopId: 'mgbs', time: '16:25' },
    ],
  },
  {
    tripId: '532MZ-R1',
    routeNumber: '532MZ',
    serviceType: 'City Ordinary',
    directionLabel: 'MGBS, Hyderabad → Amangal Bus Station',
    busCode: 'TS-08-Z-5348',
    stops: [
      { stopId: 'mgbs', time: '17:05' },
      { stopId: 'afzalgunj', time: '17:18' },
      { stopId: 'chandrayangutta', time: '17:52' },
      { stopId: 'pahadi-shareef', time: '18:16' },
      { stopId: 'tukkuguda', time: '18:38' },
      { stopId: 'maheshwaram-gate', time: '18:58' },
      { stopId: 'kadthal', time: '19:26' },
      { stopId: 'amangal', time: '19:46' },
    ],
  },
  {
    tripId: 'NGT1-01',
    routeNumber: 'NGT1',
    serviceType: 'Express',
    directionLabel: 'MGBS, Hyderabad → Nalgonda Bus Station',
    busCode: 'TS-05-Z-1901',
    stops: [
      { stopId: 'mgbs', time: '10:45' },
      { stopId: 'dilsukhnagar', time: '10:56' },
      { stopId: 'lb-nagar', time: '11:08' },
      { stopId: 'vanasthalipuram', time: '11:16' },
      { stopId: 'hayathnagar', time: '11:24' },
      { stopId: 'pedda-amberpet', time: '11:34' },
      { stopId: 'choutuppal', time: '11:52' },
      { stopId: 'chityal', time: '12:10' },
      { stopId: 'narkatpally', time: '12:25' },
      { stopId: 'nalgonda', time: '12:55' },
    ],
  },
  {
    tripId: 'NGT1-02',
    routeNumber: 'NGT1',
    serviceType: 'Express',
    directionLabel: 'MGBS, Hyderabad → Nalgonda Bus Station',
    busCode: 'TS-05-Z-1907',
    stops: [
      { stopId: 'mgbs', time: '14:15' },
      { stopId: 'dilsukhnagar', time: '14:26' },
      { stopId: 'lb-nagar', time: '14:38' },
      { stopId: 'vanasthalipuram', time: '14:46' },
      { stopId: 'hayathnagar', time: '14:54' },
      { stopId: 'pedda-amberpet', time: '15:04' },
      { stopId: 'choutuppal', time: '15:22' },
      { stopId: 'chityal', time: '15:40' },
      { stopId: 'narkatpally', time: '15:55' },
      { stopId: 'nalgonda', time: '16:25' },
    ],
  },
  {
    tripId: 'NGT1-03',
    routeNumber: 'NGT1',
    serviceType: 'Express',
    directionLabel: 'MGBS, Hyderabad → Nalgonda Bus Station',
    busCode: 'TS-05-Z-1912',
    stops: [
      { stopId: 'mgbs', time: '18:15' },
      { stopId: 'dilsukhnagar', time: '18:26' },
      { stopId: 'lb-nagar', time: '18:38' },
      { stopId: 'vanasthalipuram', time: '18:46' },
      { stopId: 'hayathnagar', time: '18:54' },
      { stopId: 'pedda-amberpet', time: '19:04' },
      { stopId: 'choutuppal', time: '19:22' },
      { stopId: 'chityal', time: '19:40' },
      { stopId: 'narkatpally', time: '19:55' },
      { stopId: 'nalgonda', time: '20:25' },
    ],
  },
  {
    tripId: 'NGT1-R1',
    routeNumber: 'NGT1',
    serviceType: 'Express',
    directionLabel: 'Nalgonda Bus Station → MGBS, Hyderabad',
    busCode: 'TS-05-Z-1901',
    stops: [
      { stopId: 'nalgonda', time: '08:00' },
      { stopId: 'narkatpally', time: '08:30' },
      { stopId: 'chityal', time: '08:45' },
      { stopId: 'choutuppal', time: '09:03' },
      { stopId: 'pedda-amberpet', time: '09:21' },
      { stopId: 'hayathnagar', time: '09:31' },
      { stopId: 'vanasthalipuram', time: '09:39' },
      { stopId: 'lb-nagar', time: '09:47' },
      { stopId: 'dilsukhnagar', time: '09:59' },
      { stopId: 'mgbs', time: '10:12' },
    ],
  },
  {
    tripId: 'NGT1-R2',
    routeNumber: 'NGT1',
    serviceType: 'Express',
    directionLabel: 'Nalgonda Bus Station → MGBS, Hyderabad',
    busCode: 'TS-05-Z-1907',
    stops: [
      { stopId: 'nalgonda', time: '13:15' },
      { stopId: 'narkatpally', time: '13:45' },
      { stopId: 'chityal', time: '14:00' },
      { stopId: 'choutuppal', time: '14:18' },
      { stopId: 'pedda-amberpet', time: '14:36' },
      { stopId: 'hayathnagar', time: '14:46' },
      { stopId: 'vanasthalipuram', time: '14:54' },
      { stopId: 'lb-nagar', time: '15:02' },
      { stopId: 'dilsukhnagar', time: '15:14' },
      { stopId: 'mgbs', time: '15:27' },
    ],
  },

  // =====================================================
  // 2. HYDERABAD LOCAL & SUBURBAN FEEDER ROUTES
  // =====================================================
  ...makeBidirectionalCorridor(
    '219',
    'Metro Express',
    'TS-09-UC-2190',
    ['secunderabad-jbs', 'bowenpally', 'kukatpally', 'miyapur', 'lingampally', 'patancheru'],
    [0, 14, 30, 44, 58, 72],
    ['06:30', '09:30', '13:00', '17:00'],
    ['07:00', '10:30', '14:00', '18:00'],
    'Secunderabad JBS → KPHB → Miyapur → Patancheru',
    'Patancheru → Miyapur → KPHB → Secunderabad JBS'
  ),
  ...makeBidirectionalCorridor(
    '113M',
    'Metro Express',
    'TS-09-UC-1130',
    ['gachibowli', 'tolichowki', 'mehdipatnam', 'lakdikapul', 'koti', 'dilsukhnagar', 'lb-nagar', 'uppal'],
    [0, 14, 24, 36, 46, 58, 68, 82],
    ['08:00', '11:30', '15:30'],
    ['08:00', '12:00', '16:00'],
    'Gachibowli → Mehdipatnam → LB Nagar → Uppal',
    'Uppal → LB Nagar → Mehdipatnam → Gachibowli'
  ),
  ...makeBidirectionalCorridor(
    '10H',
    'Metro Express',
    'TS-09-UC-1008',
    ['secunderabad-jbs', 'paradise', 'begumpet', 'ameerpet', 'panjagutta', 'mehdipatnam', 'attapur', 'aramghar', 'rajendranagar', 'shamshabad'],
    [0, 7, 14, 22, 28, 40, 50, 60, 68, 82],
    ['07:30', '11:15', '15:15'],
    ['07:30', '11:30', '15:30'],
    'Secunderabad JBS → Shamshabad',
    'Shamshabad → Secunderabad JBS'
  ),
  ...makeBidirectionalCorridor(
    '290U',
    'City Ordinary',
    'TS-09-UC-2901',
    ['mgbs', 'koti', 'amberpet', 'ramanthapur', 'uppal', 'nagole', 'lb-nagar', 'vanasthalipuram', 'hayathnagar', 'pedda-amberpet', 'abdullapurmet'],
    [0, 8, 18, 25, 33, 42, 50, 58, 66, 73, 82],
    ['08:15', '12:00', '16:00'],
    ['07:30', '11:00', '15:00'],
    'MGBS → Uppal → LB Nagar → Pedda Amberpet → Abdullapurmet',
    'Abdullapurmet → Pedda Amberpet → LB Nagar → Uppal → MGBS'
  ),
  ...makeBidirectionalCorridor(
    '251',
    'City Ordinary',
    'TS-09-UC-2512',
    ['secunderabad-jbs', 'tarnaka', 'habsiguda', 'uppal', 'ecil', 'alwal', 'shamirpet'],
    [0, 14, 21, 29, 43, 56, 76],
    ['08:00', '11:45', '15:45'],
    ['07:30', '11:30', '15:30'],
    'Secunderabad JBS → ECIL → Alwal → Shamirpet',
    'Shamirpet → Alwal → ECIL → Secunderabad JBS'
  ),
  ...makeBidirectionalCorridor(
    '229',
    'City Ordinary',
    'TS-09-UC-2290',
    ['falaknuma', 'charminar', 'afzalgunj', 'mgbs', 'koti', 'santoshnagar', 'dilsukhnagar', 'secunderabad-jbs'],
    [0, 12, 18, 24, 30, 42, 52, 74],
    ['07:45', '11:30', '15:30'],
    ['08:00', '11:45', '15:45'],
    'Falaknuma → Charminar → MGBS → Secunderabad JBS',
    'Secunderabad JBS → MGBS → Charminar → Falaknuma'
  ),

  // =====================================================
  // 3. STATEWIDE & LOCAL MANDAL ROUTES (ALL 33 DISTRICTS)
  // =====================================================
  ...makeBidirectionalCorridor(
    'SLM1',
    'Express',
    'TS-31-Z-1102',
    ['srisailam', 'amrabad', 'mannanur', 'achampet', 'uppununthala', 'kalwakurthy', 'amangal', 'mgbs'],
    [0, 40, 58, 85, 105, 138, 168, 245],
    ['06:00', '10:30', '14:30'],
    ['07:30', '13:00', '18:00'],
    'Srisailam → Achampet → MGBS',
    'MGBS → Achampet → Srisailam'
  ),
  ...makeBidirectionalCorridor(
    'VNG1',
    'Palle Velugu',
    'TS-31-Z-0412',
    ['charakonda', 'vangoor', 'rachalapally', 'veldanda', 'kalwakurthy', 'telkapally', 'tadoor', 'nagarkurnool'],
    [0, 22, 34, 46, 62, 95, 110, 125],
    ['07:30', '12:30', '16:30'],
    ['08:00', '13:30', '17:30'],
    'Charakonda → Vangoor → Rachalapally → Nagarkurnool',
    'Nagarkurnool → Rachalapally → Vangoor → Charakonda'
  ),
  ...makeBidirectionalCorridor(
    'KLP1',
    'Express',
    'TS-31-Z-0802',
    ['kollapur', 'lingal', 'telkapally', 'nagarkurnool', 'bijinapally', 'thimmajipet', 'jadcherla', 'shamshabad', 'aramghar', 'mgbs'],
    [0, 32, 62, 85, 110, 126, 145, 195, 212, 232],
    ['06:30', '11:00', '15:00'],
    ['08:30', '13:30', '18:00'],
    'Kollapur → Nagarkurnool → Thimmajipet → MGBS',
    'MGBS → Thimmajipet → Nagarkurnool → Kollapur'
  ),
  ...makeBidirectionalCorridor(
    'KLP2',
    'Palle Velugu',
    'TS-31-Z-0818',
    ['kollapur', 'pentlavelli', 'lingal', 'balmoor', 'achampet', 'uppununthala', 'kalwakurthy'],
    [0, 22, 46, 72, 94, 116, 148],
    ['07:00', '12:00', '16:15'],
    ['08:00', '13:00', '17:15'],
    'Kollapur → Pentlavelli → Balmoor → Achampet → Kalwakurthy',
    'Kalwakurthy → Achampet → Balmoor → Pentlavelli → Kollapur'
  ),
  ...makeBidirectionalCorridor(
    'KDK1',
    'Palle Velugu',
    'TS-08-Z-5402',
    ['kandukur', 'maheshwaram-gate', 'tukkuguda', 'shamshabad', 'aramghar', 'mgbs'],
    [0, 20, 35, 52, 70, 92],
    ['07:45', '12:15', '16:30'],
    ['09:45', '14:30', '18:30'],
    'Kandukur → Shamshabad → MGBS',
    'MGBS → Shamshabad → Kandukur'
  ),
  ...makeBidirectionalCorridor(
    'SGR1',
    'Express',
    'TS-05-Z-4408',
    ['mgbs', 'dilsukhnagar', 'lb-nagar', 'vanasthalipuram', 'adibatla', 'ibrahimpatnam', 'manchal', 'yacharam', 'chintapally', 'mallepally', 'devarakonda', 'peddavoora', 'nagarjuna-sagar'],
    [0, 12, 22, 30, 44, 60, 74, 90, 118, 134, 150, 178, 205],
    ['08:30', '13:30', '17:45'],
    ['06:30', '11:30', '16:00'],
    'MGBS → Ibrahimpatnam → Manchal → Devarakonda → Sagar',
    'Sagar → Devarakonda → Manchal → Ibrahimpatnam → MGBS'
  ),
  ...makeBidirectionalCorridor(
    'MBN1',
    'Super Luxury',
    'TS-06-Z-7101',
    ['mgbs', 'aramghar', 'shamshabad', 'kothur', 'nandigama', 'shadnagar', 'jadcherla', 'bhoothpur', 'mahabubnagar', 'kothakota', 'wanaparthy', 'pebbair', 'gadwal', 'alampur'],
    [0, 20, 32, 46, 56, 68, 105, 120, 135, 177, 200, 225, 255, 300],
    ['07:30', '12:30', '17:30'],
    ['06:15', '11:30', '16:00'],
    'MGBS → Shadnagar → Mahabubnagar → Wanaparthy → Gadwal → Alampur',
    'Alampur → Gadwal → Wanaparthy → Mahabubnagar → Shadnagar → MGBS'
  ),
  ...makeBidirectionalCorridor(
    'MBN2',
    'Express',
    'TS-06-Z-7124',
    ['mahabubnagar', 'jadcherla', 'kalwakurthy', 'vangoor', 'charakonda', 'devarakonda', 'mallepally', 'nalgonda', 'miryalaguda'],
    [0, 25, 65, 88, 110, 145, 160, 205, 250],
    ['07:00', '12:00', '16:30'],
    ['07:00', '12:00', '16:30'],
    'Mahabubnagar → Kalwakurthy → Devarakonda → Nalgonda → Miryalaguda',
    'Miryalaguda → Nalgonda → Devarakonda → Kalwakurthy → Mahabubnagar'
  ),
  ...makeBidirectionalCorridor(
    'GDW1',
    'Palle Velugu',
    'TS-33-Z-0204',
    ['mahabubnagar', 'devarkadra', 'atmakur-wnp', 'gadwal', 'ieeja', 'alampur'],
    [0, 28, 62, 90, 122, 165],
    ['08:00', '13:00', '18:00'],
    ['07:30', '12:30', '16:30'],
    'Mahabubnagar → Gadwal → Ieeja → Alampur',
    'Alampur → Ieeja → Gadwal → Mahabubnagar'
  ),
  ...makeBidirectionalCorridor(
    'NRP1',
    'Palle Velugu',
    'TS-36-Z-0301',
    ['mahabubnagar', 'devarkadra', 'makthal', 'narayanpet', 'kosgi', 'vikarabad'],
    [0, 28, 65, 100, 138, 190],
    ['08:00', '13:00', '18:30'],
    ['07:00', '12:30', '17:00'],
    'Mahabubnagar → Narayanpet → Kosgi → Vikarabad',
    'Vikarabad → Kosgi → Narayanpet → Mahabubnagar'
  ),
  ...makeBidirectionalCorridor(
    'VKB1',
    'Express',
    'TS-34-Z-0501',
    ['mgbs', 'mehdipatnam', 'moinabad', 'chevella', 'vikarabad', 'dharur', 'tandur'],
    [0, 22, 50, 75, 115, 138, 168],
    ['08:30', '13:00', '17:45'],
    ['07:00', '12:00', '16:30'],
    'MGBS → Chevella → Vikarabad → Dharur → Tandur',
    'Tandur → Dharur → Vikarabad → Chevella → MGBS'
  ),
  ...makeBidirectionalCorridor(
    'VKB2',
    'Express',
    'TS-34-Z-0512',
    ['mgbs', 'chevella', 'parigi', 'kodangal', 'narayanpet'],
    [0, 70, 100, 135, 185],
    ['09:00', '14:00', '18:15'],
    ['07:00', '12:30', '16:30'],
    'MGBS → Parigi → Kodangal → Narayanpet',
    'Narayanpet → Kodangal → Parigi → MGBS'
  ),
  ...makeBidirectionalCorridor(
    'SGD1',
    'Express',
    'TS-15-Z-6601',
    ['mgbs', 'ameerpet', 'kukatpally', 'miyapur', 'lingampally', 'patancheru', 'sangareddy', 'sadasivpet', 'zaheerabad'],
    [0, 25, 40, 50, 60, 75, 105, 128, 165],
    ['08:00', '12:30', '17:45'],
    ['07:15', '12:00', '16:30'],
    'MGBS → Patancheru → Sangareddy → Zaheerabad',
    'Zaheerabad → Sangareddy → Patancheru → MGBS'
  ),
  ...makeBidirectionalCorridor(
    'MDK1',
    'Express',
    'TS-15-Z-2104',
    ['secunderabad-jbs', 'bowenpally', 'medchal', 'toopran', 'chegunta', 'ramayampet', 'medak', 'narsapur', 'patancheru'],
    [0, 18, 38, 62, 80, 98, 128, 170, 205],
    ['08:15', '13:00', '17:45'],
    ['07:15', '12:15', '16:30'],
    'Secunderabad JBS → Medak → Narsapur → Patancheru',
    'Patancheru → Narsapur → Medak → Secunderabad JBS'
  ),
  ...makeBidirectionalCorridor(
    'NRK1',
    'Palle Velugu',
    'TS-15-Z-2180',
    ['sangareddy', 'jogipet', 'narayankhed', 'banswada', 'yellareddy', 'kamareddy'],
    [0, 38, 82, 130, 160, 200],
    ['07:30', '12:30', '17:00'],
    ['07:30', '12:30', '17:00'],
    'Sangareddy → Narayankhed → Banswada → Kamareddy',
    'Kamareddy → Banswada → Narayankhed → Sangareddy'
  ),
  ...makeBidirectionalCorridor(
    'SHK1',
    'Palle Velugu',
    'TS-34-Z-0122',
    ['lingampally', 'shankarpally', 'vikarabad'],
    [0, 35, 72],
    ['08:00', '12:30', '16:30'],
    ['07:30', '11:30', '15:30'],
    'BHEL / Lingampally → Shankarpally → Vikarabad',
    'Vikarabad → Shankarpally → BHEL / Lingampally'
  ),
  ...makeBidirectionalCorridor(
    'YDR1',
    'Palle Velugu',
    'TS-30-Z-0401',
    ['mgbs', 'dilsukhnagar', 'lb-nagar', 'pochampally', 'valigonda', 'choutuppal', 'ramannapet', 'gundala', 'mothkur', 'alair', 'wangapally', 'yadagirigutta'],
    [0, 12, 24, 58, 72, 86, 114, 132, 150, 180, 194, 210],
    ['07:45', '12:30', '17:15'],
    ['07:30', '12:30', '16:30'],
    'MGBS → Pochampally → Valigonda → Mothkur → Yadagirigutta',
    'Yadagirigutta → Mothkur → Valigonda → Pochampally → MGBS'
  ),
  ...makeBidirectionalCorridor(
    'YDR2',
    'Palle Velugu',
    'TS-30-Z-0419',
    ['secunderabad-jbs', 'ecil', 'shamirpet', 'turkapally-ydr', 'yadagirigutta', 'rajapet', 'alair', 'jangaon'],
    [0, 26, 46, 74, 96, 116, 136, 162],
    ['07:30', '12:30', '17:00'],
    ['07:30', '12:30', '17:00'],
    'Secunderabad JBS → Turkapally → Yadagirigutta → Rajapet → Jangaon',
    'Jangaon → Rajapet → Yadagirigutta → Turkapally → Secunderabad JBS'
  ),
  ...makeBidirectionalCorridor(
    'NGT2',
    'Express',
    'TS-05-Z-1922',
    ['mgbs', 'dilsukhnagar', 'lb-nagar', 'vanasthalipuram', 'hayathnagar', 'pedda-amberpet', 'choutuppal', 'chityal', 'narkatpally', 'munugode', 'chandur-nlg', 'nalgonda', 'tipparthy', 'halia', 'peddavoora', 'nagarjuna-sagar'],
    [0, 12, 22, 30, 38, 48, 66, 86, 98, 120, 134, 156, 174, 196, 214, 232],
    ['08:00', '13:00', '17:45'],
    ['06:30', '11:30', '16:15'],
    'MGBS → Choutuppal → Nalgonda → Halia → Sagar',
    'Sagar → Halia → Nalgonda → Choutuppal → MGBS'
  ),
  ...makeBidirectionalCorridor(
    'KHM1',
    'Super Luxury',
    'TS-04-Z-5501',
    ['mgbs', 'dilsukhnagar', 'lb-nagar', 'hayathnagar', 'pedda-amberpet', 'choutuppal', 'narkatpally', 'kattangur', 'nakrekal', 'suryapet', 'kusumanchi', 'nelakondapally', 'khammam', 'wyra', 'thallada', 'julurpad', 'kothagudem', 'palvancha', 'burgampahad', 'bhadrachalam'],
    [0, 12, 22, 38, 46, 66, 96, 110, 124, 148, 184, 200, 220, 250, 265, 285, 308, 322, 355, 370],
    ['07:00', '12:00', '17:30'],
    ['06:00', '11:15', '16:00'],
    'MGBS → Suryapet → Khammam → Kothagudem → Bhadrachalam',
    'Bhadrachalam → Kothagudem → Khammam → Suryapet → MGBS'
  ),
  ...makeBidirectionalCorridor(
    'SRY1',
    'Express',
    'TS-29-Z-0901',
    ['nalgonda', 'tipparthy', 'nidamanoor', 'miryalaguda', 'nereducherla', 'huzurnagar', 'kodad', 'suryapet'],
    [0, 18, 34, 52, 74, 96, 118, 162],
    ['08:00', '13:00', '17:30'],
    ['07:30', '12:30', '17:00'],
    'Nalgonda → Nidamanoor → Miryalaguda → Kodad → Suryapet',
    'Suryapet → Kodad → Miryalaguda → Nidamanoor → Nalgonda'
  ),
  ...makeBidirectionalCorridor(
    'KHM2',
    'Express',
    'TS-04-Z-3302',
    ['khammam', 'chintakani', 'madhira', 'wyra', 'kalluru', 'sathupalli', 'dammapeta', 'aswaraopeta', 'kothagudem'],
    [0, 20, 44, 78, 105, 140, 160, 178, 230],
    ['07:30', '12:30', '17:30'],
    ['07:00', '12:00', '17:00'],
    'Khammam → Chintakani → Madhira → Sathupalli → Dammapeta → Kothagudem',
    'Kothagudem → Dammapeta → Sathupalli → Madhira → Chintakani → Khammam'
  ),
  ...makeBidirectionalCorridor(
    'KTG1',
    'Palle Velugu',
    'TS-28-Z-0402',
    ['bhadrachalam', 'burgampahad', 'aswapuram', 'manuguru', 'charla', 'eturnagaram'],
    [0, 12, 30, 52, 80, 128],
    ['08:00', '13:30', '17:30'],
    ['07:30', '13:00', '17:00'],
    'Bhadrachalam → Aswapuram → Manuguru → Charla → Eturnagaram',
    'Eturnagaram → Charla → Manuguru → Aswapuram → Bhadrachalam'
  ),
  ...makeBidirectionalCorridor(
    'WGL1',
    'Super Luxury',
    'TS-03-Z-3101',
    ['mgbs', 'koti', 'amberpet', 'ramanthapur', 'uppal', 'pocharam', 'ghatkesar', 'bibinagar', 'bhongir', 'raigiri', 'wangapally', 'alair', 'pembarthy', 'jangaon', 'raghunathpally', 'station-ghanpur', 'kazipet', 'hanumakonda', 'warangal'],
    [0, 8, 16, 21, 28, 38, 46, 62, 76, 84, 92, 102, 114, 124, 136, 150, 170, 184, 198],
    ['07:45', '12:30', '17:45'],
    ['07:00', '12:00', '16:30'],
    'MGBS → Uppal → Bhongir → Jangaon → Hanumakonda → Warangal',
    'Warangal → Hanumakonda → Jangaon → Bhongir → Uppal → MGBS'
  ),
  ...makeBidirectionalCorridor(
    'WGL3',
    'Express',
    'TS-03-Z-3118',
    ['secunderabad-jbs', 'tarnaka', 'habsiguda', 'uppal', 'pocharam', 'ghatkesar', 'bhongir', 'wangapally', 'alair', 'pembarthy', 'jangaon', 'raghunathpally', 'station-ghanpur', 'kazipet', 'hanumakonda', 'warangal'],
    [0, 14, 21, 29, 39, 47, 74, 86, 96, 108, 118, 130, 144, 164, 178, 192],
    ['08:15', '13:15', '18:00'],
    ['07:30', '12:30', '17:15'],
    'Secunderabad JBS → Uppal → Bhongir → Jangaon → Warangal',
    'Warangal → Jangaon → Bhongir → Uppal → Secunderabad JBS'
  ),
  ...makeBidirectionalCorridor(
    'WGL2',
    'Express',
    'TS-24-Z-1104',
    ['warangal', 'hanumakonda', 'mulugu', 'pasra', 'medaram', 'eturnagaram'],
    [0, 16, 70, 96, 122, 155],
    ['08:30', '13:00', '17:30'],
    ['07:00', '12:00', '16:30'],
    'Warangal → Mulugu → Medaram → Eturnagaram',
    'Eturnagaram → Medaram → Mulugu → Warangal'
  ),
  ...makeBidirectionalCorridor(
    'BPL1',
    'Express',
    'TS-25-Z-0701',
    ['hanumakonda', 'parkal', 'bhupalpally', 'kataram', 'mahadevpur', 'kaleshwaram'],
    [0, 38, 72, 108, 128, 150],
    ['08:00', '13:00', '17:30'],
    ['07:00', '12:00', '16:00'],
    'Hanumakonda → Parkal → Bhupalpally → Mahadevpur → Kaleshwaram',
    'Kaleshwaram → Mahadevpur → Bhupalpally → Parkal → Hanumakonda'
  ),
  ...makeBidirectionalCorridor(
    'MBD1',
    'Express',
    'TS-26-Z-0402',
    ['warangal', 'wardhannapet', 'thorrur', 'maripeda', 'mahabubabad', 'dornakal', 'khammam'],
    [0, 28, 62, 92, 120, 148, 195],
    ['08:00', '13:00', '17:30'],
    ['07:00', '12:00', '16:30'],
    'Warangal → Thorrur → Mahabubabad → Khammam',
    'Khammam → Mahabubabad → Thorrur → Warangal'
  ),
  ...makeBidirectionalCorridor(
    'MBD2',
    'Express',
    'TS-26-Z-0418',
    ['warangal', 'narsampet', 'mahabubabad', 'yellandu', 'kothagudem'],
    [0, 38, 85, 132, 175],
    ['08:30', '13:30', '17:30'],
    ['07:00', '12:00', '16:30'],
    'Warangal → Narsampet → Mahabubabad → Yellandu → Kothagudem',
    'Kothagudem → Yellandu → Mahabubabad → Narsampet → Warangal'
  ),
  ...makeBidirectionalCorridor(
    'JNG1',
    'Palle Velugu',
    'TS-27-Z-0301',
    ['jangaon', 'palakurthi', 'thorrur', 'tungaturthy', 'thirumalagiri', 'suryapet'],
    [0, 32, 65, 92, 115, 152],
    ['08:00', '13:00', '17:30'],
    ['07:30', '12:30', '17:00'],
    'Jangaon → Palakurthi → Thorrur → Suryapet',
    'Suryapet → Thorrur → Palakurthi → Jangaon'
  ),
  ...makeBidirectionalCorridor(
    'KRM1',
    'Rajadhani',
    'TS-02-Z-8001',
    ['mgbs', 'secunderabad-jbs', 'paradise', 'alwal', 'shamirpet', 'pragnapur', 'gajwel', 'siddipet', 'husnabad', 'karimnagar', 'sulthanabad', 'peddapalli', 'godavarikhani', 'mancherial'],
    [0, 22, 29, 41, 56, 84, 98, 134, 172, 207, 230, 250, 280, 314],
    ['07:15', '12:15', '17:30'],
    ['06:15', '11:30', '16:00'],
    'MGBS → JBS → Alwal → Siddipet → Karimnagar → Mancherial',
    'Mancherial → Karimnagar → Siddipet → Alwal → JBS → MGBS'
  ),
  ...makeBidirectionalCorridor(
    'KRM2',
    'Express',
    'TS-23-Z-1402',
    ['karimnagar', 'choppadandi', 'sircilla', 'vemulawada', 'jagtial', 'korutla', 'metpally', 'armoor', 'nizamabad'],
    [0, 22, 52, 72, 115, 145, 165, 200, 235],
    ['08:00', '13:00', '17:30'],
    ['07:00', '12:00', '16:30'],
    'Karimnagar → Sircilla → Vemulawada → Jagtial → Nizamabad',
    'Nizamabad → Jagtial → Vemulawada → Sircilla → Karimnagar'
  ),
  ...makeBidirectionalCorridor(
    'KRM3',
    'Express',
    'TS-02-Z-3310',
    ['karimnagar', 'manakondur', 'huzurabad', 'jammikunta', 'kazipet', 'hanumakonda', 'warangal'],
    [0, 18, 45, 65, 95, 110, 125],
    ['08:30', '13:30', '17:30'],
    ['07:30', '12:30', '17:00'],
    'Karimnagar → Huzurabad → Hanumakonda → Warangal',
    'Warangal → Hanumakonda → Huzurabad → Karimnagar'
  ),
  ...makeBidirectionalCorridor(
    'SDP1',
    'Palle Velugu',
    'TS-35-Z-0201',
    ['sircilla', 'gambhiraopet', 'dubbak', 'siddipet', 'cheriyal', 'jangaon'],
    [0, 28, 52, 80, 112, 148],
    ['08:00', '13:00', '17:30'],
    ['07:30', '12:30', '17:00'],
    'Sircilla → Dubbak → Siddipet → Cheriyal → Jangaon',
    'Jangaon → Cheriyal → Siddipet → Dubbak → Sircilla'
  ),
  ...makeBidirectionalCorridor(
    'MNT1',
    'Palle Velugu',
    'TS-22-Z-0404',
    ['karimnagar', 'sulthanabad', 'peddapalli', 'manthani', 'kataram', 'bhupalpally'],
    [0, 25, 45, 82, 115, 145],
    ['08:00', '13:00', '17:30'],
    ['07:30', '12:30', '17:00'],
    'Karimnagar → Peddapalli → Manthani → Bhupalpally',
    'Bhupalpally → Manthani → Peddapalli → Karimnagar'
  ),
  ...makeBidirectionalCorridor(
    'MNC1',
    'Express',
    'TS-19-Z-0205',
    ['karimnagar', 'jagtial', 'dharmapuri', 'luxettipet', 'mancherial', 'bellampalli', 'asifabad', 'kagaznagar', 'sirpur'],
    [0, 58, 90, 118, 145, 175, 225, 260, 295],
    ['07:30', '12:30', '17:30'],
    ['06:30', '11:30', '16:00'],
    'Karimnagar → Dharmapuri → Mancherial → Asifabad → Sirpur',
    'Sirpur → Asifabad → Mancherial → Dharmapuri → Karimnagar'
  ),
  ...makeBidirectionalCorridor(
    'CHN1',
    'Palle Velugu',
    'TS-19-Z-0290',
    ['mancherial', 'chennur', 'mahadevpur', 'kaleshwaram'],
    [0, 52, 78, 98],
    ['08:30', '13:30', '17:30'],
    ['07:30', '12:30', '16:30'],
    'Mancherial → Chennur → Mahadevpur → Kaleshwaram',
    'Kaleshwaram → Mahadevpur → Chennur → Mancherial'
  ),
  ...makeBidirectionalCorridor(
    'ADB1',
    'Garuda Plus',
    'TS-01-Z-9001',
    ['mgbs', 'secunderabad-jbs', 'paradise', 'bowenpally', 'kompally', 'medchal', 'toopran', 'biknoor', 'kamareddy', 'dichpally', 'armoor', 'balkonda', 'nirmal', 'ichoda', 'adilabad'],
    [0, 22, 28, 36, 48, 62, 90, 130, 148, 185, 205, 220, 255, 305, 345],
    ['07:00', '12:00', '17:30'],
    ['06:00', '11:00', '16:00'],
    'MGBS → JBS → Kamareddy → Nirmal → Adilabad',
    'Adilabad → Nirmal → Kamareddy → JBS → MGBS'
  ),
  ...makeBidirectionalCorridor(
    'ADB2',
    'Palle Velugu',
    'TS-01-Z-9044',
    ['adilabad', 'boath', 'ichoda', 'utnoor', 'jannaram', 'luxettipet', 'mancherial'],
    [0, 42, 65, 105, 155, 190, 220],
    ['07:30', '12:30', '17:00'],
    ['07:00', '12:00', '16:30'],
    'Adilabad → Boath → Utnoor → Jannaram → Mancherial',
    'Mancherial → Jannaram → Utnoor → Boath → Adilabad'
  ),
  ...makeBidirectionalCorridor(
    'NZB1',
    'Super Luxury',
    'TS-16-Z-4401',
    ['mgbs', 'secunderabad-jbs', 'paradise', 'bowenpally', 'kompally', 'medchal', 'toopran', 'kamareddy', 'dichpally', 'nizamabad', 'bodhan', 'varni', 'banswada'],
    [0, 22, 28, 36, 46, 60, 88, 142, 180, 202, 240, 265, 295],
    ['07:30', '12:30', '17:30'],
    ['06:30', '11:30', '16:00'],
    'MGBS → JBS → Kamareddy → Nizamabad → Bodhan → Banswada',
    'Banswada → Bodhan → Nizamabad → Kamareddy → JBS → MGBS'
  ),
  ...makeBidirectionalCorridor(
    'NZB2',
    'Express',
    'TS-16-Z-4418',
    ['nizamabad', 'armoor', 'morthad', 'metpally', 'korutla', 'jagtial', 'karimnagar'],
    [0, 35, 58, 80, 98, 128, 185],
    ['08:00', '13:00', '17:30'],
    ['07:30', '12:30', '17:00'],
    'Nizamabad → Armoor → Morthad → Jagtial → Karimnagar',
    'Karimnagar → Jagtial → Morthad → Armoor → Nizamabad'
  ),
  ...makeBidirectionalCorridor(
    'NRM1',
    'Express',
    'TS-18-Z-0701',
    ['nizamabad', 'balkonda', 'nirmal', 'khanapur-nml', 'jannaram'],
    [0, 38, 68, 105, 145],
    ['08:30', '13:30', '17:30'],
    ['07:30', '12:30', '16:30'],
    'Nizamabad → Nirmal → Khanapur → Jannaram',
    'Jannaram → Khanapur → Nirmal → Nizamabad'
  ),
  ...makeBidirectionalCorridor(
    'NRM2',
    'Express',
    'TS-18-Z-0718',
    ['bodhan', 'mudhole', 'bhainsa', 'nirmal'],
    [0, 40, 62, 112],
    ['08:00', '13:00', '17:30'],
    ['08:00', '13:00', '17:00'],
    'Bodhan → Mudhole → Bhainsa → Nirmal',
    'Nirmal → Bhainsa → Mudhole → Bodhan'
  ),
  ...makeBidirectionalCorridor(
    'KMR1',
    'Palle Velugu',
    'TS-17-Z-0208',
    ['kamareddy', 'yellareddy', 'banswada', 'bichkunda'],
    [0, 45, 75, 105],
    ['08:00', '13:30', '17:30'],
    ['07:30', '12:30', '17:00'],
    'Kamareddy → Yellareddy → Banswada → Bichkunda',
    'Bichkunda → Banswada → Yellareddy → Kamareddy'
  ),
  ...makeBidirectionalCorridor(
    'VF1',
    'Palle Velugu',
    'TS-07-Z-8101',
    ['padara', 'achampet', 'kalwakurthy', 'urakonda', 'talakondapally', 'amangal', 'madgul'],
    [0, 35, 95, 125, 150, 175, 200],
    ['06:30', '12:00', '16:30'],
    ['07:00', '12:30', '17:00'],
    'Padara → Achampet → Kalwakurthy → Amangal → Madgul',
    'Madgul → Amangal → Kalwakurthy → Achampet → Padara'
  ),
  ...makeBidirectionalCorridor(
    'VF2',
    'Palle Velugu',
    'TS-07-Z-8102',
    ['shadnagar', 'shabad', 'kulkacharla', 'vikarabad', 'yalal', 'tandur'],
    [0, 30, 62, 102, 132, 158],
    ['07:00', '12:15', '16:45'],
    ['07:15', '12:30', '17:00'],
    'Shadnagar → Shabad → Kulkacharla → Vikarabad → Yalal → Tandur',
    'Tandur → Yalal → Vikarabad → Kulkacharla → Shabad → Shadnagar'
  ),
  ...makeBidirectionalCorridor(
    'VF3',
    'Palle Velugu',
    'TS-05-Z-8103',
    ['nalgonda', 'marriguda', 'miryalaguda', 'damercherla', 'mattampally', 'kodad', 'munagala', 'suryapet'],
    [0, 48, 96, 126, 156, 192, 212, 240],
    ['06:45', '11:45', '16:30'],
    ['07:00', '12:00', '16:45'],
    'Nalgonda → Marriguda → Miryalaguda → Kodad → Suryapet',
    'Suryapet → Kodad → Miryalaguda → Marriguda → Nalgonda'
  ),
  ...makeBidirectionalCorridor(
    'VF4',
    'Palle Velugu',
    'TS-30-Z-8104',
    ['yadagirigutta', 'kolanupaka', 'bachannapet', 'jangaon', 'kesamudram', 'mahabubabad', 'kuravi'],
    [0, 28, 52, 78, 128, 160, 185],
    ['07:15', '12:30', '17:00'],
    ['06:45', '11:45', '16:30'],
    'Yadagirigutta → Kolanupaka → Jangaon → Mahabubabad → Kuravi',
    'Kuravi → Mahabubabad → Jangaon → Kolanupaka → Yadagirigutta'
  ),
  ...makeBidirectionalCorridor(
    'VF5',
    'Palle Velugu',
    'TS-04-Z-8105',
    ['khammam', 'bonakal', 'yerrupalem', 'karepalli', 'bhadrachalam', 'dummugudem', 'mangapet', 'wazedu'],
    [0, 34, 62, 118, 185, 215, 260, 295],
    ['06:30', '11:30', '15:45'],
    ['06:15', '11:15', '15:30'],
    'Khammam → Bonakal → Karepalli → Bhadrachalam → Wazedu',
    'Wazedu → Bhadrachalam → Karepalli → Bonakal → Khammam'
  ),
  ...makeBidirectionalCorridor(
    'VF6',
    'Palle Velugu',
    'TS-02-Z-8106',
    ['wargal', 'siddipet', 'chinnakodur', 'karimnagar', 'kodimial', 'kamanpur', 'dandepally', 'mancherial', 'mandamarri'],
    [0, 42, 65, 115, 152, 215, 262, 298, 322],
    ['06:30', '11:45', '16:00'],
    ['06:30', '11:30', '15:45'],
    'Wargal → Siddipet → Karimnagar → Kodimial → Mancherial → Mandamarri',
    'Mandamarri → Mancherial → Kodimial → Karimnagar → Siddipet → Wargal'
  ),
  ...makeBidirectionalCorridor(
    'VF7',
    'Palle Velugu',
    'TS-01-Z-8107',
    ['nirmal', 'kuntala', 'adilabad', 'indervelly', 'narnoor', 'jainoor', 'kerameri', 'asifabad'],
    [0, 38, 86, 122, 148, 174, 200, 228],
    ['07:00', '12:00', '16:30'],
    ['06:45', '11:45', '16:15'],
    'Nirmal → Kuntala → Adilabad → Indervelly → Asifabad',
    'Asifabad → Kerameri → Indervelly → Adilabad → Kuntala → Nirmal'
  ),
  ...makeBidirectionalCorridor(
    'VF8',
    'Palle Velugu',
    'TS-15-Z-8108',
    ['nirmal', 'basar', 'kotagiri', 'pitlam', 'madnoor', 'sangareddy', 'kandi', 'kohir'],
    [0, 48, 86, 126, 158, 228, 248, 290],
    ['06:30', '11:30', '16:00'],
    ['06:30', '11:30', '16:00'],
    'Nirmal → Basar → Kotagiri → Madnoor → Sangareddy → Kandi → Kohir',
    'Kohir → Kandi → Sangareddy → Madnoor → Kotagiri → Basar → Nirmal'
  ),
  ...makeBidirectionalCorridor(
    'VF9',
    'Palle Velugu',
    'TS-33-Z-8109',
    ['gadwal', 'maldakal', 'makthal', 'krishna-nrp'],
    [0, 28, 72, 100],
    ['07:30', '13:00', '17:30'],
    ['07:30', '13:00', '17:30'],
    'Gadwal → Maldakal → Makthal → Krishna',
    'Krishna → Makthal → Maldakal → Gadwal'
  ),

  // =====================================================
  // 4. AUTHENTIC HYDERABAD METRO EXPRESS, METRO DELUXE,
  //    CITY ORDINARY & PUSHPAK AIRPORT LINER SERVICES
  // =====================================================
  ...makeBidirectionalCorridor(
    '225L',
    'Metro Express',
    'TS-09-UC-2251',
    ['lingampally', 'miyapur', 'kukatpally', 'sr-nagar', 'ameerpet', 'panjagutta', 'lakdikapul', 'koti', 'dilsukhnagar', 'lb-nagar'],
    [0, 14, 26, 38, 44, 50, 58, 68, 82, 94],
    ['06:15', '09:00', '12:30', '16:30', '19:30'],
    ['06:30', '09:30', '13:00', '17:00', '20:00'],
    'Lingampally → Ameerpet → Koti → LB Nagar',
    'LB Nagar → Koti → Ameerpet → Lingampally'
  ),
  ...makeBidirectionalCorridor(
    '90L',
    'Metro Express',
    'TS-09-UC-0901',
    ['secunderabad-jbs', 'tarnaka', 'habsiguda', 'uppal', 'nagole', 'lb-nagar'],
    [0, 14, 20, 28, 38, 48],
    ['06:00', '08:30', '11:30', '15:00', '18:30'],
    ['06:15', '08:45', '11:45', '15:15', '18:45'],
    'Secunderabad JBS → Tarnaka → Uppal → LB Nagar',
    'LB Nagar → Nagole → Uppal → Tarnaka → Secunderabad JBS'
  ),
  ...makeBidirectionalCorridor(
    '107J',
    'Metro Express',
    'TS-09-UC-1072',
    ['secunderabad-jbs', 'tarnaka', 'amberpet', 'dilsukhnagar', 'lb-nagar'],
    [0, 15, 28, 42, 54],
    ['06:45', '10:00', '13:45', '17:30'],
    ['07:00', '10:15', '14:00', '17:45'],
    'Secunderabad JBS → Amberpet → Dilsukhnagar → LB Nagar',
    'LB Nagar → Dilsukhnagar → Amberpet → Secunderabad JBS'
  ),
  ...makeBidirectionalCorridor(
    '156',
    'Metro Express',
    'TS-09-UC-1560',
    ['hayathnagar', 'vanasthalipuram', 'lb-nagar', 'dilsukhnagar', 'koti', 'nampally', 'lakdikapul', 'tolichowki', 'gachibowli'],
    [0, 10, 20, 32, 46, 54, 62, 78, 92],
    ['06:30', '09:30', '13:15', '17:15'],
    ['07:00', '10:00', '13:45', '17:45'],
    'Hayathnagar → LB Nagar → Koti → Tolichowki → Gachibowli',
    'Gachibowli → Tolichowki → Koti → LB Nagar → Hayathnagar'
  ),
  ...makeBidirectionalCorridor(
    '49M',
    'Metro Deluxe',
    'TS-09-UD-0490',
    ['secunderabad-jbs', 'paradise', 'begumpet', 'panjagutta', 'mehdipatnam'],
    [0, 8, 16, 26, 40],
    ['07:00', '10:15', '14:00', '18:00'],
    ['07:15', '10:30', '14:15', '18:15'],
    'Secunderabad JBS → Begumpet → Panjagutta → Mehdipatnam',
    'Mehdipatnam → Panjagutta → Begumpet → Secunderabad JBS'
  ),
  ...makeBidirectionalCorridor(
    '216',
    'Metro Deluxe',
    'TS-09-UD-2160',
    ['lingampally', 'gachibowli', 'tolichowki', 'mehdipatnam'],
    [0, 22, 36, 48],
    ['07:15', '10:30', '14:30', '18:30'],
    ['07:30', '10:45', '14:45', '18:45'],
    'Lingampally → Gachibowli → Tolichowki → Mehdipatnam',
    'Mehdipatnam → Tolichowki → Gachibowli → Lingampally'
  ),
  ...makeBidirectionalCorridor(
    '113I',
    'Metro Deluxe',
    'TS-09-UD-1139',
    ['mehdipatnam', 'lakdikapul', 'amberpet', 'ramanthapur', 'uppal'],
    [0, 18, 34, 42, 52],
    ['07:00', '10:45', '14:30', '18:15'],
    ['07:15', '11:00', '14:45', '18:30'],
    'Mehdipatnam → Lakdikapul → Amberpet → Uppal',
    'Uppal → Amberpet → Lakdikapul → Mehdipatnam'
  ),
  ...makeBidirectionalCorridor(
    '5K',
    'City Ordinary',
    'TS-09-UC-0050',
    ['secunderabad-jbs', 'paradise', 'lakdikapul', 'mehdipatnam'],
    [0, 8, 24, 38],
    ['06:30', '09:45', '13:30', '17:30'],
    ['06:45', '10:00', '13:45', '17:45'],
    'Secunderabad JBS → Lakdikapul → Mehdipatnam',
    'Mehdipatnam → Lakdikapul → Secunderabad JBS'
  ),
  ...makeBidirectionalCorridor(
    '280',
    'City Ordinary',
    'TS-09-UC-2800',
    ['secunderabad-jbs', 'tarnaka', 'habsiguda', 'uppal', 'pocharam', 'ghatkesar'],
    [0, 14, 21, 30, 44, 56],
    ['06:45', '10:15', '14:00', '17:45'],
    ['07:00', '10:30', '14:15', '18:00'],
    'Secunderabad JBS → Uppal → Pocharam → Ghatkesar',
    'Ghatkesar → Pocharam → Uppal → Secunderabad JBS'
  ),
  ...makeBidirectionalCorridor(
    '299',
    'City Ordinary',
    'TS-09-UC-2990',
    ['hayathnagar', 'vanasthalipuram', 'lb-nagar', 'dilsukhnagar', 'koti', 'mgbs'],
    [0, 10, 20, 32, 46, 54],
    ['06:00', '09:00', '12:30', '16:00', '19:15'],
    ['06:30', '09:30', '13:00', '16:30', '19:45'],
    'Hayathnagar → LB Nagar → Dilsukhnagar → MGBS',
    'MGBS → Dilsukhnagar → LB Nagar → Hayathnagar'
  ),
  ...makeBidirectionalCorridor(
    '252N',
    'City Ordinary',
    'TS-09-UC-2520',
    ['shamshabad', 'aramghar', 'nehru-zoological-park', 'bahadurpura', 'afzalgunj'],
    [0, 22, 36, 42, 54],
    ['06:00', '07:30', '09:00', '10:30', '12:00', '13:30', '15:00', '16:30', '18:00', '19:30', '21:00'],
    ['06:15', '07:45', '09:15', '10:45', '12:15', '13:45', '15:15', '16:45', '18:15', '19:45', '21:15'],
    'Shamshabad → Aramghar → Nehru Zoological Park → Bahadurpura → Afzalgunj',
    'Afzalgunj → Bahadurpura → Nehru Zoological Park → Aramghar → Shamshabad'
  ),
  ...makeBidirectionalCorridor(
    '251A',
    'Metro Express',
    'TS-09-UC-2515',
    ['shamshabad', 'aramghar', 'nehru-zoological-park', 'bahadurpura', 'charminar', 'afzalgunj', 'mgbs'],
    [0, 20, 32, 38, 46, 54, 62],
    ['06:30', '08:15', '10:00', '11:45', '13:30', '15:15', '17:00', '18:45', '20:30', '22:00'],
    ['06:45', '08:30', '10:15', '12:00', '13:45', '15:30', '17:15', '19:00', '20:45', '22:15'],
    'Shamshabad → Aramghar → Nehru Zoological Park → Bahadurpura → MGBS',
    'MGBS → Afzalgunj → Charminar → Bahadurpura → Nehru Zoological Park → Aramghar → Shamshabad'
  ),
  ...makeBidirectionalCorridor(
    '251V',
    'City Ordinary',
    'TS-09-UC-2518',
    ['kacharam', 'vardhaman-college', 'sultanpally-x-roads', 'narkhoda', 'rallaguda', 'shamshabad', 'aramghar', 'attapur', 'mehdipatnam'],
    [0, 5, 11, 18, 24, 32, 54, 68, 82],
    ['07:30', '09:05', '11:00', '13:15', '15:30', '17:15', '18:45'],
    ['07:00', '08:25', '10:30', '12:45', '15:00', '16:45', '18:30'],
    'Kacharam → Vardhaman College → Shamshabad → Aramghar → Mehdipatnam',
    'Mehdipatnam → Aramghar → Shamshabad → Rallaguda → Vardhaman College → Kacharam'
  ),
  ...makeBidirectionalCorridor(
    '300',
    'Metro Express',
    'TS-09-UC-3001',
    ['mehdipatnam', 'attapur', 'aramghar', 'chandrayangutta', 'santoshnagar', 'lb-nagar', 'nagole', 'uppal'],
    [0, 14, 28, 42, 52, 66, 78, 90],
    ['06:15', '08:00', '10:00', '12:15', '14:30', '16:45', '19:00'],
    ['06:30', '08:15', '10:15', '12:30', '14:45', '17:00', '19:15'],
    'Mehdipatnam → Aramghar → Chandrayangutta → LB Nagar → Uppal',
    'Uppal → Nagole → LB Nagar → Chandrayangutta → Aramghar → Mehdipatnam'
  ),
  ...makeBidirectionalCorridor(
    'AJ',
    'Pushpak',
    'TS-09-AC-0010',
    ['miyapur', 'kukatpally', 'gachibowli', 'shamshabad'],
    [0, 14, 38, 72],
    ['05:00', '08:00', '11:30', '15:00', '18:30', '21:30'],
    ['05:30', '08:30', '12:00', '15:30', '19:00', '22:00'],
    'Pushpak AJ: Miyapur → Gachibowli → Shamshabad RGIA',
    'Pushpak AJ: Shamshabad RGIA → Gachibowli → Miyapur'
  ),
  ...makeBidirectionalCorridor(
    'AL',
    'Pushpak',
    'TS-09-AC-0012',
    ['secunderabad-jbs', 'tarnaka', 'uppal', 'nagole', 'lb-nagar', 'pahadi-shareef', 'shamshabad'],
    [0, 14, 26, 36, 46, 68, 86],
    ['05:15', '08:30', '12:00', '15:30', '19:00', '22:00'],
    ['05:45', '09:00', '12:30', '16:00', '19:30', '22:15'],
    'Pushpak AL: JBS → Uppal → LB Nagar → Shamshabad RGIA',
    'Pushpak AL: Shamshabad RGIA → LB Nagar → Uppal → JBS'
  ),
  ...makeBidirectionalCorridor(
    'AC',
    'Pushpak',
    'TS-09-AC-0003',
    ['secunderabad-jbs', 'begumpet', 'panjagutta', 'mehdipatnam', 'aramghar', 'shamshabad'],
    [0, 14, 22, 36, 54, 72],
    ['05:30', '09:00', '12:30', '16:00', '19:30'],
    ['06:00', '09:30', '13:00', '16:30', '20:00'],
    'Pushpak AC: JBS → Begumpet → Mehdipatnam → Shamshabad RGIA',
    'Pushpak AC: Shamshabad RGIA → Mehdipatnam → Begumpet → JBS'
  ),
  ...makeBidirectionalCorridor(
    'AA',
    'Pushpak',
    'TS-09-AC-0001',
    ['secunderabad-jbs', 'paradise', 'nampally', 'afzalgunj', 'mgbs', 'aramghar', 'shamshabad'],
    [0, 8, 22, 30, 36, 54, 72],
    ['05:45', '09:15', '13:00', '16:45', '20:15'],
    ['06:15', '09:45', '13:30', '17:15', '20:45'],
    'Pushpak AA: JBS → Nampally → Afzalgunj → Shamshabad RGIA',
    'Pushpak AA: Shamshabad RGIA → Afzalgunj → Nampally → JBS'
  ),

  // =====================================================
  // 5. INDRA AC & LAHARI AC SLEEPER INTERCITY SERVICES
  // =====================================================
  ...makeBidirectionalCorridor(
    'WGL-IND',
    'Indra AC',
    'TS-03-Z-6101',
    ['mgbs', 'uppal', 'bhongir', 'jangaon', 'hanumakonda', 'warangal'],
    [0, 24, 62, 102, 152, 166],
    ['06:45', '10:30', '14:30', '18:30'],
    ['06:30', '10:30', '14:30', '18:30'],
    'MGBS → Uppal → Bhongir → Jangaon → Warangal (Indra AC)',
    'Warangal → Jangaon → Bhongir → Uppal → MGBS (Indra AC)'
  ),
  ...makeBidirectionalCorridor(
    'KRM-IND',
    'Indra AC',
    'TS-02-Z-6201',
    ['mgbs', 'secunderabad-jbs', 'gajwel', 'siddipet', 'karimnagar'],
    [0, 22, 76, 110, 174],
    ['06:30', '10:45', '15:00', '19:00'],
    ['06:15', '10:30', '14:45', '18:45'],
    'MGBS → JBS → Gajwel → Siddipet → Karimnagar (Indra AC)',
    'Karimnagar → Siddipet → Gajwel → JBS → MGBS (Indra AC)'
  ),
  ...makeBidirectionalCorridor(
    'KHM-IND',
    'Indra AC',
    'TS-04-Z-6301',
    ['mgbs', 'lb-nagar', 'choutuppal', 'suryapet', 'khammam', 'kothagudem'],
    [0, 20, 58, 128, 192, 268],
    ['06:30', '11:00', '15:30'],
    ['06:00', '10:30', '15:00'],
    'MGBS → LB Nagar → Suryapet → Khammam → Kothagudem (Indra AC)',
    'Kothagudem → Khammam → Suryapet → LB Nagar → MGBS (Indra AC)'
  ),
  ...makeBidirectionalCorridor(
    'NZB-IND',
    'Indra AC',
    'TS-16-Z-6401',
    ['mgbs', 'secunderabad-jbs', 'medchal', 'kamareddy', 'nizamabad'],
    [0, 22, 54, 122, 178],
    ['06:45', '11:15', '15:45', '19:15'],
    ['06:30', '11:00', '15:30', '19:00'],
    'MGBS → JBS → Medchal → Kamareddy → Nizamabad (Indra AC)',
    'Nizamabad → Kamareddy → Medchal → JBS → MGBS (Indra AC)'
  ),
  ...makeBidirectionalCorridor(
    'MBN-IND',
    'Indra AC',
    'TS-06-Z-6501',
    ['mgbs', 'aramghar', 'shamshabad', 'shadnagar', 'jadcherla', 'mahabubnagar'],
    [0, 18, 28, 60, 92, 118],
    ['07:00', '11:00', '15:00', '19:00'],
    ['06:45', '10:45', '14:45', '18:45'],
    'MGBS → Shamshabad → Shadnagar → Mahabubnagar (Indra AC)',
    'Mahabubnagar → Shadnagar → Shamshabad → MGBS (Indra AC)'
  ),
  ...makeBidirectionalCorridor(
    'SLM-IND',
    'Indra AC',
    'TS-31-Z-6601',
    ['mgbs', 'kalwakurthy', 'achampet', 'mannanur', 'srisailam'],
    [0, 88, 136, 162, 212],
    ['07:00', '13:30'],
    ['08:00', '15:00'],
    'MGBS → Kalwakurthy → Achampet → Srisailam (Indra AC)',
    'Srisailam → Achampet → Kalwakurthy → MGBS (Indra AC)'
  ),
  ...makeBidirectionalCorridor(
    'ADB-LAH',
    'Lahari',
    'TS-01-Z-9901',
    ['mgbs', 'secunderabad-jbs', 'kamareddy', 'armoor', 'nirmal', 'adilabad'],
    [0, 22, 128, 178, 222, 304],
    ['19:30', '21:15'],
    ['19:15', '21:00'],
    'MGBS → JBS → Kamareddy → Nirmal → Adilabad (Lahari AC)',
    'Adilabad → Nirmal → Kamareddy → JBS → MGBS (Lahari AC)'
  ),
  ...makeBidirectionalCorridor(
    'BHM-LAH',
    'Lahari',
    'TS-28-Z-9902',
    ['mgbs', 'lb-nagar', 'suryapet', 'khammam', 'kothagudem', 'bhadrachalam'],
    [0, 20, 128, 192, 268, 326],
    ['19:45', '21:30'],
    ['19:30', '21:15'],
    'MGBS → Suryapet → Khammam → Kothagudem → Bhadrachalam (Lahari AC)',
    'Bhadrachalam → Kothagudem → Khammam → Suryapet → MGBS (Lahari AC)'
  ),
];

export const BUILTIN_DATASET: TransitDataset = {
  label: 'Telangana Statewide Local & Inter-District Network',
  stops: TELANGANA_STOPS,
  routesMeta: BUILTIN_ROUTES_META,
  trips: BUILTIN_TRIPS,
};
