export const users = [
  { id: 'me', name: 'Hervé', initials: 'HR', color: '#0ea5a4' },
  { id: 'al', name: 'Alice', initials: 'AL', color: '#f59e0b' },
  { id: 'br', name: 'Bruno', initials: 'BR', color: '#3b82f6' },
];

// Minimal place model for design prototype
// owner: who added it; savedBy: who saved it
export const places = [
  {
    id: 'p1',
    title: 'Café Central',
    address: 'Herrengasse 14, 1010 Wien',
    lat: 48.21068,
    lng: 16.36555,
    tags: ['coffee', 'classic'],
    note: 'Parfait pour un café et un apfelstrudel. Toujours impressionnant.',
    owner: 'me',
    savedBy: ['me', 'al'],
  },
  {
    id: 'p2',
    title: 'Steirereck (mock)',
    address: 'Am Heumarkt 2A, 1030 Wien',
    lat: 48.2052,
    lng: 16.3799,
    tags: ['fine-dining', 'date'],
    note: 'Expérience très haut de gamme. (Données mock)',
    owner: 'al',
    savedBy: ['al', 'me', 'br'],
  },
  {
    id: 'p3',
    title: 'Naschmarkt Spot',
    address: 'Naschmarkt, Wien',
    lat: 48.2004,
    lng: 16.3613,
    tags: ['market', 'lunch'],
    note: 'Balade + pick un stand. Idéal le samedi.',
    owner: 'br',
    savedBy: ['br'],
  },
  {
    id: 'p4',
    title: 'Lagana (Villach)',
    address: 'Villach (Voco), Kärnten',
    lat: 46.6142,
    lng: 13.8470,
    tags: ['hotel', 'dinner'],
    note: 'Bon repère. À préciser.',
    owner: 'me',
    savedBy: ['me'],
  },
];
