export interface CrewPerson {
  id: string;
  name: string;
  role: string;
  color: string;
}

/** Eleven live SIMRS & healthcare-IT collaborators active across the page on desktop. */
export const CREW: readonly CrewPerson[] = [
  { id: 'anisa', name: 'Anisa', role: 'Clinical UX', color: '#ff6b4a' },
  { id: 'rafi', name: 'Rafi', role: 'System Analyst', color: '#4fb3ff' },
  { id: 'dimas', name: 'Dimas', role: 'DBA · SQL', color: '#ffc23d' },
  { id: 'nadia', name: 'Nadia', role: 'SIMRS UAT', color: '#3ee0a1' },
  { id: 'bayu', name: 'Bayu', role: 'Bridging', color: '#ff7eb6' },
  { id: 'tari', name: 'Tari', role: 'Cutover', color: '#22d3ee' },
  { id: 'reza', name: 'Reza', role: 'HL7 / FHIR', color: '#a78bfa' },
  { id: 'salsa', name: 'Salsa', role: 'QA Lead', color: '#fb923c' },
  { id: 'bagas', name: 'Bagas', role: 'DevOps', color: '#34d399' },
  { id: 'mira', name: 'Mira', role: 'Medical Coder', color: '#f472b6' },
  { id: 'yoga', name: 'Yoga', role: 'Infra Sec', color: '#60a5fa' },
];

export const CREW_STORAGE_KEY = 'anugrah:presence';
export const CREW_DEFAULT_ON = true;
