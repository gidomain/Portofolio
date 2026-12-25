export interface CrewPerson {
  id: string;
  name: string;
  role: string;
  color: string;
}

/** Eleven live SIMRS & healthcare-IT collaborators active across the page on desktop. */
export const CREW: readonly CrewPerson[] = [
  { id: 'lili-kurniawan', name: 'Lili Kurniawan', role: 'Clinical UX', color: '#ff5a36' },
  { id: 'putra-alana', name: 'Putra Alana', role: 'DBA / SQL', color: '#ff4da6' },
  { id: 'rega-faried', name: 'Rega Faried', role: 'HL7 / FHIR', color: '#06b6d4' },
  { id: 'rafiuddin', name: 'Rafiuddin', role: 'QA Lead', color: '#8b5cf6' },
  { id: 'nur-prabu', name: 'Nur Prabu', role: 'DevOps', color: '#f97316' },
  { id: 'elinda-puspita', name: 'Elinda Puspita', role: 'Infra Sec', color: '#2563eb' },
  { id: 'nadin-salman-haikal', name: 'Nadin Salman Haikal', role: 'Billing Flow', color: '#eab308' },
  { id: 'aditya-rivaldi', name: 'Aditya Rivaldi', role: 'Registration', color: '#d946ef' },
  { id: 'frisza-dias-puspitasari', name: 'Frisza Dias Puspitasari', role: 'Data Migration', color: '#84cc16' },
  { id: 'andi-ardiansyah-amir', name: 'Andi Ardiansyah Amir', role: 'Security', color: '#10b981' },
  { id: 'muhammad-rendy-ramadanni', name: 'Muhammad Rendy Ramadanni', role: 'Backend', color: '#38bdf8' },
];

export const CREW_STORAGE_KEY = 'anugrah:presence';
export const CREW_DEFAULT_ON = true;
