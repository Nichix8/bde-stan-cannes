// Données de démo typées : remplacées par Supabase dès que le client est configuré.
export type Track = "MPSI" | "PCSI" | "MP" | "PC" | "PSI" | "BCPST";
export const tracks: Track[] = ["MPSI", "PCSI", "MP", "PC", "PSI", "BCPST"];
export const subjects = [
  "Mathématiques",
  "Physique",
  "Chimie",
  "SI",
  "Informatique",
  "Français/Philo",
  "Anglais",
] as const;
export type Subject = (typeof subjects)[number];

export type PollOptionData = { id: string; label: string; votes: number };
export type PollData = {
  id: string;
  title: string;
  description: string;
  publicResults: boolean;
  options: PollOptionData[];
};
export const mockPolls: PollData[] = [
  {
    id: "p1",
    title: "Thème de la prochaine soirée",
    description: "Le thème retenu sera annoncé vendredi.",
    publicResults: true,
    options: [
      { id: "a", label: "Années 80", votes: 42 },
      { id: "b", label: "Casino Royale", votes: 35 },
      { id: "c", label: "Blanc total", votes: 21 },
    ],
  },
  {
    id: "p2",
    title: "Créneau de l'after class",
    description: "Un seul choix, vote secret.",
    publicResults: true,
    options: [
      { id: "a", label: "Mercredi 18h", votes: 28 },
      { id: "b", label: "Vendredi 17h30", votes: 51 },
    ],
  },
];

export type Voter = { name: string; track: Track; member: boolean; vote: string };
export const mockVoters: Voter[] = [
  { name: "Juan Ignacio", track: "MPSI", member: true, vote: "Années 80" },
  { name: "Léa Martin", track: "PCSI", member: true, vote: "Casino Royale" },
  { name: "Hugo Bernard", track: "MP", member: false, vote: "Années 80" },
  { name: "Inès Moreau", track: "BCPST", member: true, vote: "Blanc total" },
  { name: "Tom Laurent", track: "PSI", member: false, vote: "Casino Royale" },
];

export type WellbeingPoint = { week: string; score: number };
export const mockWellbeing: WellbeingPoint[] = [
  { week: "Semaine 1", score: 3.8 },
  { week: "Semaine 2", score: 3.5 },
  { week: "Semaine 3", score: 3.1 },
  { week: "Semaine 4", score: 2.9 },
  { week: "Semaine 5", score: 3.4 },
  { week: "Semaine 6", score: 3.2 },
];

export type ForumPost = {
  id: string;
  author: string;
  track: Track;
  createdAt: string;
  content: string;
  comments: number;
  anonymous: boolean;
};
export const mockPosts: ForumPost[] = [
  {
    id: "f1",
    author: "Juan",
    track: "MPSI",
    createdAt: "il y a 2 h",
    content: "Quelqu'un a des annales corrigées de colle d'algèbre linéaire ?",
    comments: 4,
    anonymous: false,
  },
  {
    id: "f2",
    author: "Léa",
    track: "PCSI",
    createdAt: "hier",
    content: "Proposition : une salle silencieuse ouverte jusqu'à 21h pendant les DS.",
    comments: 11,
    anonymous: false,
  },
  {
    id: "f3",
    author: "Anonyme #482",
    track: "MP",
    createdAt: "il y a 40 min",
    content: "Le rythme des khôlles me pèse en ce moment. Vous gérez comment le sommeil ?",
    comments: 7,
    anonymous: true,
  },
  {
    id: "f4",
    author: "Anonyme #117",
    track: "PSI",
    createdAt: "il y a 3 h",
    content: "Est-ce normal de douter de son orientation en milieu de première année ?",
    comments: 9,
    anonymous: true,
  },
];

export type GalleryImage = { id: string; url: string; description: string };
// À remplacer par les liens du dossier Google Drive du BDE.
export const mockGallery: GalleryImage[] = [];

export type Resource = {
  id: string;
  name: string;
  uploadedBy: string;
  date: string;
  track: Track;
  subject: Subject;
  url: string;
};
export const mockResources: Resource[] = [
  { id: "r1", name: "Fiche — Réduction des endomorphismes.pdf", uploadedBy: "Juan", date: "02/10/2026", track: "MPSI", subject: "Mathématiques", url: "#" },
  { id: "r2", name: "TD Thermodynamique corrigé.pdf", uploadedBy: "Léa", date: "28/09/2026", track: "PCSI", subject: "Physique", url: "#" },
  { id: "r3", name: "Méthode dissertation philo.pdf", uploadedBy: "Inès", date: "25/09/2026", track: "BCPST", subject: "Français/Philo", url: "#" },
  { id: "r4", name: "Python — tris et complexité.ipynb", uploadedBy: "Tom", date: "20/09/2026", track: "PSI", subject: "Informatique", url: "#" },
];

export type HoodieOrder = { name: string; track: Track; member: boolean; size: string; price: number };
export const mockHoodieOrders: HoodieOrder[] = [
  { name: "Juan Ignacio", track: "MPSI", member: true, size: "M", price: 25 },
  { name: "Léa Martin", track: "PCSI", member: true, size: "S", price: 25 },
  { name: "Hugo Bernard", track: "MP", member: false, size: "L", price: 32 },
  { name: "Tom Laurent", track: "PSI", member: false, size: "XL", price: 32 },
];

export type AdminMetrics = { members: number; funds: number; activePolls: number };
export const mockMetrics: AdminMetrics = { members: 214, funds: 3860, activePolls: 2 };
