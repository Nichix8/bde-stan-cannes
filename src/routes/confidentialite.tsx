import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, type LegalSection } from "@/components/bde/LegalPage";

const T = "Politique de confidentialité — BDE Stan Cannes";
const D = "Comment le BDE de Stanislas Cannes collecte et utilise les données des élèves.";

export const Route = createFileRoute("/confidentialite")({
  head: () => ({
    meta: [
      { title: T },
      { name: "description", content: D },
      { property: "og:title", content: T },
      { property: "og:description", content: D },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <LegalPage title="Politique de confidentialité" intro={D} sections={sections} />,
});

const sections: LegalSection[] = [
  { title: "Qui sommes-nous", body: ["Ce site est édité par le Bureau des Élèves (BDE) de Stanislas Cannes. Il est réservé aux élèves de l'établissement."] },
  { title: "Données collectées", body: ["Lors de l'inscription (par email ou avec Google) : nom, prénom, adresse email, filière et, avec Google, la photo de profil.", "Lors de l'utilisation : votes aux sondages, messages du forum, réponses au radar bien-être et documents partagés."] },
  { title: "Utilisation", body: ["Ces données servent uniquement à vérifier que tu es élève, à valider ton compte, à faire fonctionner les sondages, le forum et les ressources, et à organiser les événements du BDE.", "Elles ne sont jamais vendues ni utilisées à des fins publicitaires."] },
  { title: "Votes et forum anonyme", body: ["Les votes secrets et les messages anonymes ne sont pas visibles par les autres élèves. Seuls les membres du bureau peuvent y accéder, en cas de débordement ou pour la modération."] },
  { title: "Conservation", body: ["Les données sont conservées pendant ta scolarité à Stanislas Cannes, puis supprimées au plus tard un an après ton départ, ou plus tôt sur demande."] },
  { title: "Tes droits", body: ["Tu peux demander à consulter, corriger ou supprimer tes données à tout moment en contactant le BDE (par exemple via les membres du bureau ou contact@bdestancannes.com)."] },
];
