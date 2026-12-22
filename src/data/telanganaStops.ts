export interface StopNode {
  id: string;
  name: string;
  district: string;
  region: string;
  lat: number;
  lng: number;
  aliases?: string[];
  note?: string;
  isHub?: boolean;
  mapX: number;
  mapY: number;
}

const MIN_LAT = 15.80;
const MAX_LAT = 19.80;
const MIN_LNG = 77.30;
const MAX_LNG = 81.05;

export function projectTelangana(lat: number, lng: number): { mapX: number; mapY: number } {
  const normX = (lng - MIN_LNG) / (MAX_LNG - MIN_LNG);
  const normY = (MAX_LAT - lat) / (MAX_LAT - MIN_LAT);
  const mapX = Math.round(55 + Math.max(0, Math.min(1, normX)) * 890);
  const mapY = Math.round(45 + Math.max(0, Math.min(1, normY)) * 550);
  return { mapX, mapY };
}

interface RawStop {
  id: string;
  name: string;
  district: string;
  region: string;
  lat: number;
  lng: number;
  aliases?: string[];
  note?: string;
  isHub?: boolean;
}

const RAW_STOPS: RawStop[] = [
  // ==========================================
  // HYDERABAD & SUBURBAN CITY BUS STOPS
  // ==========================================
  { id: 'mgbs', name: 'MGBS, Hyderabad', district: 'Hyderabad', region: 'Imlibun Central Bus Station', lat: 17.378, lng: 78.481, aliases: ['hyderabad', 'hyd', 'imlibun', 'mahatma gandhi bus station'], isHub: true },
  { id: 'afzalgunj', name: 'Afzalgunj, Hyderabad', district: 'Hyderabad', region: 'Central Hyderabad · Musi South', lat: 17.372, lng: 78.472, aliases: ['afzalgunj', 'osmania hospital', 'nayapul'], isHub: true },
  { id: 'koti', name: 'Koti Bus Terminal', district: 'Hyderabad', region: 'Central Hyderabad', lat: 17.386, lng: 78.484, aliases: ['koti', 'sultan bazar', 'abids'] },
  { id: 'nampally', name: 'Nampally', district: 'Hyderabad', region: 'Central Hyderabad', lat: 17.391, lng: 78.467, aliases: ['nampally station', 'abids'] },
  { id: 'lakdikapul', name: 'Lakdikapul', district: 'Hyderabad', region: 'Central Hyderabad', lat: 17.405, lng: 78.463, aliases: ['khairatabad', 'saifabad'] },
  { id: 'panjagutta', name: 'Panjagutta', district: 'Hyderabad', region: 'Central-West Hyderabad', lat: 17.426, lng: 78.451, aliases: ['punjagutta', 'banjara hills', 'somajiguda'] },
  { id: 'ameerpet', name: 'Ameerpet', district: 'Hyderabad', region: 'Central-West Hyderabad', lat: 17.437, lng: 78.448, aliases: ['jubilee hills', 'madhura nagar'], isHub: true },
  { id: 'sr-nagar', name: 'SR Nagar', district: 'Hyderabad', region: 'West Hyderabad', lat: 17.444, lng: 78.442, aliases: ['sanjeeva reddy nagar', 'erragadda'] },
  { id: 'kukatpally', name: 'Kukatpally (KPHB)', district: 'Medchal-Malkajgiri', region: 'NH65 North-West Hyderabad', lat: 17.494, lng: 78.399, aliases: ['kphb', 'jntu', 'moosapet'], isHub: true },
  { id: 'miyapur', name: 'Miyapur X Roads', district: 'Medchal-Malkajgiri', region: 'NH65 West Hyderabad', lat: 17.497, lng: 78.356, aliases: ['miyapur', 'nizampet', 'bachupally'], isHub: true },
  { id: 'lingampally', name: 'BHEL / Lingampally', district: 'Ranga Reddy', region: 'West Hyderabad', lat: 17.494, lng: 78.316, aliases: ['chandanagar', 'bhel', 'nallagandla'] },
  { id: 'gachibowli', name: 'Gachibowli', district: 'Ranga Reddy', region: 'ORR West Hyderabad', lat: 17.440, lng: 78.348, aliases: ['hitech city', 'kondapur', 'madhapur', 'nanakramguda'] },
  { id: 'mehdipatnam', name: 'Mehdipatnam', district: 'Hyderabad', region: 'West Hyderabad Hub', lat: 17.395, lng: 78.440, aliases: ['asif nagar', 'humayun nagar', 'masab tank'], isHub: true },
  { id: 'tolichowki', name: 'Tolichowki', district: 'Hyderabad', region: 'West Hyderabad', lat: 17.398, lng: 78.414, aliases: ['shaikpet', 'golconda', 'manikonda'] },
  { id: 'attapur', name: 'Attapur', district: 'Ranga Reddy', region: 'PVNR Expressway', lat: 17.367, lng: 78.431, aliases: ['hyderguda', 'uppuguda'] },
  { id: 'aramghar', name: 'Aramghar X Roads', district: 'Ranga Reddy', region: 'NH44 South Hyderabad', lat: 17.326, lng: 78.439, aliases: ['shivrampally', 'mailardevpally'], isHub: true },
  { id: 'rajendranagar', name: 'Rajendranagar', district: 'Ranga Reddy', region: 'South-West Hyderabad', lat: 17.319, lng: 78.404, aliases: ['budvel', 'kismatpur', 'himayat sagar'] },
  { id: 'shamshabad', name: 'Shamshabad Bus Stand', district: 'Ranga Reddy', region: 'RGIA Airport Corridor', lat: 17.259, lng: 78.397, aliases: ['rgia', 'airport', 'mamidipally', 'shamshabad'], isHub: true },
  { id: 'rallaguda', name: 'Rallaguda', district: 'Ranga Reddy', region: 'Shamshabad – Kacharam Rd', lat: 17.246, lng: 78.374, aliases: ['rallaguda cross', 'doddi'] },
  { id: 'narkhoda', name: 'Narkhoda', district: 'Ranga Reddy', region: 'Shamshabad Mandal · 251V', lat: 17.242, lng: 78.352, aliases: ['narkuda', 'oasis school'] },
  { id: 'sultanpally-x-roads', name: 'Sultanpally X Roads', district: 'Ranga Reddy', region: 'Shamshabad Mandal · 251V', lat: 17.244, lng: 78.332, aliases: ['sultanpally', 'sultanpalli'] },
  { id: 'vardhaman-college', name: 'Vardhaman College of Engineering', district: 'Ranga Reddy', region: 'Kacharam · Shamshabad Mandal', lat: 17.2545, lng: 78.3077, aliases: ['vardhaman', 'vce', 'vardhaman college', 'vardhaman engineering college', 'nagarguda', 'shamshabad college'] },
  { id: 'kacharam', name: 'Kacharam', district: 'Ranga Reddy', region: 'Shamshabad Mandal Village · 251V', lat: 17.260, lng: 78.299, aliases: ['kacharam village', 'vardhaman kacharam'] },
  { id: 'nehru-zoological-park', name: 'Nehru Zoological Park', district: 'Hyderabad', region: 'Bahadurpura · Old City South', lat: 17.350, lng: 78.451, aliases: ['zoo park', 'nehru zoo', 'hyderabad zoo', 'mir alam tank', 'tadban', 'zoo'] },
  { id: 'bahadurpura', name: 'Bahadurpura', district: 'Hyderabad', region: 'Old City · NH44 Link', lat: 17.358, lng: 78.460, aliases: ['bahadurpura x roads', 'kishanbagh', 'zoo park junction'], isHub: true },
  { id: 'charminar', name: 'Charminar', district: 'Hyderabad', region: 'Old City', lat: 17.361, lng: 78.474, aliases: ['madina', 'shalibanda'] },
  { id: 'falaknuma', name: 'Falaknuma', district: 'Hyderabad', region: 'South Old City', lat: 17.334, lng: 78.469, aliases: ['barkas', 'jahanuma'] },
  { id: 'chandrayangutta', name: 'Chandrayangutta', district: 'Hyderabad', region: 'South Hyderabad', lat: 17.326, lng: 78.477, aliases: ['bandlaguda', 'kanchanbagh'], isHub: true },
  { id: 'santoshnagar', name: 'Santoshnagar', district: 'Hyderabad', region: 'South-East Hyderabad', lat: 17.345, lng: 78.504, aliases: ['midhani', 'champapet', 'is sadan'] },
  { id: 'dilsukhnagar', name: 'Dilsukhnagar', district: 'Hyderabad', region: 'East-South Hyderabad', lat: 17.369, lng: 78.526, aliases: ['dsnr', 'chaitanyapuri', 'kothapet', 'malakpet'], isHub: true },
  { id: 'lb-nagar', name: 'LB Nagar', district: 'Ranga Reddy', region: 'NH65 South-East Hub', lat: 17.345, lng: 78.552, aliases: ['lbnagar', 'karmanghat', 'bn reddy nagar'], isHub: true },
  { id: 'vanasthalipuram', name: 'Vanasthalipuram', district: 'Ranga Reddy', region: 'NH65 East', lat: 17.331, lng: 78.574, aliases: ['panama godowns', 'chintalkunta'] },
  { id: 'hayathnagar', name: 'Hayathnagar', district: 'Ranga Reddy', region: 'Vijayawada Hwy', lat: 17.326, lng: 78.605, aliases: ['koheda', 'pasumamula'] },
  { id: 'pedda-amberpet', name: 'Pedda Amberpet', district: 'Ranga Reddy', region: 'ORR Exit 11 · NH65', lat: 17.314, lng: 78.641, aliases: ['amberpet orr', 'tatti annaram'] },
  { id: 'abdullapurmet', name: 'Abdullapurmet', district: 'Ranga Reddy', region: 'NH65 Outer', lat: 17.305, lng: 78.672, aliases: ['inampuda', 'deshmukhi'] },
  { id: 'amberpet', name: 'Amberpet', district: 'Hyderabad', region: 'East Hyderabad', lat: 17.392, lng: 78.518, aliases: ['kachiguda', 'golnaka'] },
  { id: 'ramanthapur', name: 'Ramanthapur', district: 'Hyderabad', region: 'East Hyderabad', lat: 17.395, lng: 78.538, aliases: ['amberpet', 'tv studio'] },
  { id: 'uppal', name: 'Uppal Ring Road', district: 'Medchal-Malkajgiri', region: 'NH163 East Hub', lat: 17.402, lng: 78.560, aliases: ['uppal x road', 'boduppal', 'peerzadiguda'], isHub: true },
  { id: 'nagole', name: 'Nagole', district: 'Medchal-Malkajgiri', region: 'East Hyderabad', lat: 17.376, lng: 78.560, aliases: ['bandlaguda nagole', 'alkapuri'] },
  { id: 'habsiguda', name: 'Habsiguda', district: 'Hyderabad', region: 'East Hyderabad', lat: 17.419, lng: 78.540, aliases: ['nacharam', 'ngri'] },
  { id: 'tarnaka', name: 'Tarnaka', district: 'Hyderabad', region: 'Secunderabad East', lat: 17.428, lng: 78.532, aliases: ['lalapet', 'mettuguda'] },
  { id: 'secunderabad-jbs', name: 'Secunderabad Jubilee Bus Station', district: 'Hyderabad', region: 'Secunderabad (JBS)', lat: 17.448, lng: 78.498, aliases: ['jbs', 'secbad', 'secunderabad', 'jubilee bus station'], isHub: true },
  { id: 'paradise', name: 'Paradise Circle', district: 'Hyderabad', region: 'Secunderabad', lat: 17.441, lng: 78.487, aliases: ['patny', 'ranigunj'] },
  { id: 'begumpet', name: 'Begumpet', district: 'Hyderabad', region: 'Central-North Hyderabad', lat: 17.444, lng: 78.466, aliases: ['prakash nagar', 'rasoolpura'] },
  { id: 'bowenpally', name: 'Bowenpally', district: 'Hyderabad', region: 'NH44 North Exit', lat: 17.468, lng: 78.475, aliases: ['suchitra', 'tadbund'] },
  { id: 'alwal', name: 'Alwal', district: 'Medchal-Malkajgiri', region: 'North Secunderabad', lat: 17.501, lng: 78.508, aliases: ['lothkunta', 'bolaram'] },
  { id: 'ecil', name: 'ECIL X Roads', district: 'Medchal-Malkajgiri', region: 'North-East Hyderabad', lat: 17.469, lng: 78.564, aliases: ['kushaiguda', 'cherlapally', 'kapra'] },
  { id: 'kompally', name: 'Kompally', district: 'Medchal-Malkajgiri', region: 'NH44 North', lat: 17.537, lng: 78.485, aliases: ['gundlapochampally', 'dulapally'] },
  { id: 'medchal', name: 'Medchal', district: 'Medchal-Malkajgiri', region: 'NH44 North Mandal', lat: 17.630, lng: 78.484, aliases: ['athvelly', 'kistapur'] },
  { id: 'shamirpet', name: 'Shamirpet', district: 'Medchal-Malkajgiri', region: 'Rajiv Rahadari', lat: 17.596, lng: 78.573, aliases: ['thumkunta', 'turkapally shamirpet'] },
  { id: 'pocharam', name: 'Pocharam / Narapally', district: 'Medchal-Malkajgiri', region: 'NH163 Warangal Hwy', lat: 17.432, lng: 78.636, aliases: ['narapally', 'jodimetla', 'infosys pocharam'] },
  { id: 'ghatkesar', name: 'Ghatkesar', district: 'Medchal-Malkajgiri', region: 'NH163 Warangal Hwy', lat: 17.451, lng: 78.682, aliases: ['edulabad', 'ankushapur'] },

  // ==========================================
  // NAGARKURNOOL & SRISAILAM VILLAGE CORRIDOR
  // ==========================================
  {
    id: 'kondareddypally',
    name: 'Kondareddypally',
    district: 'Nagarkurnool',
    region: 'Vangoor Mandal · Village Stop',
    lat: 16.585,
    lng: 78.590,
    aliases: ['kondareddypalle', 'kondareddipally', 'vangoor kondareddypally'],
    note: 'Village stop in Vangoor Mandal (Nagarkurnool), served by K121 toward Kalwakurthy & MGBS. For Keshampet Mandal (Route 532 to Shamshabad), choose "Kondareddypally (Keshampet)".',
  },
  {
    id: 'kondapreddypally',
    name: 'Kondapreddypally',
    district: 'Nagarkurnool',
    region: 'Kalwakurthy Belt · Village Stop',
    lat: 16.535,
    lng: 78.545,
    aliases: ['kondapreddypalle'],
    note: 'Distinct village stop in the TGSRTC timetable served by early morning 532 (04:00) toward Afzalgunj.',
  },
  { id: 'vangoor', name: 'Vangoor', district: 'Nagarkurnool', region: 'Vangoor Mandal Village', lat: 16.612, lng: 78.618, aliases: ['konetipur', 'rangapur'] },
  { id: 'rachalapally', name: 'Rachalapally', district: 'Nagarkurnool', region: 'Veldanda Mandal · Village', lat: 16.662, lng: 78.578, aliases: ['rachala pally'] },
  { id: 'veldanda', name: 'Veldanda', district: 'Nagarkurnool', region: 'Veldanda Mandal Village', lat: 16.715, lng: 78.565, aliases: ['kotra', 'bollapally'] },
  { id: 'kalwakurthy', name: 'Kalwakurthy Bus Station', district: 'Nagarkurnool', region: 'Kalwakurthy Mandal', lat: 16.670, lng: 78.485, aliases: ['kalwakurthi', 'tarnikal'], isHub: true },
  { id: 'charakonda', name: 'Charakonda', district: 'Nagarkurnool', region: 'Charakonda Mandal Village', lat: 16.725, lng: 78.655, aliases: ['sirasanagandla'] },
  { id: 'uppununthala', name: 'Uppununthala', district: 'Nagarkurnool', region: 'Uppununthala Mandal Village', lat: 16.475, lng: 78.645, aliases: ['penmilla', 'molgara'] },
  { id: 'achampet', name: 'Achampet', district: 'Nagarkurnool', region: 'Achampet Mandal', lat: 16.395, lng: 78.640, aliases: ['rangapur achampet'], isHub: true },
  { id: 'balmoor', name: 'Balmoor', district: 'Nagarkurnool', region: 'Balmoor Mandal Village', lat: 16.362, lng: 78.515, aliases: ['kondanagula'] },
  { id: 'mannanur', name: 'Mannanur', district: 'Nagarkurnool', region: 'Amrabad · Nallamala Gate', lat: 16.250, lng: 78.732, aliases: ['farhabad'] },
  { id: 'amrabad', name: 'Amrabad', district: 'Nagarkurnool', region: 'Amrabad Mandal Village', lat: 16.332, lng: 78.810, aliases: ['padara', 'maddimadugu'] },
  { id: 'srisailam', name: 'Srisailam / Eegalapenta', district: 'Nagarkurnool', region: 'Nallamala Temple Corridor', lat: 16.073, lng: 78.869, aliases: ['eegalapenta', 'domalapenta', 'patalganga'] },
  { id: 'nagarkurnool', name: 'Nagarkurnool Bus Station', district: 'Nagarkurnool', region: 'Nagarkurnool HQ', lat: 16.482, lng: 78.322, aliases: ['uyyalawada', 'deshitkyal'], isHub: true },
  { id: 'tadoor', name: 'Tadoor', district: 'Nagarkurnool', region: 'Tadoor Mandal Village', lat: 16.535, lng: 78.372 },
  { id: 'bijinapally', name: 'Bijinapally', district: 'Nagarkurnool', region: 'Bijinapally Mandal Village', lat: 16.565, lng: 78.208, aliases: ['vattem', 'manganoor'] },
  { id: 'thimmajipet', name: 'Thimmajipet', district: 'Nagarkurnool', region: 'Thimmajipet Mandal Village', lat: 16.652, lng: 78.275, aliases: ['marikal'] },
  { id: 'telkapally', name: 'Telkapally', district: 'Nagarkurnool', region: 'Telkapally Mandal Village', lat: 16.462, lng: 78.442, aliases: ['gattu nellikuduru'] },
  { id: 'lingal', name: 'Lingal', district: 'Nagarkurnool', region: 'Lingal Mandal Village', lat: 16.205, lng: 78.495, aliases: ['ambagiri'] },
  { id: 'pentlavelli', name: 'Pentlavelli', district: 'Nagarkurnool', region: 'Pentlavelli Mandal Village', lat: 16.142, lng: 78.255 },
  { id: 'kollapur', name: 'Kollapur', district: 'Nagarkurnool', region: 'Kollapur Mandal', lat: 16.110, lng: 78.315, aliases: ['somasila', 'choutabetla'] },

  // ==========================================
  // RANGA REDDY VILLAGES & LOCAL STOPS
  // ==========================================
  { id: 'amangal', name: 'Amangal Bus Station', district: 'Ranga Reddy', region: 'Srisailam Hwy · Amangal', lat: 16.845, lng: 78.525, aliases: ['akuthotapally', 'madgul'], isHub: true },
  { id: 'kadthal', name: 'Kadthal', district: 'Ranga Reddy', region: 'Kadthal Mandal Village', lat: 16.955, lng: 78.500, aliases: ['maisigandi', 'mudwin'] },
  {
    id: 'kondareddypally-twd-afzalgunj',
    name: 'Kondareddypally Twd Afzalgunj',
    district: 'Ranga Reddy',
    region: 'Maheshwaram Corridor (near Hyderabad)',
    lat: 17.095,
    lng: 78.455,
    aliases: ['kondareddypally afzalgunj'],
    note: 'Located much closer to Hyderabad than Kondareddypally village (Vangoor). Served by 532 at 10:15 toward Afzalgunj.',
  },
  {
    id: 'kondareddypally-keshampet',
    name: 'Kondareddypally (Keshampet)',
    district: 'Ranga Reddy',
    region: 'Keshampet Mandal · Route 532',
    lat: 16.9327,
    lng: 78.2909,
    aliases: [
      'kondareddypally keshampet',
      'kondareddipally keshampet',
      'kondareddypalle keshampet',
      'keshampet kondareddypally',
      'kondareddipalli',
    ],
    note: 'Village in Keshampet Mandal (Ranga Reddy). Served directly by TGSRTC Route 532 toward Keshampet, Peddashapur, Shamshabad, Zoo Park, and Afzalgunj.',
  },
  {
    id: 'keshampet',
    name: 'Keshampet',
    district: 'Ranga Reddy',
    region: 'Keshampet Mandal HQ · Route 532',
    lat: 16.9532,
    lng: 78.3480,
    aliases: ['keshampeta', 'keshampet mandal'],
    isHub: true,
  },
  {
    id: 'peddashapur',
    name: 'Peddashapur',
    district: 'Ranga Reddy',
    region: 'Shamshabad Mandal · Route 532',
    lat: 17.2194,
    lng: 78.3363,
    aliases: ['pedda shapur', 'gandiguda'],
  },
  { id: 'maheshwaram-gate', name: 'Maheshwaram Gate', district: 'Ranga Reddy', region: 'Maheshwaram Mandal', lat: 17.135, lng: 78.450, aliases: ['mansanpally', 'mohabatnagar'] },
  { id: 'kandukur', name: 'Kandukur', district: 'Ranga Reddy', region: 'Kandukur Mandal Village', lat: 17.072, lng: 78.485, aliases: ['thummaloor', 'mucherla'] },
  { id: 'tukkuguda', name: 'Tukkuguda', district: 'Ranga Reddy', region: 'ORR Exit 14 · Village', lat: 17.205, lng: 78.475, aliases: ['fab city', 'raviryal'] },
  { id: 'pahadi-shareef', name: 'Pahadi Shareef', district: 'Ranga Reddy', region: 'Balapur / South Hyderabad', lat: 17.265, lng: 78.485, aliases: ['mamidipally', 'jalpally'] },
  { id: 'adibatla', name: 'Adibatla', district: 'Ranga Reddy', region: 'Sagar Hwy · Bongloor', lat: 17.235, lng: 78.545, aliases: ['bongloor', 'kongara kalan'] },
  { id: 'ibrahimpatnam', name: 'Ibrahimpatnam', district: 'Ranga Reddy', region: 'Ibrahimpatnam Mandal', lat: 17.190, lng: 78.645, aliases: ['sheriguda', 'turkayamjal'], isHub: true },
  { id: 'manchal', name: 'Manchal', district: 'Ranga Reddy', region: 'Manchal Mandal Village', lat: 17.142, lng: 78.735, aliases: ['arumulla', 'nomula'] },
  { id: 'yacharam', name: 'Yacharam', district: 'Ranga Reddy', region: 'Yacharam Mandal Village', lat: 17.054, lng: 78.685, aliases: ['nandiwanaparthy', 'medpally'] },
  { id: 'shadnagar', name: 'Shadnagar', district: 'Ranga Reddy', region: 'NH44 South · Farooqnagar', lat: 17.070, lng: 78.208, aliases: ['farooqnagar', 'chatanpally'], isHub: true },
  { id: 'nandigama', name: 'Nandigama (RR)', district: 'Ranga Reddy', region: 'Nandigama Mandal Village', lat: 17.125, lng: 78.250 },
  { id: 'kothur', name: 'Kothur', district: 'Ranga Reddy', region: 'NH44 · Kothur Mandal', lat: 17.152, lng: 78.282, aliases: ['thimmapur', 'penjerla'] },
  { id: 'moinabad', name: 'Moinabad', district: 'Ranga Reddy', region: 'Chilkur – Vikarabad Rd', lat: 17.326, lng: 78.268, aliases: ['chilkur', 'aziz nagar', 'himayathnagar'] },
  { id: 'chevella', name: 'Chevella', district: 'Ranga Reddy', region: 'Chevella Mandal Village', lat: 17.309, lng: 78.136, aliases: ['shabad', 'aloor'] },
  { id: 'shankarpally', name: 'Shankarpally', district: 'Ranga Reddy', region: 'Shankarpally Mandal', lat: 17.456, lng: 78.128, aliases: ['mokila', 'janwada'] },

  // ==========================================
  // YADADRI BHUVANAGIRI, NALGONDA & SURYAPET
  // ==========================================
  { id: 'bibinagar', name: 'Bibinagar', district: 'Yadadri Bhuvanagiri', region: 'Bibinagar Mandal Village', lat: 17.468, lng: 78.795, aliases: ['aiims bibinagar', 'guduru'] },
  { id: 'bhongir', name: 'Bhongir Bus Station', district: 'Yadadri Bhuvanagiri', region: 'Yadadri Bhuvanagiri HQ', lat: 17.515, lng: 78.888, aliases: ['bhuvanagiri', 'pagidipally'], isHub: true },
  { id: 'raigiri', name: 'Raigiri', district: 'Yadadri Bhuvanagiri', region: 'Bhongir Mandal · Village', lat: 17.542, lng: 78.925, aliases: ['yadadri cross'] },
  { id: 'yadagirigutta', name: 'Yadagirigutta Bus Station', district: 'Yadadri Bhuvanagiri', region: 'Temple Town · Yadadri', lat: 17.588, lng: 78.944, aliases: ['yadadri', 'yadagirigutta temple'], isHub: true },
  { id: 'wangapally', name: 'Wangapally', district: 'Yadadri Bhuvanagiri', region: 'Yadagirigutta Mandal Village', lat: 17.618, lng: 78.995, aliases: ['datarpally'] },
  { id: 'turkapally-ydr', name: 'Turkapally (Yadadri)', district: 'Yadadri Bhuvanagiri', region: 'M. Turkapally Village', lat: 17.685, lng: 78.820 },
  { id: 'rajapet', name: 'Rajapet', district: 'Yadadri Bhuvanagiri', region: 'Rajapet Mandal Village', lat: 17.715, lng: 78.972, aliases: ['kalvapally'] },
  { id: 'alair', name: 'Alair', district: 'Yadadri Bhuvanagiri', region: 'NH163 · Alair Mandal', lat: 17.648, lng: 79.050, aliases: ['kolanpak', 'kolanupaka'] },
  { id: 'gundala', name: 'Gundala', district: 'Yadadri Bhuvanagiri', region: 'Gundala Mandal Village', lat: 17.535, lng: 79.225 },
  { id: 'mothkur', name: 'Mothkur', district: 'Yadadri Bhuvanagiri', region: 'Mothkur Mandal Village', lat: 17.465, lng: 79.235, aliases: ['addagudur'] },
  { id: 'ramannapet', name: 'Ramannapet', district: 'Yadadri Bhuvanagiri', region: 'Ramannapet Mandal Village', lat: 17.295, lng: 79.105, aliases: ['valigonda'] },
  { id: 'valigonda', name: 'Valigonda', district: 'Yadadri Bhuvanagiri', region: 'Valigonda Mandal Village', lat: 17.376, lng: 78.985, aliases: ['vemulakonda'] },
  { id: 'pochampally', name: 'Bhoodan Pochampally', district: 'Yadadri Bhuvanagiri', region: 'Pochampally Mandal Village', lat: 17.345, lng: 78.820, aliases: ['pochampally', 'deshmukhi'] },
  { id: 'choutuppal', name: 'Choutuppal', district: 'Yadadri Bhuvanagiri', region: 'NH65 · Choutuppal Mandal', lat: 17.253, lng: 78.898, aliases: ['tangadpally', 'panthangi'], isHub: true },

  { id: 'chityal', name: 'Chityal', district: 'Nalgonda', region: 'NH65 · Chityal Mandal', lat: 17.232, lng: 79.124, aliases: ['veliminedu', 'gundrampally'] },
  { id: 'narkatpally', name: 'Narkatpally', district: 'Nalgonda', region: 'NH65 · Narkatpally', lat: 17.197, lng: 79.197, aliases: ['narketpally', 'kamineni'], isHub: true },
  { id: 'kattangur', name: 'Kattangur', district: 'Nalgonda', region: 'NH65 · Kattangur Village', lat: 17.185, lng: 79.318 },
  { id: 'nakrekal', name: 'Nakrekal', district: 'Nalgonda', region: 'NH65 · Nakrekal Mandal', lat: 17.168, lng: 79.429, aliases: ['kethepally'] },
  { id: 'nalgonda', name: 'Nalgonda Bus Station', district: 'Nalgonda', region: 'Nalgonda HQ', lat: 17.057, lng: 79.267, aliases: ['pangal nalgonda', 'nlg'], isHub: true },
  { id: 'tipparthy', name: 'Tipparthy', district: 'Nalgonda', region: 'Tipparthy Mandal Village', lat: 17.018, lng: 79.425 },
  { id: 'munugode', name: 'Munugode', district: 'Nalgonda', region: 'Munugode Mandal Village', lat: 17.071, lng: 79.088, aliases: ['chandur', 'marriguda'] },
  { id: 'chandur-nlg', name: 'Chandur (Nalgonda)', district: 'Nalgonda', region: 'Chandur Mandal Village', lat: 16.968, lng: 79.012 },
  { id: 'devarakonda', name: 'Devarakonda', district: 'Nalgonda', region: 'Devarakonda Mandal', lat: 16.697, lng: 78.926, aliases: ['konda mallepally'], isHub: true },
  { id: 'mallepally', name: 'Kondamallepally', district: 'Nalgonda', region: 'Sagar Hwy · Village', lat: 16.768, lng: 78.938 },
  { id: 'chintapally', name: 'Chintapally', district: 'Nalgonda', region: 'Sagar Hwy · Chintapally Village', lat: 16.842, lng: 78.832, aliases: ['kurmapally'] },
  { id: 'peddavoora', name: 'Peddavoora', district: 'Nalgonda', region: 'Peddavoora Mandal Village', lat: 16.678, lng: 79.168 },
  { id: 'nagarjuna-sagar', name: 'Nagarjuna Sagar (Hill Colony)', district: 'Nalgonda', region: 'Dam & Tourism Hub', lat: 16.576, lng: 79.312, aliases: ['vijayapuri', 'ethipothala'] },
  { id: 'halia', name: 'Halia (Anumula)', district: 'Nalgonda', region: 'Anumula Mandal Village', lat: 16.774, lng: 79.338, aliases: ['anumula'] },
  { id: 'nidamanoor', name: 'Nidamanoor', district: 'Nalgonda', region: 'Nidamanoor Mandal Village', lat: 16.826, lng: 79.425 },
  { id: 'miryalaguda', name: 'Miryalaguda', district: 'Nalgonda', region: 'Miryalaguda Mandal', lat: 16.873, lng: 79.566, aliases: ['vemulapally', 'damercherla'], isHub: true },

  { id: 'suryapet', name: 'Suryapet Bus Station', district: 'Suryapet', region: 'Suryapet HQ · NH65', lat: 17.141, lng: 79.620, aliases: ['chivvemla'], isHub: true },
  { id: 'thirumalagiri', name: 'Tirumalagiri', district: 'Suryapet', region: 'Tirumalagiri Mandal Village', lat: 17.442, lng: 79.486, aliases: ['nagaram'] },
  { id: 'tungaturthy', name: 'Tungaturthy', district: 'Suryapet', region: 'Tungaturthy Mandal Village', lat: 17.402, lng: 79.658, aliases: ['arvapally'] },
  { id: 'nereducherla', name: 'Nereducherla', district: 'Suryapet', region: 'Nereducherla Mandal Village', lat: 16.925, lng: 79.712, aliases: ['garidepally'] },
  { id: 'huzurnagar', name: 'Huzurnagar', district: 'Suryapet', region: 'Huzurnagar Mandal', lat: 16.898, lng: 79.878, aliases: ['mattampally', 'mellacheruvu'] },
  { id: 'kodad', name: 'Kodad', district: 'Suryapet', region: 'NH65 · Kodad Mandal', lat: 16.998, lng: 79.963, aliases: ['munagala', 'nadigudem'], isHub: true },

  // ==========================================
  // KHAMMAM & BHADRADRI KOTHAGUDEM
  // ==========================================
  { id: 'kusumanchi', name: 'Kusumanchi', district: 'Khammam', region: 'Kusumanchi Mandal Village', lat: 17.198, lng: 79.958, aliases: ['nayakangudem'] },
  { id: 'nelakondapally', name: 'Nelakondapally', district: 'Khammam', region: 'Nelakondapally Mandal Village', lat: 17.118, lng: 80.048 },
  { id: 'khammam', name: 'Khammam Bus Station', district: 'Khammam', region: 'Khammam HQ', lat: 17.247, lng: 80.151, aliases: ['kmm'], isHub: true },
  { id: 'chintakani', name: 'Chintakani', district: 'Khammam', region: 'Chintakani Mandal Village', lat: 17.145, lng: 80.228 },
  { id: 'madhira', name: 'Madhira', district: 'Khammam', region: 'Madhira Mandal', lat: 16.921, lng: 80.371, aliases: ['bonakal', 'yerrupalem'] },
  { id: 'wyra', name: 'Wyra', district: 'Khammam', region: 'Wyra Mandal Village', lat: 17.196, lng: 80.354, aliases: ['konijerla'] },
  { id: 'thallada', name: 'Thallada', district: 'Khammam', region: 'Thallada Mandal Village', lat: 17.221, lng: 80.448, aliases: ['enkoor'] },
  { id: 'kalluru', name: 'Kalluru', district: 'Khammam', region: 'Kalluru Mandal Village', lat: 17.198, lng: 80.568, aliases: ['penuballi'] },
  { id: 'sathupalli', name: 'Sathupalli', district: 'Khammam', region: 'Sathupalli Mandal', lat: 17.209, lng: 80.838, aliases: ['vemsoor'] },

  { id: 'yellandu', name: 'Yellandu', district: 'Bhadradri Kothagudem', region: 'Yellandu Mandal', lat: 17.599, lng: 80.329, aliases: ['karepalli', 'tekulapalli'] },
  { id: 'julurpad', name: 'Julurpad', district: 'Bhadradri Kothagudem', region: 'Julurpad Mandal Village', lat: 17.372, lng: 80.468 },
  { id: 'kothagudem', name: 'Kothagudem Bus Station', district: 'Bhadradri Kothagudem', region: 'Bhadradri Kothagudem HQ', lat: 17.551, lng: 80.619, aliases: ['chunchupally'], isHub: true },
  { id: 'palvancha', name: 'Palvancha', district: 'Bhadradri Kothagudem', region: 'Palvancha Mandal', lat: 17.596, lng: 80.706, aliases: ['kinnerasani'] },
  { id: 'dammapeta', name: 'Dammapeta', district: 'Bhadradri Kothagudem', region: 'Dammapeta Mandal Village', lat: 17.272, lng: 80.935 },
  { id: 'aswaraopeta', name: 'Aswaraopeta', district: 'Bhadradri Kothagudem', region: 'Aswaraopeta Mandal', lat: 17.248, lng: 81.032 },
  { id: 'burgampahad', name: 'Burgampahad / Sarapaka', district: 'Bhadradri Kothagudem', region: 'Godavari Bank Village', lat: 17.652, lng: 80.848, aliases: ['sarapaka'] },
  { id: 'bhadrachalam', name: 'Bhadrachalam', district: 'Bhadradri Kothagudem', region: 'Temple Town · Godavari', lat: 17.669, lng: 80.893, aliases: ['bhadradri'], isHub: true },
  { id: 'aswapuram', name: 'Aswapuram', district: 'Bhadradri Kothagudem', region: 'Aswapuram Mandal Village', lat: 17.785, lng: 80.798 },
  { id: 'manuguru', name: 'Manuguru', district: 'Bhadradri Kothagudem', region: 'Manuguru Mandal', lat: 17.925, lng: 80.824 },
  { id: 'charla', name: 'Charla', district: 'Bhadradri Kothagudem', region: 'Charla Mandal Village', lat: 18.081, lng: 80.828, aliases: ['dummugudem'] },

  // ==========================================
  // JANGAON, WARANGAL, HANUMAKONDA, MAHABUBABAD, MULUGU, BHUPALPALLY
  // ==========================================
  { id: 'pembarthy', name: 'Pembarthy', district: 'Jangaon', region: 'NH163 · Pembarthy Village', lat: 17.702, lng: 79.115 },
  { id: 'jangaon', name: 'Jangaon Bus Station', district: 'Jangaon', region: 'Jangaon HQ · NH163', lat: 17.727, lng: 79.152, aliases: ['bachannapet'], isHub: true },
  { id: 'raghunathpally', name: 'Raghunathpally', district: 'Jangaon', region: 'NH163 · Village', lat: 17.782, lng: 79.255 },
  { id: 'palakurthi', name: 'Palakurthi', district: 'Jangaon', region: 'Palakurthi Mandal Village', lat: 17.653, lng: 79.423, aliases: ['devaruppula', 'kodakandla'] },
  { id: 'station-ghanpur', name: 'Station Ghanpur', district: 'Jangaon', region: 'NH163 · Ghanpur Village', lat: 17.848, lng: 79.373, aliases: ['chilpur'] },
  { id: 'kazipet', name: 'Kazipet', district: 'Hanumakonda', region: 'Railway & Transit Hub', lat: 17.978, lng: 79.505, aliases: ['dharmasagar', 'madikonda'] },
  { id: 'hanumakonda', name: 'Hanumakonda Bus Station', district: 'Hanumakonda', region: 'Hanumakonda HQ', lat: 18.007, lng: 79.558, aliases: ['hnk', 'subedari', 'kakatiya'], isHub: true },
  { id: 'parkal', name: 'Parkal', district: 'Hanumakonda', region: 'Parkal Mandal', lat: 18.198, lng: 79.701, aliases: ['shayampet', 'atmakur wgl'] },
  { id: 'warangal', name: 'Warangal Bus Station', district: 'Warangal', region: 'Warangal HQ', lat: 17.968, lng: 79.594, aliases: ['wgl', 'fort warangal'], isHub: true },
  { id: 'wardhannapet', name: 'Wardhannapet', district: 'Warangal', region: 'Wardhannapet Mandal Village', lat: 17.778, lng: 79.585, aliases: ['parvathagiri'] },
  { id: 'narsampet', name: 'Narsampet', district: 'Warangal', region: 'Narsampet Mandal', lat: 17.928, lng: 79.894, aliases: ['khanapur wgl', 'chennaraopet'] },

  { id: 'thorrur', name: 'Thorrur', district: 'Mahabubabad', region: 'Thorrur Mandal', lat: 17.569, lng: 79.669, aliases: ['peddavangara'] },
  { id: 'maripeda', name: 'Maripeda', district: 'Mahabubabad', region: 'Maripeda Mandal Village', lat: 17.392, lng: 79.865, aliases: ['narsimhulapet'] },
  { id: 'mahabubabad', name: 'Mahabubabad Bus Station', district: 'Mahabubabad', region: 'Mahabubabad HQ', lat: 17.598, lng: 80.002, aliases: ['manukota', 'kuravi', 'kesamudram'], isHub: true },
  { id: 'dornakal', name: 'Dornakal', district: 'Mahabubabad', region: 'Dornakal Mandal Village', lat: 17.446, lng: 80.145, aliases: ['garla'] },

  { id: 'mulugu', name: 'Mulugu Bus Station', district: 'Mulugu', region: 'Mulugu HQ · NH163', lat: 18.192, lng: 79.944, aliases: ['ghanpur mulugu', 'venkatapur', 'ramappa'], isHub: true },
  { id: 'pasra', name: 'Pasra', district: 'Mulugu', region: 'Govindaraopet Mandal Village', lat: 18.238, lng: 80.155, aliases: ['govindaraopet'] },
  { id: 'medaram', name: 'Medaram', district: 'Mulugu', region: 'Tadvai · Sammakka Sarakka', lat: 18.320, lng: 80.240, aliases: ['tadvai', 'sammakka'] },
  { id: 'eturnagaram', name: 'Eturnagaram', district: 'Mulugu', region: 'Godavari Belt · NH163', lat: 18.342, lng: 80.425, aliases: ['mangapet', 'wazedu'] },

  { id: 'bhupalpally', name: 'Bhupalpally Bus Station', district: 'Jayashankar Bhupalpally', region: 'Jayashankar Bhupalpally HQ', lat: 18.436, lng: 79.865, aliases: ['chityal bpl', 'regonda'], isHub: true },
  { id: 'kataram', name: 'Kataram', district: 'Jayashankar Bhupalpally', region: 'Kataram Mandal Village', lat: 18.618, lng: 79.882, aliases: ['malharrao'] },
  { id: 'mahadevpur', name: 'Mahadevpur', district: 'Jayashankar Bhupalpally', region: 'Mahadevpur Mandal Village', lat: 18.745, lng: 79.895 },
  { id: 'kaleshwaram', name: 'Kaleshwaram', district: 'Jayashankar Bhupalpally', region: 'Temple Town · Godavari Triveni', lat: 18.812, lng: 79.908, aliases: ['kaleshwaram temple'] },

  // ==========================================
  // SIDDIPET, KARIMNAGAR, SIRCILLA, PEDDAPALLI, JAGTIAL, MANCHERIAL, ASIFABAD
  // ==========================================
  { id: 'pragnapur', name: 'Pragnapur', district: 'Siddipet', region: 'Rajiv Rahadari · Gajwel', lat: 17.810, lng: 78.795, aliases: ['wargal', 'mulugu siddipet'] },
  { id: 'gajwel', name: 'Gajwel', district: 'Siddipet', region: 'Gajwel Mandal', lat: 17.852, lng: 78.681, aliases: ['kondapaka', 'kukunoorpally'] },
  { id: 'dubbak', name: 'Dubbak', district: 'Siddipet', region: 'Dubbak Mandal Village', lat: 18.174, lng: 78.653, aliases: ['mirdoddi', 'thoguta'] },
  { id: 'siddipet', name: 'Siddipet Bus Station', district: 'Siddipet', region: 'Siddipet HQ', lat: 18.101, lng: 78.852, aliases: ['chinnakodur', 'nangnoor'], isHub: true },
  { id: 'cheriyal', name: 'Cheriyal', district: 'Siddipet', region: 'Cheriyal Mandal Village', lat: 17.916, lng: 79.051, aliases: ['maddur siddipet', 'komuravelli'] },
  { id: 'husnabad', name: 'Husnabad', district: 'Siddipet', region: 'Husnabad Mandal Village', lat: 18.128, lng: 79.208, aliases: ['koheda', 'akkannapet'] },

  { id: 'karimnagar', name: 'Karimnagar Bus Station', district: 'Karimnagar', region: 'Karimnagar HQ', lat: 18.438, lng: 79.128, aliases: ['krm', 'bommakal', 'kothapally'], isHub: true },
  { id: 'choppadandi', name: 'Choppadandi', district: 'Karimnagar', region: 'Choppadandi Mandal Village', lat: 18.583, lng: 79.167, aliases: ['gangadhara', 'ramadugu'] },
  { id: 'manakondur', name: 'Manakondur', district: 'Karimnagar', region: 'Manakondur Mandal Village', lat: 18.395, lng: 79.256, aliases: ['thimmapur krm', 'chigurumamidi'] },
  { id: 'huzurabad', name: 'Huzurabad', district: 'Karimnagar', region: 'Huzurabad Mandal', lat: 18.204, lng: 79.413, aliases: ['elkathurthy', 'veenavanka'], isHub: true },
  { id: 'jammikunta', name: 'Jammikunta', district: 'Karimnagar', region: 'Jammikunta Mandal', lat: 18.288, lng: 79.474 },

  { id: 'sircilla', name: 'Sircilla Bus Station', district: 'Rajanna Sircilla', region: 'Rajanna Sircilla HQ', lat: 18.389, lng: 78.809, aliases: ['ellanthakunta', 'mustabad'], isHub: true },
  { id: 'vemulawada', name: 'Vemulawada', district: 'Rajanna Sircilla', region: 'Temple Town · Vemulawada', lat: 18.466, lng: 78.867, aliases: ['rajanna temple', 'boinapally'], isHub: true },
  { id: 'gambhiraopet', name: 'Gambhiraopet', district: 'Rajanna Sircilla', region: 'Gambhiraopet Mandal Village', lat: 18.248, lng: 78.601, aliases: ['yellareddypet'] },

  { id: 'sulthanabad', name: 'Sulthanabad', district: 'Peddapalli', region: 'Sulthanabad Mandal Village', lat: 18.545, lng: 79.318, aliases: ['julapalli', 'odela'] },
  { id: 'peddapalli', name: 'Peddapalli Bus Station', district: 'Peddapalli', region: 'Peddapalli HQ', lat: 18.615, lng: 79.375, aliases: ['dharmaram', 'eligaid'], isHub: true },
  { id: 'manthani', name: 'Manthani', district: 'Peddapalli', region: 'Manthani Mandal Village', lat: 18.651, lng: 79.664, aliases: ['kamanpur', 'mutharam'] },
  { id: 'godavarikhani', name: 'Ramagundam / Godavarikhani', district: 'Peddapalli', region: 'Coal Belt · Ramagundam', lat: 18.752, lng: 79.512, aliases: ['gdk', 'ntpc', 'ramagundam'], isHub: true },

  { id: 'jagtial', name: 'Jagtial Bus Station', district: 'Jagtial', region: 'Jagtial HQ', lat: 18.791, lng: 78.913, aliases: ['mallial', 'kodimial', 'gollapally'], isHub: true },
  { id: 'dharmapuri', name: 'Dharmapuri', district: 'Jagtial', region: 'Temple Town · Godavari', lat: 18.952, lng: 79.095, aliases: ['velgatoor', 'pegadapally'] },
  { id: 'korutla', name: 'Korutla', district: 'Jagtial', region: 'Korutla Mandal', lat: 18.821, lng: 78.712, aliases: ['medipally jagtial', 'kathalapur'] },
  { id: 'metpally', name: 'Metpally', district: 'Jagtial', region: 'NH63 · Metpally Mandal', lat: 18.829, lng: 78.587, aliases: ['ibrahimpatnam jagtial', 'mallapur'] },

  { id: 'mancherial', name: 'Mancherial Bus Station', district: 'Mancherial', region: 'Mancherial HQ', lat: 18.871, lng: 79.444, aliases: ['naspur', 'jaipur mncl'], isHub: true },
  { id: 'luxettipet', name: 'Luxettipet', district: 'Mancherial', region: 'Luxettipet Mandal Village', lat: 18.876, lng: 79.222, aliases: ['dandepally', 'hajipur'] },
  { id: 'jannaram', name: 'Jannaram', district: 'Mancherial', region: 'Kawal Corridor · Jannaram Village', lat: 19.108, lng: 78.995, aliases: ['kawal', 'tapalpur'] },
  { id: 'chennur', name: 'Chennur', district: 'Mancherial', region: 'Chennur Mandal Village', lat: 18.855, lng: 79.798, aliases: ['kotapally', 'bheemaram'] },
  { id: 'bellampalli', name: 'Bellampalli', district: 'Mancherial', region: 'Bellampalli Mandal', lat: 19.070, lng: 79.493, aliases: ['mandamarri', 'tandur mncl'] },

  { id: 'asifabad', name: 'Asifabad Bus Station', district: 'Kumuram Bheem Asifabad', region: 'Kumuram Bheem HQ', lat: 19.358, lng: 79.286, aliases: ['rebbena', 'kerameri', 'jainoor'], isHub: true },
  { id: 'kagaznagar', name: 'Kagaznagar', district: 'Kumuram Bheem Asifabad', region: 'Kagaznagar Mandal', lat: 19.331, lng: 79.466, aliases: ['easgaon', 'dahegaon'] },
  { id: 'sirpur', name: 'Sirpur (T)', district: 'Kumuram Bheem Asifabad', region: 'Sirpur Town Village', lat: 19.476, lng: 79.591, aliases: ['koutala', 'bejjur'] },

  // ==========================================
  // ADILABAD, NIRMAL, NIZAMABAD, KAMAREDDY, MEDAK, SANGAREDDY, VIKARABAD
  // ==========================================
  { id: 'nirmal', name: 'Nirmal Bus Station', district: 'Nirmal', region: 'Nirmal HQ · NH44', lat: 19.096, lng: 78.343, aliases: ['soan', 'dilawarpur', 'sarangapur'], isHub: true },
  { id: 'khanapur-nml', name: 'Khanapur (Nirmal)', district: 'Nirmal', region: 'Kadam Rd · Khanapur Village', lat: 19.043, lng: 78.653, aliases: ['kaddam', 'pembi'] },
  { id: 'mudhole', name: 'Mudhole', district: 'Nirmal', region: 'Mudhole Mandal Village', lat: 18.975, lng: 77.921, aliases: ['basar', 'tanoor'] },
  { id: 'bhainsa', name: 'Bhainsa', district: 'Nirmal', region: 'Bhainsa Mandal', lat: 19.104, lng: 77.967, aliases: ['kubir', 'lokeshwaram'] },

  { id: 'boath', name: 'Boath', district: 'Adilabad', region: 'Boath Mandal Village', lat: 19.342, lng: 78.328, aliases: ['kuntala', 'neradigonda'] },
  { id: 'ichoda', name: 'Ichoda', district: 'Adilabad', region: 'NH44 · Ichoda Village', lat: 19.431, lng: 78.462, aliases: ['gudihathnoor', 'siri konda'] },
  { id: 'utnoor', name: 'Utnoor', district: 'Adilabad', region: 'Utnoor Mandal Village', lat: 19.366, lng: 78.779, aliases: ['indervelly', 'narnoor'] },
  { id: 'adilabad', name: 'Adilabad Bus Station', district: 'Adilabad', region: 'Adilabad HQ · NH44', lat: 19.664, lng: 78.532, aliases: ['mavala', 'bela', 'jainath', 'tamsi'], isHub: true },

  { id: 'armoor', name: 'Armoor', district: 'Nizamabad', region: 'NH44 / NH63 Junction', lat: 18.789, lng: 78.289, aliases: ['perkit', 'makloor'], isHub: true },
  { id: 'balkonda', name: 'Balkonda', district: 'Nizamabad', region: 'NH44 · Balkonda Village', lat: 18.881, lng: 78.340, aliases: ['pochampad', 'mendora'] },
  { id: 'morthad', name: 'Morthad', district: 'Nizamabad', region: 'NH63 · Morthad Village', lat: 18.808, lng: 78.458, aliases: ['kammarpally', 'bheemgal'] },
  { id: 'dichpally', name: 'Dichpally', district: 'Nizamabad', region: 'NH44 · Dichpally Village', lat: 18.582, lng: 78.175, aliases: ['indalwai'] },
  { id: 'nizamabad', name: 'Nizamabad Bus Station', district: 'Nizamabad', region: 'Nizamabad HQ', lat: 18.672, lng: 78.094, aliases: ['nzb', 'indur', 'jankampet'], isHub: true },
  { id: 'bodhan', name: 'Bodhan', district: 'Nizamabad', region: 'Bodhan Mandal', lat: 18.662, lng: 77.899, aliases: ['yeddapally', 'renjal'] },
  { id: 'varni', name: 'Varni', district: 'Nizamabad', region: 'Varni Mandal Village', lat: 18.532, lng: 77.934, aliases: ['kotagiri', 'rudrur'] },

  { id: 'kamareddy', name: 'Kamareddy Bus Station', district: 'Kamareddy', region: 'Kamareddy HQ · NH44', lat: 18.320, lng: 78.342, aliases: ['domakonda', 'sadashivanagar'], isHub: true },
  { id: 'biknoor', name: 'Biknoor', district: 'Kamareddy', region: 'NH44 · Biknoor Village', lat: 18.218, lng: 78.395, aliases: ['bhiknoor'] },
  { id: 'yellareddy', name: 'Yellareddy', district: 'Kamareddy', region: 'Yellareddy Mandal Village', lat: 18.234, lng: 78.012, aliases: ['nagireddypet', 'lingampet'] },
  { id: 'banswada', name: 'Banswada', district: 'Kamareddy', region: 'Banswada Mandal', lat: 18.378, lng: 77.882, aliases: ['pitlam', 'nizam sagar'] },
  { id: 'bichkunda', name: 'Bichkunda', district: 'Kamareddy', region: 'Bichkunda Mandal Village', lat: 18.396, lng: 77.721, aliases: ['jukkal', 'madnoor'] },

  { id: 'toopran', name: 'Toopran', district: 'Medak', region: 'NH44 · Toopran Mandal', lat: 17.855, lng: 78.474, aliases: ['manoharabad', 'kallakal'] },
  { id: 'chegunta', name: 'Chegunta', district: 'Medak', region: 'NH44 · Chegunta Village', lat: 17.971, lng: 78.431, aliases: ['wadiaram', 'masaipet'] },
  { id: 'ramayampet', name: 'Ramayampet', district: 'Medak', region: 'NH44 · Ramayampet Village', lat: 18.088, lng: 78.395, aliases: ['shankarampet'] },
  { id: 'medak', name: 'Medak Bus Station', district: 'Medak', region: 'Medak HQ', lat: 18.046, lng: 78.260, aliases: ['papannapet', 'kulcharam'], isHub: true },
  { id: 'narsapur', name: 'Narsapur', district: 'Medak', region: 'Narsapur Mandal Village', lat: 17.737, lng: 78.282, aliases: ['kowdipally', 'shivampet'] },

  { id: 'patancheru', name: 'Patancheru', district: 'Sangareddy', region: 'NH65 West Corridor', lat: 17.528, lng: 78.267, aliases: ['isnapur', 'rudraram', 'muthangi'], isHub: true },
  { id: 'sangareddy', name: 'Sangareddy Bus Station', district: 'Sangareddy', region: 'Sangareddy HQ', lat: 17.619, lng: 78.081, aliases: ['kandi', 'pothireddypally'], isHub: true },
  { id: 'sadasivpet', name: 'Sadasivpet', district: 'Sangareddy', region: 'NH65 · Sadasivpet Village', lat: 17.624, lng: 77.951, aliases: ['munipally', 'kondapur sgd'] },
  { id: 'zaheerabad', name: 'Zaheerabad', district: 'Sangareddy', region: 'NH65 · Zaheerabad Mandal', lat: 17.681, lng: 77.607, aliases: ['kohir', 'nyalkal'] },
  { id: 'jogipet', name: 'Jogipet (Andole)', district: 'Sangareddy', region: 'Andole Mandal Village', lat: 17.826, lng: 78.075, aliases: ['andole', 'pulkal'] },
  { id: 'narayankhed', name: 'Narayankhed', district: 'Sangareddy', region: 'Narayankhed Mandal', lat: 18.032, lng: 77.781, aliases: ['kalher', 'kangti'] },

  { id: 'vikarabad', name: 'Vikarabad Bus Station', district: 'Vikarabad', region: 'Vikarabad HQ', lat: 17.336, lng: 77.905, aliases: ['ananthagiri', 'mominpet', 'marpally'], isHub: true },
  { id: 'dharur', name: 'Dharur', district: 'Vikarabad', region: 'Dharur Mandal Village', lat: 17.285, lng: 77.745, aliases: ['bantwaram'] },
  { id: 'parigi', name: 'Parigi', district: 'Vikarabad', region: 'Parigi Mandal Village', lat: 17.175, lng: 77.881, aliases: ['pudur', 'kulkacharla'] },
  { id: 'tandur', name: 'Tandur', district: 'Vikarabad', region: 'Tandur Mandal', lat: 17.250, lng: 77.587, aliases: ['yalal', 'basheerabad', 'peddemul'] },
  { id: 'kodangal', name: 'Kodangal', district: 'Vikarabad', region: 'Kodangal Mandal Village', lat: 17.115, lng: 77.626, aliases: ['bomraspet', 'doulthabad'] },

  // ==========================================
  // MAHABUBNAGAR, WANAPARTHY, GADWAL, NARAYANPET
  // ==========================================
  { id: 'jadcherla', name: 'Jadcherla', district: 'Mahabubnagar', region: 'NH44 · Jadcherla Mandal', lat: 16.762, lng: 78.135, aliases: ['badepally', 'balanagar mbnr', 'nawabpet'], isHub: true },
  { id: 'bhoothpur', name: 'Bhoothpur', district: 'Mahabubnagar', region: 'NH44 · Bhoothpur Village', lat: 16.706, lng: 78.057, aliases: ['moosapet mbnr'] },
  { id: 'mahabubnagar', name: 'Mahabubnagar Bus Station', district: 'Mahabubnagar', region: 'Mahabubnagar HQ', lat: 16.748, lng: 78.003, aliases: ['palamuru', 'mbnr', 'hanwada'], isHub: true },
  { id: 'devarkadra', name: 'Devarkadra', district: 'Mahabubnagar', region: 'Devarkadra Mandal Village', lat: 16.619, lng: 77.844, aliases: ['koilkonda', 'chinnachintakunta'] },

  { id: 'kosgi', name: 'Kosgi', district: 'Narayanpet', region: 'Kosgi Mandal Village', lat: 16.989, lng: 77.721, aliases: ['maddur nrp', 'dameragidda'] },
  { id: 'narayanpet', name: 'Narayanpet Bus Station', district: 'Narayanpet', region: 'Narayanpet HQ', lat: 16.745, lng: 77.496, aliases: ['dhanwada', 'utkur'], isHub: true },
  { id: 'makthal', name: 'Makthal', district: 'Narayanpet', region: 'Makthal Mandal Village', lat: 16.494, lng: 77.522, aliases: ['maganoor', 'krishna'] },

  { id: 'kothakota', name: 'Kothakota', district: 'Wanaparthy', region: 'NH44 · Kothakota Village', lat: 16.373, lng: 77.926, aliases: ['madanapur'] },
  { id: 'wanaparthy', name: 'Wanaparthy Bus Station', district: 'Wanaparthy', region: 'Wanaparthy HQ', lat: 16.361, lng: 78.063, aliases: ['pangal', 'gopalpet', 'peddamandadi'], isHub: true },
  { id: 'pebbair', name: 'Pebbair', district: 'Wanaparthy', region: 'NH44 · Pebbair Village', lat: 16.212, lng: 78.034, aliases: ['srirangapur'] },
  { id: 'atmakur-wnp', name: 'Atmakur (Wanaparthy)', district: 'Wanaparthy', region: 'Atmakur Mandal Village', lat: 16.342, lng: 77.798, aliases: ['amarchinta'] },

  { id: 'gadwal', name: 'Gadwal Bus Station', district: 'Jogulamba Gadwal', region: 'Jogulamba Gadwal HQ', lat: 16.233, lng: 77.801, aliases: ['dharoor gadwal', 'k.t. doddi'], isHub: true },
  { id: 'ieeja', name: 'Ieeja', district: 'Jogulamba Gadwal', region: 'Ieeja Mandal Village', lat: 16.058, lng: 77.716, aliases: ['maldakal', 'ghattu'] },
  { id: 'alampur', name: 'Alampur Cross / Jogulamba', district: 'Jogulamba Gadwal', region: 'NH44 South · Alampur', lat: 15.932, lng: 78.036, aliases: ['jogulamba temple', 'undavelli', 'wadepally'] },

  // ==========================================
  // EXPANDED MANDAL & VILLAGE STOPS (STATEWIDE)
  // ==========================================
  { id: 'madgul', name: 'Madgul', district: 'Ranga Reddy', region: 'Madgul Mandal Village', lat: 16.843, lng: 78.650, aliases: ['arkapally', 'irwin'] },
  { id: 'talakondapally', name: 'Talakondapally', district: 'Ranga Reddy', region: 'Talakondapally Mandal Village', lat: 16.867, lng: 78.381, aliases: ['venkatapur rr'] },
  { id: 'kulkacharla', name: 'Kulkacharla', district: 'Vikarabad', region: 'Kulkacharla Mandal Village', lat: 17.043, lng: 77.882, aliases: ['chowdapur'] },
  { id: 'shabad', name: 'Shabad', district: 'Ranga Reddy', region: 'Shabad Mandal Village', lat: 17.167, lng: 78.148, aliases: ['nagarkunta'] },
  { id: 'padara', name: 'Padara', district: 'Nagarkurnool', region: 'Padara Mandal Village', lat: 16.382, lng: 78.798 },
  { id: 'urakonda', name: 'Urakonda', district: 'Nagarkurnool', region: 'Urakonda Mandal Village', lat: 16.716, lng: 78.381, aliases: ['urakonda pet'] },
  { id: 'marriguda', name: 'Marriguda', district: 'Nalgonda', region: 'Marriguda Mandal Village', lat: 16.956, lng: 78.903, aliases: ['sarampet'] },
  { id: 'damercherla', name: 'Damercherla', district: 'Nalgonda', region: 'Damercherla Mandal Village', lat: 16.737, lng: 79.669, aliases: ['wazirabad'] },
  { id: 'mattampally', name: 'Mattampally', district: 'Suryapet', region: 'Mattampally Mandal Village', lat: 16.798, lng: 79.826, aliases: ['pedaveedu'] },
  { id: 'munagala', name: 'Munagala', district: 'Suryapet', region: 'NH65 · Munagala Village', lat: 17.049, lng: 79.811 },
  { id: 'kolanupaka', name: 'Kolanupaka (Kolanpak)', district: 'Yadadri Bhuvanagiri', region: 'Alair · Jain Temple Village', lat: 17.716, lng: 79.013, aliases: ['kolanpak', 'jain temple'] },
  { id: 'bachannapet', name: 'Bachannapet', district: 'Jangaon', region: 'Bachannapet Mandal Village', lat: 17.781, lng: 79.007 },
  { id: 'bonakal', name: 'Bonakal', district: 'Khammam', region: 'Bonakal Mandal Village', lat: 17.002, lng: 80.326, aliases: ['kalakota'] },
  { id: 'yerrupalem', name: 'Yerrupalem', district: 'Khammam', region: 'Yerrupalem Mandal Village', lat: 16.826, lng: 80.422, aliases: ['banigandlapadu'] },
  { id: 'karepalli', name: 'Karepalli (Singareni)', district: 'Khammam', region: 'Singareni Mandal Village', lat: 17.484, lng: 80.335, aliases: ['singareni'] },
  { id: 'dummugudem', name: 'Dummugudem', district: 'Bhadradri Kothagudem', region: 'Dummugudem Mandal Village', lat: 17.856, lng: 80.858, aliases: ['parnasala'] },
  { id: 'mangapet', name: 'Mangapet', district: 'Mulugu', region: 'Mangapet Mandal Village', lat: 18.250, lng: 80.525 },
  { id: 'wazedu', name: 'Wazedu', district: 'Mulugu', region: 'Wazedu Mandal Village', lat: 18.497, lng: 80.464, aliases: ['bogatha'] },
  { id: 'kuravi', name: 'Kuravi', district: 'Mahabubabad', region: 'Kuravi · Temple Village', lat: 17.498, lng: 80.025, aliases: ['veerabhadra temple'] },
  { id: 'kesamudram', name: 'Kesamudram', district: 'Mahabubabad', region: 'Kesamudram Mandal Village', lat: 17.717, lng: 79.882 },
  { id: 'wargal', name: 'Wargal (Saraswati Temple)', district: 'Siddipet', region: 'Wargal Mandal Village', lat: 17.775, lng: 78.622, aliases: ['wargal temple'] },
  { id: 'chinnakodur', name: 'Chinnakodur', district: 'Siddipet', region: 'Chinnakodur Mandal Village', lat: 18.181, lng: 78.831 },
  { id: 'kodimial', name: 'Kodimial', district: 'Jagtial', region: 'Kodimial Mandal Village', lat: 18.613, lng: 78.938, aliases: ['kondagattu'] },
  { id: 'kamanpur', name: 'Kamanpur', district: 'Peddapalli', region: 'Kamanpur Mandal Village', lat: 18.661, lng: 79.566 },
  { id: 'dandepally', name: 'Dandepally', district: 'Mancherial', region: 'Dandepally Mandal Village', lat: 18.921, lng: 79.132 },
  { id: 'mandamarri', name: 'Mandamarri', district: 'Mancherial', region: 'Coal Belt · Mandamarri', lat: 18.983, lng: 79.486 },
  { id: 'kerameri', name: 'Kerameri', district: 'Kumuram Bheem Asifabad', region: 'Kerameri Mandal Village', lat: 19.392, lng: 79.113 },
  { id: 'jainoor', name: 'Jainoor', district: 'Kumuram Bheem Asifabad', region: 'Jainoor Mandal Village', lat: 19.423, lng: 78.952 },
  { id: 'indervelly', name: 'Indervelly', district: 'Adilabad', region: 'Indervelly Mandal Village', lat: 19.462, lng: 78.685 },
  { id: 'narnoor', name: 'Narnoor', district: 'Adilabad', region: 'Narnoor Mandal Village', lat: 19.486, lng: 78.812 },
  { id: 'kuntala', name: 'Kuntala', district: 'Nirmal', region: 'Kuntala Mandal Village', lat: 19.286, lng: 78.497, aliases: ['kuntala waterfalls'] },
  { id: 'basar', name: 'Basar (Saraswati Temple)', district: 'Nirmal', region: 'Basar Mandal · Godavari', lat: 18.880, lng: 77.951, aliases: ['basara', 'gnana saraswati'] },
  { id: 'kotagiri', name: 'Kotagiri', district: 'Nizamabad', region: 'Kotagiri Mandal Village', lat: 18.567, lng: 77.882 },
  { id: 'pitlam', name: 'Pitlam', district: 'Kamareddy', region: 'Pitlam Mandal Village', lat: 18.215, lng: 77.878 },
  { id: 'madnoor', name: 'Madnoor', district: 'Kamareddy', region: 'Madnoor Mandal Village', lat: 18.416, lng: 77.596 },
  { id: 'kandi', name: 'Kandi (IIT Hyderabad)', district: 'Sangareddy', region: 'NH65 · Kandi Village', lat: 17.592, lng: 78.127, aliases: ['iit hyderabad', 'iith'] },
  { id: 'kohir', name: 'Kohir', district: 'Sangareddy', region: 'Kohir Mandal Village', lat: 17.604, lng: 77.705 },
  { id: 'yalal', name: 'Yalal', district: 'Vikarabad', region: 'Yalal Mandal Village', lat: 17.163, lng: 77.591 },
  { id: 'maldakal', name: 'Maldakal', district: 'Jogulamba Gadwal', region: 'Maldakal Mandal Village', lat: 16.132, lng: 77.768, aliases: ['thimmappa temple'] },
  { id: 'krishna-nrp', name: 'Krishna', district: 'Narayanpet', region: 'Krishna Mandal Village', lat: 16.405, lng: 77.381 },
];

export const TELANGANA_STOPS: StopNode[] = RAW_STOPS.map((s) => ({
  ...s,
  ...projectTelangana(s.lat, s.lng),
}));
