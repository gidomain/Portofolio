export interface CrewPerson {
  id: string;
  name: string;
  role: string;
  color: string;
}

/** Six live collaborators (colors + names reused from the simplified presence engine). */
export const CREW: readonly CrewPerson[] = [
  { id: 'rafi', name: 'Rafi', role: 'Klien', color: '#ff6b4a' },
  { id: 'sari', name: 'Sari', role: 'Product', color: '#4fb3ff' },
  { id: 'dimas', name: 'Dimas', role: 'Engineer', color: '#ffc23d' },
  { id: 'nadia', name: 'Nadia', role: 'Designer', color: '#3ee0a1' },
  { id: 'bayu', name: 'Bayu', role: 'QA', color: '#ff7eb6' },
  { id: 'tari', name: 'Tari', role: 'Research', color: '#22d3ee' },
];

export const CREW_STORAGE_KEY = 'anugrah:presence';
export const CREW_DEFAULT_ON = false;
