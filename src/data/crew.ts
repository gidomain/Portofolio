export interface CrewPerson {
  id: string;
  name: string;
  role: string;
}

/**
 * Eleven live SIMRS & healthcare-IT collaborators active across the page on desktop.
 * Visual identity comes from the active theme's crew gradient slots (index = slot 0..10).
 */
export const CREW: readonly CrewPerson[] = [
  { id: 'lili-kurniawan', name: 'Lili Kurniawan', role: 'Clinical UX' },
  { id: 'putra-alana', name: 'Putra Alana', role: 'DBA / SQL' },
  { id: 'rega-faried', name: 'Rega Faried', role: 'HL7 / FHIR' },
  { id: 'rafiuddin', name: 'Rafiuddin', role: 'QA Lead' },
  { id: 'nur-prabu', name: 'Nur Prabu', role: 'DevOps' },
  { id: 'elinda-puspita', name: 'Elinda Puspita', role: 'Infra Sec' },
  { id: 'nadin-salman-haikal', name: 'Nadin Salman Haikal', role: 'Billing Flow' },
  { id: 'aditya-rivaldi', name: 'Aditya Rivaldi', role: 'Registration' },
  { id: 'frisza-dias-puspitasari', name: 'Frisza Dias Puspitasari', role: 'Data Migration' },
  { id: 'asep-saipul-anwar', name: 'Asep Saipul Anwar', role: 'Security' },
  { id: 'muhammad-rendy-ramadanni', name: 'Muhammad Rendy Ramadanni', role: 'Backend' },
];

export const CREW_STORAGE_KEY = 'anugrah:presence';
export const CREW_DEFAULT_ON = true;
