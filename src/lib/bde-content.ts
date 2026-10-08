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

export const announcements: Announcement[] = [];

export const initialPollOptions: PollOption[] = [
  { id: "halloween", label: "Halloween", votes: 0 },
  { id: "jazz-club", label: "Jazz Club", votes: 0 },
];

export const studentEvents: StudentEvent[] = [
  {
    id: "after-class",
    type: "After class",
    day: "15",
    month: "OCTOBRE",
    title: "After class",
    location: "Lieu à confirmer",
    time: "Après les cours",
    note: "Jeudi 15 octobre. Le thème sera choisi par cette enquête.",
  },
];

export const perks: { title: string; text: string; icon: "ticket" | "gift" | "sparkles" }[] = [];
