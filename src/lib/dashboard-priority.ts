export type BentoBlockId =
  | "afterclass"
  | "poll"
  | "next_event"
  | "wellbeing"
  | "reperes";

export interface BentoBlockConfig {
  id: BentoBlockId;
  label: string;
  /**
   * Plus la priorité est élevée (grand nombre), plus le bloc apparaît haut sur la page.
   * Ex: Priorité 100 > Priorité 40 -> le bloc à 100 s'affiche plus haut.
   */
  priority: number;
  column: "main" | "sidebar";
  description?: string;
}

export const DEFAULT_BENTO_BLOCK_CONFIGS: Record<BentoBlockId, BentoBlockConfig> = {
  afterclass: {
    id: "afterclass",
    label: "After-Class Naya Club & Billetterie",
    priority: 100, // Priorité maximale : événement ce jeudi, billetterie urgente & gestion des khôlles
    column: "main",
    description: "Accès billetterie Lydia, horaires stricts et signalement khôlle tardive.",
  },
  next_event: {
    id: "next_event",
    label: "Prochain Rendez-vous & Export Calendrier",
    priority: 85, // Prioritaire dans la barre latérale
    column: "sidebar",
    description: "Carte synthétique du prochain événement et téléchargement du fichier .ics.",
  },
  wellbeing: {
    id: "wellbeing",
    label: "Pouls de la Semaine",
    priority: 65,
    column: "sidebar",
    description: "Baromètre anonyme hebdomadaire de bien-être des prépas.",
  },
  reperes: {
    id: "reperes",
    label: "Repères BDE Stanislas",
    priority: 50,
    column: "sidebar",
    description: "Rappels institutionnels et consignes de vie scolaire.",
  },
  poll: {
    id: "poll",
    label: "Consultation Étudiante (Clôturée)",
    priority: 40, // Priorité abaissée car le vote est désormais clos (antécédent / archive)
    column: "main",
    description: "Scrutin clôturé par le bureau du BDE avec résultats définitifs.",
  },
};

/**
 * Trie une liste d'éléments de bloc par ordre décroissant de priorité (les plus prioritaires en haut).
 */
export function sortBlocksByPriority<T extends { priority: number }>(blocks: T[]): T[] {
  return [...blocks].sort((a, b) => b.priority - a.priority);
}
