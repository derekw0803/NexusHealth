/**
 * GET /api/search — Global hospital and physician search
 *
 * Query params:
 *   q     — search query string (min 1 char)
 *   type  — 'all' | 'hospital' | 'physician' (default: 'all')
 *   limit — max results, capped at 20 (default: 10)
 *
 * Scoring: exact match (20) > startsWith (12) > contains (6) > word-start (4) > word-contains (2)
 * Boosts: FHIR R4 (+1), pilot hospitals (+3), tier-1 (+0.5)
 */

import { Router, Request, Response } from 'express';

const router: Router = Router();

// ── Data types ────────────────────────────────────────────────────────────────

interface SearchRecord {
  id: string;
  type: string;
  name: string;
  city: string | null;
  state: string | null;
  country: string | null;
  specialty?: string;
  hospital?: string;
  ehr?: string;
  beds?: number;
  fhir?: boolean;
  pilot?: boolean;
  tier?: number;
  npi?: string;
}

interface FormattedResult {
  id: string;
  type: string;
  name: string;
  location: string;
  fhir?: boolean;
  ehr?: string;
  beds?: number;
  specialty?: string;
  hospital?: string;
  pilot?: boolean;
  tier?: number;
  meta: string;
}

// ── Hospital data ─────────────────────────────────────────────────────────────

const HOSPITALS: SearchRecord[] = [
  // ── United States ──────────────────────────────────────────────────────────
  { id: 'h001', type: 'hospital', name: 'Mayo Clinic', city: 'Rochester', state: 'MN', country: 'US', beds: 1265, ehr: 'Epic', fhir: true, specialty: 'Academic Medical Center', tier: 1 },
  { id: 'h002', type: 'hospital', name: 'Cleveland Clinic', city: 'Cleveland', state: 'OH', country: 'US', beds: 1400, ehr: 'Epic', fhir: true, specialty: 'Academic Medical Center', tier: 1 },
  { id: 'h003', type: 'hospital', name: 'Johns Hopkins Hospital', city: 'Baltimore', state: 'MD', country: 'US', beds: 1162, ehr: 'Epic', fhir: true, specialty: 'Academic Medical Center', tier: 1 },
  { id: 'h004', type: 'hospital', name: 'Massachusetts General Hospital', city: 'Boston', state: 'MA', country: 'US', beds: 1057, ehr: 'Epic', fhir: true, specialty: 'Academic Medical Center', tier: 1 },
  { id: 'h005', type: 'hospital', name: 'Cedars-Sinai Medical Center', city: 'Los Angeles', state: 'CA', country: 'US', beds: 886, ehr: 'Epic', fhir: true, specialty: 'Academic Medical Center', tier: 1 },
  { id: 'h006', type: 'hospital', name: 'NYU Langone Health', city: 'New York', state: 'NY', country: 'US', beds: 1069, ehr: 'Epic', fhir: true, specialty: 'Academic Medical Center', tier: 1 },
  { id: 'h007', type: 'hospital', name: 'Stanford Health Care', city: 'Stanford', state: 'CA', country: 'US', beds: 613, ehr: 'Epic', fhir: true, specialty: 'Academic Medical Center', tier: 1 },
  { id: 'h008', type: 'hospital', name: 'UCSF Medical Center', city: 'San Francisco', state: 'CA', country: 'US', beds: 812, ehr: 'Epic', fhir: true, specialty: 'Academic Medical Center', tier: 1 },
  { id: 'h009', type: 'hospital', name: 'Mount Sinai Hospital', city: 'New York', state: 'NY', country: 'US', beds: 1139, ehr: 'Epic', fhir: true, specialty: 'Academic Medical Center', tier: 1 },
  { id: 'h010', type: 'hospital', name: 'Northwestern Memorial Hospital', city: 'Chicago', state: 'IL', country: 'US', beds: 894, ehr: 'Epic', fhir: true, specialty: 'Academic Medical Center', tier: 1 },
  { id: 'h011', type: 'hospital', name: 'Houston Methodist Hospital', city: 'Houston', state: 'TX', country: 'US', beds: 907, ehr: 'Epic', fhir: true, specialty: 'Academic Medical Center', tier: 1 },
  { id: 'h012', type: 'hospital', name: 'Duke University Hospital', city: 'Durham', state: 'NC', country: 'US', beds: 957, ehr: 'Epic', fhir: true, specialty: 'Academic Medical Center', tier: 1 },
  { id: 'h013', type: 'hospital', name: 'Vanderbilt University Medical Center', city: 'Nashville', state: 'TN', country: 'US', beds: 1093, ehr: 'Epic', fhir: true, specialty: 'Academic Medical Center', tier: 1 },
  { id: 'h014', type: 'hospital', name: 'University of Michigan Health', city: 'Ann Arbor', state: 'MI', country: 'US', beds: 1000, ehr: 'Epic', fhir: true, specialty: 'Academic Medical Center', tier: 1 },
  { id: 'h015', type: 'hospital', name: 'Yale New Haven Hospital', city: 'New Haven', state: 'CT', country: 'US', beds: 1541, ehr: 'Epic', fhir: true, specialty: 'Academic Medical Center', tier: 1 },
  { id: 'h016', type: 'hospital', name: 'UPMC Presbyterian', city: 'Pittsburgh', state: 'PA', country: 'US', beds: 758, ehr: 'Epic', fhir: true, specialty: 'Academic Medical Center', tier: 1 },
  { id: 'h017', type: 'hospital', name: 'Emory University Hospital', city: 'Atlanta', state: 'GA', country: 'US', beds: 579, ehr: 'Epic', fhir: true, specialty: 'Academic Medical Center', tier: 1 },
  { id: 'h018', type: 'hospital', name: 'University of Colorado Hospital', city: 'Aurora', state: 'CO', country: 'US', beds: 720, ehr: 'Epic', fhir: true, specialty: 'Academic Medical Center', tier: 1 },
  { id: 'h019', type: 'hospital', name: "Brigham and Women's Hospital", city: 'Boston', state: 'MA', country: 'US', beds: 793, ehr: 'Epic', fhir: true, specialty: 'Academic Medical Center', tier: 1 },
  { id: 'h020', type: 'hospital', name: 'Memorial Sloan Kettering Cancer Center', city: 'New York', state: 'NY', country: 'US', beds: 514, ehr: 'Epic', fhir: true, specialty: 'Oncology', tier: 1 },
  { id: 'h021', type: 'hospital', name: "Children's Hospital of Philadelphia", city: 'Philadelphia', state: 'PA', country: 'US', beds: 594, ehr: 'Epic', fhir: true, specialty: 'Pediatrics', tier: 1 },
  { id: 'h022', type: 'hospital', name: "Boston Children's Hospital", city: 'Boston', state: 'MA', country: 'US', beds: 415, ehr: 'Epic', fhir: true, specialty: 'Pediatrics', tier: 1 },
  { id: 'h023', type: 'hospital', name: 'Ochsner Medical Center', city: 'New Orleans', state: 'LA', country: 'US', beds: 767, ehr: 'Epic', fhir: true, specialty: 'General Acute Care', tier: 1 },
  { id: 'h024', type: 'hospital', name: 'Intermountain Medical Center', city: 'Murray', state: 'UT', country: 'US', beds: 520, ehr: 'Epic', fhir: true, specialty: 'General Acute Care', tier: 1 },
  { id: 'h025', type: 'hospital', name: 'Allina Health Abbott Northwestern', city: 'Minneapolis', state: 'MN', country: 'US', beds: 697, ehr: 'Epic', fhir: true, specialty: 'General Acute Care', tier: 1 },
  // Oracle Cerner pilot hospitals
  { id: 'h026', type: 'hospital', name: 'Fisher-Titus Medical Center', city: 'Norwalk', state: 'OH', country: 'US', beds: 99, ehr: 'Oracle Cerner', fhir: true, specialty: 'Community Hospital', tier: 1, pilot: true },
  { id: 'h027', type: 'hospital', name: 'Luminis Health DCCMC', city: 'Lanham', state: 'MD', country: 'US', beds: 180, ehr: 'Oracle Cerner', fhir: true, specialty: 'General Acute Care', tier: 1, pilot: true },
  { id: 'h028', type: 'hospital', name: 'Pioneers Memorial Healthcare', city: 'Brawley', state: 'CA', country: 'US', beds: 107, ehr: 'Oracle Cerner', fhir: true, specialty: 'Community Hospital', tier: 1, pilot: true },
  { id: 'h029', type: 'hospital', name: 'OSS Health', city: 'York', state: 'PA', country: 'US', beds: 110, ehr: 'Oracle Cerner', fhir: true, specialty: 'Orthopedic', tier: 1, pilot: true },
  { id: 'h030', type: 'hospital', name: 'Uintah Basin Medical Center', city: 'Roosevelt', state: 'UT', country: 'US', beds: 41, ehr: 'Oracle Cerner', fhir: true, specialty: 'Community Hospital', tier: 1, pilot: true },
  { id: 'h031', type: 'hospital', name: 'HCA Houston Healthcare Kingwood', city: 'Kingwood', state: 'TX', country: 'US', beds: 427, ehr: 'Oracle Cerner', fhir: true, specialty: 'General Acute Care', tier: 1 },
  { id: 'h032', type: 'hospital', name: 'Tenet Health Baptist Medical Center', city: 'San Antonio', state: 'TX', country: 'US', beds: 613, ehr: 'Oracle Cerner', fhir: true, specialty: 'General Acute Care', tier: 1 },
  { id: 'h033', type: 'hospital', name: 'Mercy Hospital St. Louis', city: 'St. Louis', state: 'MO', country: 'US', beds: 891, ehr: 'Oracle Cerner', fhir: true, specialty: 'General Acute Care', tier: 1 },
  { id: 'h034', type: 'hospital', name: 'Geisinger Medical Center', city: 'Danville', state: 'PA', country: 'US', beds: 574, ehr: 'Oracle Cerner', fhir: true, specialty: 'Academic Medical Center', tier: 1 },
  { id: 'h035', type: 'hospital', name: 'ProMedica Toledo Hospital', city: 'Toledo', state: 'OH', country: 'US', beds: 794, ehr: 'Oracle Cerner', fhir: true, specialty: 'General Acute Care', tier: 1 },
  // Meditech hospitals
  { id: 'h036', type: 'hospital', name: 'Cape Cod Hospital', city: 'Hyannis', state: 'MA', country: 'US', beds: 259, ehr: 'Meditech', fhir: false, specialty: 'Community Hospital', tier: 2 },
  { id: 'h037', type: 'hospital', name: 'Littleton Regional Healthcare', city: 'Littleton', state: 'NH', country: 'US', beds: 70, ehr: 'Meditech', fhir: false, specialty: 'Community Hospital', tier: 2 },
  { id: 'h038', type: 'hospital', name: 'Westfield Health', city: 'Westfield', state: 'MA', country: 'US', beds: 130, ehr: 'Meditech', fhir: false, specialty: 'Community Hospital', tier: 2 },
  { id: 'h039', type: 'hospital', name: 'Valley Medical Center', city: 'Renton', state: 'WA', country: 'US', beds: 321, ehr: 'Meditech', fhir: false, specialty: 'General Acute Care', tier: 2 },
  { id: 'h040', type: 'hospital', name: 'Gundersen Health System', city: 'La Crosse', state: 'WI', country: 'US', beds: 325, ehr: 'Meditech', fhir: false, specialty: 'General Acute Care', tier: 2 },
  { id: 'h041', type: 'hospital', name: 'Banner University Medical Center', city: 'Phoenix', state: 'AZ', country: 'US', beds: 762, ehr: 'Epic', fhir: true, specialty: 'Academic Medical Center', tier: 1 },
  { id: 'h042', type: 'hospital', name: 'UC San Diego Health', city: 'San Diego', state: 'CA', country: 'US', beds: 808, ehr: 'Epic', fhir: true, specialty: 'Academic Medical Center', tier: 1 },
  { id: 'h043', type: 'hospital', name: 'Froedtert Hospital', city: 'Milwaukee', state: 'WI', country: 'US', beds: 612, ehr: 'Epic', fhir: true, specialty: 'Academic Medical Center', tier: 1 },
  { id: 'h044', type: 'hospital', name: 'UW Medical Center', city: 'Seattle', state: 'WA', country: 'US', beds: 450, ehr: 'Epic', fhir: true, specialty: 'Academic Medical Center', tier: 1 },
  { id: 'h045', type: 'hospital', name: 'Jefferson Health', city: 'Philadelphia', state: 'PA', country: 'US', beds: 957, ehr: 'Epic', fhir: true, specialty: 'Academic Medical Center', tier: 1 },
  { id: 'h046', type: 'hospital', name: 'Miami Valley Hospital', city: 'Dayton', state: 'OH', country: 'US', beds: 828, ehr: 'Oracle Cerner', fhir: true, specialty: 'General Acute Care', tier: 1 },
  { id: 'h047', type: 'hospital', name: "St. Luke's Health System Boise", city: 'Boise', state: 'ID', country: 'US', beds: 648, ehr: 'Oracle Cerner', fhir: true, specialty: 'General Acute Care', tier: 1 },
  { id: 'h048', type: 'hospital', name: 'OhioHealth Riverside Methodist', city: 'Columbus', state: 'OH', country: 'US', beds: 1059, ehr: 'Epic', fhir: true, specialty: 'General Acute Care', tier: 1 },
  { id: 'h049', type: 'hospital', name: 'Methodist Dallas Medical Center', city: 'Dallas', state: 'TX', country: 'US', beds: 776, ehr: 'Epic', fhir: true, specialty: 'General Acute Care', tier: 1 },
  { id: 'h050', type: 'hospital', name: 'Grady Memorial Hospital', city: 'Atlanta', state: 'GA', country: 'US', beds: 953, ehr: 'Oracle Cerner', fhir: true, specialty: 'Level I Trauma Center', tier: 1 },
  // ── United Kingdom ─────────────────────────────────────────────────────────
  { id: 'h051', type: 'hospital', name: "Guy's and St Thomas' NHS Trust", city: 'London', state: null, country: 'UK', beds: 1700, ehr: 'Epic', fhir: true, specialty: 'NHS Trust', tier: 1 },
  { id: 'h052', type: 'hospital', name: 'University College London Hospitals', city: 'London', state: null, country: 'UK', beds: 665, ehr: 'Epic', fhir: true, specialty: 'NHS Trust', tier: 1 },
  { id: 'h053', type: 'hospital', name: 'Manchester University NHS Foundation Trust', city: 'Manchester', state: null, country: 'UK', beds: 2800, ehr: 'Oracle Cerner', fhir: true, specialty: 'NHS Trust', tier: 1 },
  { id: 'h054', type: 'hospital', name: 'Leeds Teaching Hospitals NHS Trust', city: 'Leeds', state: null, country: 'UK', beds: 2200, ehr: 'Epic', fhir: true, specialty: 'NHS Trust', tier: 1 },
  { id: 'h055', type: 'hospital', name: 'Imperial College Healthcare NHS Trust', city: 'London', state: null, country: 'UK', beds: 1200, ehr: 'Allscripts', fhir: false, specialty: 'NHS Trust', tier: 2 },
  { id: 'h056', type: 'hospital', name: 'Royal Free London NHS Foundation Trust', city: 'London', state: null, country: 'UK', beds: 1100, ehr: 'Epic', fhir: true, specialty: 'NHS Trust', tier: 1 },
  { id: 'h057', type: 'hospital', name: 'Oxford University Hospitals NHS Trust', city: 'Oxford', state: null, country: 'UK', beds: 1100, ehr: 'Epic', fhir: true, specialty: 'NHS Trust', tier: 1 },
  { id: 'h058', type: 'hospital', name: "King's College Hospital NHS Trust", city: 'London', state: null, country: 'UK', beds: 1340, ehr: 'Oracle Cerner', fhir: true, specialty: 'NHS Trust', tier: 1 },
  { id: 'h059', type: 'hospital', name: 'Newcastle Upon Tyne NHS Foundation Trust', city: 'Newcastle', state: null, country: 'UK', beds: 1600, ehr: 'Epic', fhir: true, specialty: 'NHS Trust', tier: 1 },
  { id: 'h060', type: 'hospital', name: 'Cambridge University Hospitals NHS Trust', city: 'Cambridge', state: null, country: 'UK', beds: 1000, ehr: 'Epic', fhir: true, specialty: 'NHS Trust', tier: 1 },
  // ── Canada ─────────────────────────────────────────────────────────────────
  { id: 'h061', type: 'hospital', name: 'Toronto General Hospital', city: 'Toronto', state: 'ON', country: 'Canada', beds: 471, ehr: 'Epic', fhir: true, specialty: 'Academic Medical Center', tier: 1 },
  { id: 'h062', type: 'hospital', name: 'Vancouver General Hospital', city: 'Vancouver', state: 'BC', country: 'Canada', beds: 955, ehr: 'Oracle Cerner', fhir: true, specialty: 'Academic Medical Center', tier: 1 },
  { id: 'h063', type: 'hospital', name: 'Montreal General Hospital', city: 'Montreal', state: 'QC', country: 'Canada', beds: 505, ehr: 'Meditech', fhir: false, specialty: 'Academic Medical Center', tier: 2 },
  { id: 'h064', type: 'hospital', name: 'Ottawa Hospital', city: 'Ottawa', state: 'ON', country: 'Canada', beds: 1183, ehr: 'Epic', fhir: true, specialty: 'Academic Medical Center', tier: 1 },
  { id: 'h065', type: 'hospital', name: 'Hamilton Health Sciences', city: 'Hamilton', state: 'ON', country: 'Canada', beds: 1000, ehr: 'Oracle Cerner', fhir: true, specialty: 'Academic Medical Center', tier: 1 },
  // ── Australia ──────────────────────────────────────────────────────────────
  { id: 'h066', type: 'hospital', name: 'Royal Melbourne Hospital', city: 'Melbourne', state: 'VIC', country: 'Australia', beds: 540, ehr: 'Epic', fhir: true, specialty: 'Academic Medical Center', tier: 1 },
  { id: 'h067', type: 'hospital', name: 'Royal Sydney Hospital', city: 'Sydney', state: 'NSW', country: 'Australia', beds: 1600, ehr: 'Oracle Cerner', fhir: true, specialty: 'Academic Medical Center', tier: 1 },
  { id: 'h068', type: 'hospital', name: 'Princess Alexandra Hospital', city: 'Brisbane', state: 'QLD', country: 'Australia', beds: 966, ehr: 'Epic', fhir: true, specialty: 'Academic Medical Center', tier: 1 },
  { id: 'h069', type: 'hospital', name: 'Royal Adelaide Hospital', city: 'Adelaide', state: 'SA', country: 'Australia', beds: 800, ehr: 'Oracle Cerner', fhir: true, specialty: 'Academic Medical Center', tier: 1 },
  { id: 'h070', type: 'hospital', name: 'Sir Charles Gairdner Hospital', city: 'Perth', state: 'WA', country: 'Australia', beds: 572, ehr: 'Epic', fhir: true, specialty: 'Academic Medical Center', tier: 1 },
  // ── Germany ────────────────────────────────────────────────────────────────
  { id: 'h071', type: 'hospital', name: 'Charité – Universitätsmedizin Berlin', city: 'Berlin', state: null, country: 'Germany', beds: 3001, ehr: 'SAP Health', fhir: true, specialty: 'Academic Medical Center', tier: 2 },
  { id: 'h072', type: 'hospital', name: 'Universitätsklinikum Hamburg-Eppendorf', city: 'Hamburg', state: null, country: 'Germany', beds: 1700, ehr: 'Oracle Cerner', fhir: true, specialty: 'Academic Medical Center', tier: 1 },
  { id: 'h073', type: 'hospital', name: 'Klinikum der LMU München', city: 'Munich', state: null, country: 'Germany', beds: 2000, ehr: 'Oracle Cerner', fhir: true, specialty: 'Academic Medical Center', tier: 1 },
  { id: 'h074', type: 'hospital', name: 'Universitätsklinikum Frankfurt', city: 'Frankfurt', state: null, country: 'Germany', beds: 1500, ehr: 'SAP Health', fhir: true, specialty: 'Academic Medical Center', tier: 2 },
  // ── France ─────────────────────────────────────────────────────────────────
  { id: 'h075', type: 'hospital', name: 'Hôpital Pitié-Salpêtrière', city: 'Paris', state: null, country: 'France', beds: 2000, ehr: 'Custom EHR', fhir: false, specialty: 'Academic Medical Center', tier: 3 },
  { id: 'h076', type: 'hospital', name: 'Hôpital Lariboisière', city: 'Paris', state: null, country: 'France', beds: 669, ehr: 'Custom EHR', fhir: false, specialty: 'General Acute Care', tier: 3 },
  { id: 'h077', type: 'hospital', name: 'CHU de Lyon', city: 'Lyon', state: null, country: 'France', beds: 2600, ehr: 'Oracle Cerner', fhir: true, specialty: 'Academic Medical Center', tier: 1 },
  // ── UAE / Middle East ──────────────────────────────────────────────────────
  { id: 'h078', type: 'hospital', name: 'Cleveland Clinic Abu Dhabi', city: 'Abu Dhabi', state: null, country: 'UAE', beds: 364, ehr: 'Epic', fhir: true, specialty: 'Academic Medical Center', tier: 1 },
  { id: 'h079', type: 'hospital', name: 'Johns Hopkins Aramco Healthcare', city: 'Dhahran', state: null, country: 'Saudi Arabia', beds: 330, ehr: 'Epic', fhir: true, specialty: 'General Acute Care', tier: 1 },
  { id: 'h080', type: 'hospital', name: 'American Hospital Dubai', city: 'Dubai', state: null, country: 'UAE', beds: 244, ehr: 'Epic', fhir: true, specialty: 'General Acute Care', tier: 1 },
  // ── Singapore / Asia ───────────────────────────────────────────────────────
  { id: 'h081', type: 'hospital', name: 'Singapore General Hospital', city: 'Singapore', state: null, country: 'Singapore', beds: 1785, ehr: 'Oracle Cerner', fhir: true, specialty: 'Academic Medical Center', tier: 1 },
  { id: 'h082', type: 'hospital', name: 'National University Hospital Singapore', city: 'Singapore', state: null, country: 'Singapore', beds: 1200, ehr: 'Epic', fhir: true, specialty: 'Academic Medical Center', tier: 1 },
  { id: 'h083', type: 'hospital', name: 'Bumrungrad International Hospital', city: 'Bangkok', state: null, country: 'Thailand', beds: 554, ehr: 'Oracle Cerner', fhir: true, specialty: 'International Hospital', tier: 1 },
  { id: 'h084', type: 'hospital', name: "St. Luke's Medical Center", city: 'Manila', state: null, country: 'Philippines', beds: 800, ehr: 'Oracle Cerner', fhir: true, specialty: 'Academic Medical Center', tier: 1 },
  // ── Japan ──────────────────────────────────────────────────────────────────
  { id: 'h085', type: 'hospital', name: 'University of Tokyo Hospital', city: 'Tokyo', state: null, country: 'Japan', beds: 1214, ehr: 'Custom EHR', fhir: true, specialty: 'Academic Medical Center', tier: 2 },
  { id: 'h086', type: 'hospital', name: 'Osaka University Hospital', city: 'Osaka', state: null, country: 'Japan', beds: 900, ehr: 'Custom EHR', fhir: true, specialty: 'Academic Medical Center', tier: 2 },
  // ── India ──────────────────────────────────────────────────────────────────
  { id: 'h087', type: 'hospital', name: 'Apollo Hospitals', city: 'Chennai', state: null, country: 'India', beds: 710, ehr: 'Oracle Cerner', fhir: true, specialty: 'Multi-Specialty', tier: 1 },
  { id: 'h088', type: 'hospital', name: 'Fortis Hospital', city: 'Bangalore', state: null, country: 'India', beds: 400, ehr: 'Oracle Cerner', fhir: true, specialty: 'Multi-Specialty', tier: 1 },
  { id: 'h089', type: 'hospital', name: 'All India Institute of Medical Sciences', city: 'New Delhi', state: null, country: 'India', beds: 2478, ehr: 'Custom EHR', fhir: false, specialty: 'Academic Medical Center', tier: 3 },
  // ── Brazil ─────────────────────────────────────────────────────────────────
  { id: 'h090', type: 'hospital', name: 'Hospital das Clínicas São Paulo', city: 'São Paulo', state: null, country: 'Brazil', beds: 2200, ehr: 'Custom EHR', fhir: false, specialty: 'Academic Medical Center', tier: 3 },
  { id: 'h091', type: 'hospital', name: 'Hospital Albert Einstein', city: 'São Paulo', state: null, country: 'Brazil', beds: 678, ehr: 'Epic', fhir: true, specialty: 'Academic Medical Center', tier: 1 },
  // ── South Africa ───────────────────────────────────────────────────────────
  { id: 'h092', type: 'hospital', name: 'Groote Schuur Hospital', city: 'Cape Town', state: null, country: 'South Africa', beds: 938, ehr: 'Meditech', fhir: false, specialty: 'Academic Medical Center', tier: 2 },
  { id: 'h093', type: 'hospital', name: 'Chris Hani Baragwanath Hospital', city: 'Johannesburg', state: null, country: 'South Africa', beds: 3200, ehr: 'Meditech', fhir: false, specialty: 'General Acute Care', tier: 2 },
  // ── Labs & Specialty ───────────────────────────────────────────────────────
  { id: 'h094', type: 'lab', name: 'Quest Diagnostics', city: 'Nationwide', state: null, country: 'US', ehr: 'HL7 Interface', fhir: true, specialty: 'Clinical Laboratory', tier: 2 },
  { id: 'h095', type: 'lab', name: 'LabCorp', city: 'Nationwide', state: null, country: 'US', ehr: 'HL7 Interface', fhir: true, specialty: 'Clinical Laboratory', tier: 2 },
  { id: 'h096', type: 'lab', name: 'BioReference Laboratories', city: 'Elmwood Park', state: 'NJ', country: 'US', ehr: 'Custom', fhir: false, specialty: 'Clinical Laboratory', tier: 3 },
  { id: 'h097', type: 'pharmacy', name: 'CVS Health / Caremark', city: 'Nationwide', state: null, country: 'US', ehr: 'Surescripts', fhir: true, specialty: 'Pharmacy', tier: 2 },
  { id: 'h098', type: 'pharmacy', name: 'Walgreens Pharmacy', city: 'Nationwide', state: null, country: 'US', ehr: 'Surescripts', fhir: true, specialty: 'Pharmacy', tier: 2 },
  { id: 'h099', type: 'clinic', name: 'MinuteClinic (CVS)', city: 'Nationwide', state: null, country: 'US', ehr: 'Epic', fhir: true, specialty: 'Urgent Care', tier: 1 },
  { id: 'h100', type: 'clinic', name: 'Kaiser Permanente', city: 'Oakland', state: 'CA', country: 'US', beds: 39, ehr: 'Epic', fhir: true, specialty: 'Health System', tier: 1 },
];

// ── Physician data ────────────────────────────────────────────────────────────

const PHYSICIANS: SearchRecord[] = [
  { id: 'p001', type: 'physician', name: 'Dr. Sarah Chen', specialty: 'Cardiology', hospital: 'Mayo Clinic', city: 'Rochester', state: 'MN', country: 'US', npi: '1234567890', fhir: true },
  { id: 'p002', type: 'physician', name: "Dr. Michael O'Brien", specialty: 'Cardiology', hospital: 'Cleveland Clinic', city: 'Cleveland', state: 'OH', country: 'US', npi: '1234567891', fhir: true },
  { id: 'p003', type: 'physician', name: 'Dr. Aisha Patel', specialty: 'Interventional Cardiology', hospital: 'Johns Hopkins Hospital', city: 'Baltimore', state: 'MD', country: 'US', npi: '1234567892', fhir: true },
  { id: 'p004', type: 'physician', name: 'Dr. James Whitfield', specialty: 'Medical Oncology', hospital: 'Memorial Sloan Kettering', city: 'New York', state: 'NY', country: 'US', npi: '1234567893', fhir: true },
  { id: 'p005', type: 'physician', name: 'Dr. Maria Santos', specialty: 'Radiation Oncology', hospital: 'MD Anderson Cancer Center', city: 'Houston', state: 'TX', country: 'US', npi: '1234567894', fhir: true },
  { id: 'p006', type: 'physician', name: 'Dr. Robert Kim', specialty: 'Neurology', hospital: 'Massachusetts General Hospital', city: 'Boston', state: 'MA', country: 'US', npi: '1234567895', fhir: true },
  { id: 'p007', type: 'physician', name: 'Dr. Emma Thompson', specialty: 'Neurosurgery', hospital: 'UCSF Medical Center', city: 'San Francisco', state: 'CA', country: 'US', npi: '1234567896', fhir: true },
  { id: 'p008', type: 'physician', name: 'Dr. David Rodriguez', specialty: 'Orthopedic Surgery', hospital: 'OSS Health', city: 'York', state: 'PA', country: 'US', npi: '1234567897', fhir: true },
  { id: 'p009', type: 'physician', name: 'Dr. Lisa Wang', specialty: 'Sports Medicine & Orthopedics', hospital: 'HSS New York', city: 'New York', state: 'NY', country: 'US', npi: '1234567898', fhir: true },
  { id: 'p010', type: 'physician', name: 'Dr. Thomas Nguyen', specialty: 'Internal Medicine', hospital: 'Kaiser Permanente', city: 'Los Angeles', state: 'CA', country: 'US', npi: '1234567899', fhir: true },
  { id: 'p011', type: 'physician', name: 'Dr. Priya Sharma', specialty: 'Family Medicine', hospital: 'Geisinger Medical Center', city: 'Danville', state: 'PA', country: 'US', npi: '1234567900', fhir: true },
  { id: 'p012', type: 'physician', name: 'Dr. Carlos Mendez', specialty: 'Internal Medicine', hospital: 'Ochsner Medical Center', city: 'New Orleans', state: 'LA', country: 'US', npi: '1234567901', fhir: true },
  { id: 'p013', type: 'physician', name: 'Dr. Jennifer Park', specialty: 'Pediatrics', hospital: "Children's Hospital of Philadelphia", city: 'Philadelphia', state: 'PA', country: 'US', npi: '1234567902', fhir: true },
  { id: 'p014', type: 'physician', name: 'Dr. Andrew Scott', specialty: 'Pediatric Cardiology', hospital: "Boston Children's Hospital", city: 'Boston', state: 'MA', country: 'US', npi: '1234567903', fhir: true },
  { id: 'p015', type: 'physician', name: 'Dr. Fatima Al-Hassan', specialty: 'Endocrinology & Diabetes', hospital: 'Stanford Health Care', city: 'Stanford', state: 'CA', country: 'US', npi: '1234567904', fhir: true },
  { id: 'p016', type: 'physician', name: 'Dr. William Foster', specialty: 'Endocrinology', hospital: 'Vanderbilt University Medical Center', city: 'Nashville', state: 'TN', country: 'US', npi: '1234567905', fhir: true },
  { id: 'p017', type: 'physician', name: 'Dr. Rachel Green', specialty: 'Gastroenterology', hospital: 'Northwestern Memorial Hospital', city: 'Chicago', state: 'IL', country: 'US', npi: '1234567906', fhir: true },
  { id: 'p018', type: 'physician', name: 'Dr. Steven Park', specialty: 'Hepatology', hospital: 'UPMC Presbyterian', city: 'Pittsburgh', state: 'PA', country: 'US', npi: '1234567907', fhir: true },
  { id: 'p019', type: 'physician', name: 'Dr. Monica Rivera', specialty: 'Pulmonology & Critical Care', hospital: 'Duke University Hospital', city: 'Durham', state: 'NC', country: 'US', npi: '1234567908', fhir: true },
  { id: 'p020', type: 'physician', name: 'Dr. Jonathan Lee', specialty: 'Diagnostic Radiology', hospital: 'Yale New Haven Hospital', city: 'New Haven', state: 'CT', country: 'US', npi: '1234567909', fhir: true },
  { id: 'p021', type: 'physician', name: 'Dr. Oliver Hayes', specialty: 'Cardiology', hospital: "Guy's and St Thomas' NHS Trust", city: 'London', state: null, country: 'UK', fhir: true },
  { id: 'p022', type: 'physician', name: 'Dr. Sophie Clarke', specialty: 'Oncology', hospital: 'University College London Hospitals', city: 'London', state: null, country: 'UK', fhir: true },
  { id: 'p023', type: 'physician', name: 'Dr. Raj Kapoor', specialty: 'Neurology', hospital: "King's College Hospital NHS Trust", city: 'London', state: null, country: 'UK', fhir: true },
  { id: 'p024', type: 'physician', name: 'Dr. Michelle Tremblay', specialty: 'Internal Medicine', hospital: 'Toronto General Hospital', city: 'Toronto', state: 'ON', country: 'Canada', fhir: true },
  { id: 'p025', type: 'physician', name: 'Dr. Kevin Zhang', specialty: 'Surgery', hospital: 'Vancouver General Hospital', city: 'Vancouver', state: 'BC', country: 'Canada', fhir: true },
  { id: 'p026', type: 'physician', name: 'Dr. Hannah Morrison', specialty: 'Obstetrics & Gynecology', hospital: 'Royal Melbourne Hospital', city: 'Melbourne', state: 'VIC', country: 'Australia', fhir: true },
  { id: 'p027', type: 'physician', name: "Dr. Liam O'Connor", specialty: 'Emergency Medicine', hospital: 'Royal Sydney Hospital', city: 'Sydney', state: 'NSW', country: 'Australia', fhir: true },
  { id: 'p028', type: 'physician', name: 'Dr. Nina Okafor', specialty: 'Psychiatry', hospital: 'NYU Langone Health', city: 'New York', state: 'NY', country: 'US', npi: '1234567910', fhir: true },
  { id: 'p029', type: 'physician', name: 'Dr. Benjamin Walsh', specialty: 'Psychiatry & Addiction Medicine', hospital: 'University of Michigan Health', city: 'Ann Arbor', state: 'MI', country: 'US', npi: '1234567911', fhir: true },
  { id: 'p030', type: 'physician', name: 'Dr. Yuki Tanaka', specialty: 'Dermatology', hospital: 'Cedars-Sinai Medical Center', city: 'Los Angeles', state: 'CA', country: 'US', npi: '1234567912', fhir: true },
  { id: 'p031', type: 'physician', name: 'Dr. Marcus Johnson', specialty: 'Urology', hospital: 'Emory University Hospital', city: 'Atlanta', state: 'GA', country: 'US', npi: '1234567913', fhir: true },
  { id: 'p032', type: 'physician', name: 'Dr. Isabel Fernandez', specialty: 'Nephrology', hospital: 'Houston Methodist Hospital', city: 'Houston', state: 'TX', country: 'US', npi: '1234567914', fhir: true },
  { id: 'p033', type: 'physician', name: 'Dr. Patricia Yoo', specialty: 'Rheumatology', hospital: "Brigham and Women's Hospital", city: 'Boston', state: 'MA', country: 'US', npi: '1234567915', fhir: true },
  { id: 'p034', type: 'physician', name: 'Dr. Anthony Bell', specialty: 'Hematology & Oncology', hospital: 'University of Colorado Hospital', city: 'Aurora', state: 'CO', country: 'US', npi: '1234567916', fhir: true },
  { id: 'p035', type: 'physician', name: 'Dr. Zara Ahmed', specialty: 'Infectious Disease', hospital: 'Mount Sinai Hospital', city: 'New York', state: 'NY', country: 'US', npi: '1234567917', fhir: true },
];

// ── Helpers ───────────────────────────────────────────────────────────────────

function getLocation(r: SearchRecord): string {
  return [r.city, r.state, r.country].filter(Boolean).join(', ');
}

function formatResult(r: SearchRecord): FormattedResult {
  if (r.type === 'physician') {
    return {
      id: r.id,
      type: 'physician',
      name: r.name,
      location: getLocation(r),
      specialty: r.specialty,
      hospital: r.hospital,
      fhir: r.fhir,
      meta: `${r.specialty} · ${r.hospital}`,
    };
  }
  return {
    id: r.id,
    type: r.type || 'hospital',
    name: r.name,
    location: getLocation(r),
    ehr: r.ehr,
    beds: r.beds,
    fhir: r.fhir,
    specialty: r.specialty,
    pilot: r.pilot || false,
    tier: r.tier,
    meta: [r.ehr, r.specialty, r.beds ? `${r.beds} beds` : null].filter(Boolean).join(' · '),
  };
}

function score(item: SearchRecord, query: string): number {
  const q = query.toLowerCase().trim();
  const fields = [item.name, item.city, item.state, item.country, item.specialty, item.hospital, item.ehr]
    .filter(Boolean)
    .map(f => (f as string).toLowerCase());

  let s = 0;
  for (const field of fields) {
    if (field === q) { s += 20; break; }
    if (field.startsWith(q)) { s += 12; break; }
    if (field.includes(q)) { s += 6; break; }
    const words = field.split(/[\s,\-.]+/);
    for (const word of words) {
      if (word.startsWith(q)) { s += 4; break; }
      if (word.includes(q)) { s += 2; break; }
    }
  }

  if (item.fhir)   s += 1;
  if (item.pilot)  s += 3;
  if (item.tier === 1) s += 0.5;

  return s;
}

// ── Route handler ─────────────────────────────────────────────────────────────

router.get('/', (req: Request, res: Response): void => {
  const q     = ((req.query['q'] as string) || '').trim();
  const type  = (req.query['type'] as string) || 'all';
  const limit = Math.min(parseInt((req.query['limit'] as string) || '10', 10), 20);

  if (!q || q.length < 1) {
    const defaults = [...HOSPITALS.filter(h => h.pilot), ...HOSPITALS.slice(0, 5)]
      .slice(0, 8)
      .map(formatResult);
    res.json({ results: defaults, total: defaults.length, query: '' });
    return;
  }

  const corpus: SearchRecord[] = [
    ...(type === 'physician' ? [] : HOSPITALS),
    ...(type === 'hospital'  ? [] : PHYSICIANS),
  ];

  const scored = corpus
    .map(item => ({ item, s: score(item, q) }))
    .filter(({ s }) => s > 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, limit)
    .map(({ item }) => formatResult(item));

  res.json({ results: scored, total: scored.length, query: q });
});

export default router;
