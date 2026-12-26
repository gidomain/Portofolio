export interface CrewPerson {
  id: string;
  name: string;
  role: string;
  color: string;
  gradient: string;
}

/** Eleven live SIMRS & healthcare-IT collaborators active across the page on desktop. */
export const CREW: readonly CrewPerson[] = [
  { id: 'lili-kurniawan', name: 'Lili Kurniawan', role: 'Clinical UX', color: '#ea5062', gradient: 'linear-gradient(90deg, #ea5062 0%, #f68b6d 100%)' },
  { id: 'putra-alana', name: 'Putra Alana', role: 'DBA / SQL', color: '#3adbd2', gradient: 'linear-gradient(90deg, #f37056 0%, #e1d8cf 32%, #3adbd2 66%, #24a4b8 100%)' },
  { id: 'rega-faried', name: 'Rega Faried', role: 'HL7 / FHIR', color: '#48ae9c', gradient: 'linear-gradient(90deg, #86cfb2 0%, #48ae9c 48%, #3a8e99 100%)' },
  { id: 'rafiuddin', name: 'Rafiuddin', role: 'QA Lead', color: '#3fa8d8', gradient: 'linear-gradient(90deg, #f47232 0%, #8ed8f8 48%, #3fa8d8 100%)' },
  { id: 'nur-prabu', name: 'Nur Prabu', role: 'DevOps', color: '#f5942d', gradient: 'linear-gradient(90deg, #f9d554 0%, #f5942d 44%, #eb5533 100%)' },
  { id: 'elinda-puspita', name: 'Elinda Puspita', role: 'Infra Sec', color: '#f58290', gradient: 'linear-gradient(90deg, #ee5e6e 0%, #f58d93 34%, #f4dbe0 66%, #2ec7df 100%)' },
  { id: 'nadin-salman-haikal', name: 'Nadin Salman Haikal', role: 'Billing Flow', color: '#fdc46a', gradient: 'linear-gradient(90deg, #fdc46a 0%, #e9ccb3 36%, #8eb6c0 70%, #3b93b3 100%)' },
  { id: 'aditya-rivaldi', name: 'Aditya Rivaldi', role: 'Registration', color: '#aeb7c7', gradient: 'linear-gradient(90deg, #f5f7fa 0%, #aeb7c7 46%, #6e86a6 100%)' },
  { id: 'frisza-dias-puspitasari', name: 'Frisza Dias Puspitasari', role: 'Data Migration', color: '#c792bd', gradient: 'linear-gradient(90deg, #fbe156 0%, #f89b5e 36%, #e17892 70%, #b58bb0 100%)' },
  { id: 'asep-saipul-anwar', name: 'Asep Saipul Anwar', role: 'Security', color: '#d2c7b0', gradient: 'linear-gradient(90deg, #f0e8cd 0%, #cdc2ab 44%, #8d8e88 100%)' },
  { id: 'muhammad-rendy-ramadanni', name: 'Muhammad Rendy Ramadanni', role: 'Backend', color: '#cc733d', gradient: 'linear-gradient(90deg, #cc733d 0%, #c8945e 44%, #7e8b9c 100%)' },
];

export const CREW_STORAGE_KEY = 'anugrah:presence';
export const CREW_DEFAULT_ON = true;