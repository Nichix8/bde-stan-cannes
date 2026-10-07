export type Announcement = {
  category: string;
  title: string;
  summary: string;
  date: string;
};

export type PollOption = {
  id: string;
  label: string;
  votes: number;
};

export type StudentEvent = {
  id: string;
  type: "Soirée" | "After class";
  day: string;
  month: string;
  title: string;
  location: string;
  time: string;
  note: string;
};

export const announcements: Announcement[] = [
  {
    category: "À savoir",
    title: "La boîte à idées est ouverte",
    summary: "Une envie pour la vie du lycée ? Dépose ton idée, même si elle n’est pas encore parfaite.",
    date: "Cette semaine",
  },
  {
    category: "Vie lycéenne",
    title: "Rejoins la prochaine réunion du BDE",
    summary: "Un temps ouvert pour proposer, organiser et faire avancer les projets des élèves.",
    date: "Date à confirmer",
  },
  {
    category: "Pratique",
    title: "Toutes les infos au même endroit",
    summary: "Les annonces, dates et décisions importantes seront regroupées ici au fil de l’année.",
    date: "Nouveau",
  },
];

export const initialPollOptions: PollOption[] = [
  { id: "terrasse", label: "Goûter en terrasse", votes: 46 },
  { id: "sport", label: "Tournoi interclasses", votes: 38 },
  { id: "cinema", label: "Séance ciné", votes: 29 },
];

export const studentEvents: StudentEvent[] = [
  {
    id: "after-class",
    type: "After class",
    day: "—",
    month: "BIENTÔT",
    title: "Premier after class",
    location: "Lieu communiqué prochainement",
    time: "Après les cours",
    note: "Une parenthèse simple pour se retrouver entre élèves.",
  },
  {
    id: "soiree-bde",
    type: "Soirée",
    day: "—",
    month: "À VENIR",
    title: "La prochaine soirée du BDE",
    location: "Informations à venir",
    time: "Horaire à confirmer",
    note: "Le thème et les inscriptions seront annoncés ici.",
  },
];

export const perks = [
  { icon: "ticket", title: "Tarifs étudiants", text: "Les offres partenaires apparaîtront ici dès leur confirmation." },
  { icon: "gift", title: "Petites surprises", text: "Des avantages ponctuels réservés à la communauté Stan Cannes." },
  { icon: "sparkles", title: "Bons plans locaux", text: "Une sélection utile à Cannes, proposée et vérifiée par le BDE." },
] as const;