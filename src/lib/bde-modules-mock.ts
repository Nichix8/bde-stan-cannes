// Données de démo typées : remplacées par Supabase dès que le client est configuré.
export type Track =
  | "MPSI"
  | "PCSI"
  | "MP"
  | "PSI"
  | "STS 1"
  | "STS 2"
  | "ECG 1"
  | "ECG 2"
  | "BL 1"
  | "BL 2"
  | "L1"
  | "L3";
export const tracks: Track[] = [
  "MPSI",
  "PCSI",
  "MP",
  "PSI",
  "STS 1",
  "STS 2",
  "ECG 1",
  "ECG 2",
  "BL 1",
  "BL 2",
  "L1",
  "L3",
];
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
    id: "after-class-2026-10-15",
    title: "Quel thème pour l'after class du jeudi 15 octobre ?",
    description: "Choisis le thème de l'after class du jeudi 15 octobre.",
    publicResults: true,
    options: [
      { id: "halloween", label: "Halloween", votes: 0 },
      { id: "jazz-club", label: "Jazz Club", votes: 0 },
    ],
  },
];

export type Voter = { name: string; track: Track; member: boolean; vote: string };
export const mockVoters: Voter[] = [];

export type WellbeingPoint = { week: string; score: number };
export const mockWellbeing: WellbeingPoint[] = [];

export type ForumPost = {
  id: string;
  author: string;
  track: Track;
  createdAt: string;
  content: string;
  comments: number;
  anonymous: boolean;
};
export const mockPosts: ForumPost[] = [];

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
export const mockResources: Resource[] = [];

export type HoodieOrder = {
  name: string;
  track: Track;
  member: boolean;
  size: string;
  price: number;
};
export const mockHoodieOrders: HoodieOrder[] = [];

export type AdminMetrics = { members: number; funds: number; activePolls: number };
export const mockMetrics: AdminMetrics = { members: 0, funds: 0, activePolls: 1 };
