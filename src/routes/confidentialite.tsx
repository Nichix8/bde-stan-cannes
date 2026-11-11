import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, type LegalSection } from "@/components/bde/LegalPage";

const T = "Politique de confidentialité · BDE Stan Cannes";
const D =
  "Cette politique explique quelles données sont traitées dans l'espace élèves du BDE Stanislas Cannes, pourquoi, pendant combien de temps et quels sont tes droits.";

export const Route = createFileRoute("/confidentialite")({
  staticData: { sitemap: true },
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
  {
    title: "Responsable du traitement",
    body: [
      "Le responsable du traitement est le Bureau des Élèves (BDE) de Stanislas Cannes, pour les traitements réalisés dans cet espace élèves. Le site est destiné aux élèves et étudiants de l'établissement.",
      "Pour toute question relative à tes données, écris à ignacio@juanignacioramos.com. Si une adresse administrative ou un délégué à la protection des données est désigné ultérieurement, ses coordonnées seront ajoutées ici.",
    ],
  },
  {
    title: "Données collectées et source",
    body: [
      "Lors de la création d'un compte par email : adresse email, prénom, nom et filière. Le mot de passe est géré par le service d'authentification et n'est pas accessible en clair au BDE.",
      "Lors d'une connexion avec Google : identifiant de compte Google, adresse email, nom, prénom et, selon les informations transmises par Google, image de profil. Le BDE ne reçoit pas ton mot de passe Google.",
      "Lors de l'utilisation du site : statut de validation du compte, votes et choix de sondage, inscriptions d'intérêt aux événements, messages et commentaires du forum, réponses au radar de bien-être, documents partagés et journaux techniques nécessaires à la sécurité.",
      "Les données sont fournies directement par toi, par Google lorsque tu choisis cette connexion, ou par le BDE lorsqu'il valide et modère un compte ou un contenu.",
    ],
  },
  {
    title: "Finalités et bases légales",
    body: [
      "Gérer les comptes, vérifier l'appartenance à Stanislas Cannes et donner accès à l'espace élèves : exécution du service demandé et intérêt légitime du BDE à réserver ses outils à sa communauté.",
      "Organiser les sondages, votes, événements, forum, ressources et actions de bien-être : exécution du service demandé et intérêt légitime du BDE à faire fonctionner la vie étudiante.",
      "Prévenir la fraude, sécuriser les comptes, modérer les contenus et traiter les signalements : intérêt légitime à assurer la sécurité et le bon fonctionnement du service.",
      "Aucune donnée n'est vendue, louée ou utilisée pour afficher de la publicité ciblée. Il n'y a pas de décision produisant un effet juridique fondée exclusivement sur un traitement automatisé.",
    ],
  },
  {
    title: "Connexion Google et prestataires",
    body: [
      "Si tu choisis « Continuer avec Google », l'authentification utilise Google OAuth. Google traite alors les données selon sa propre politique de confidentialité et tu peux révoquer l'accès depuis ton compte Google.",
      "L'application utilise Supabase pour l'authentification, la base de données et les règles d'accès. Supabase agit uniquement pour fournir ces services selon les instructions du BDE. Les données peuvent être hébergées ou traitées dans des pays situés hors de l'Espace économique européen ; les garanties prévues par le RGPD (notamment les clauses contractuelles types lorsqu'elles sont applicables) sont utilisées par le prestataire.",
      "Le site peut utiliser des services techniques d'hébergement, de journalisation d'erreurs et de diffusion de contenu strictement nécessaires au fonctionnement. Aucun de ces services n'est utilisé pour vendre ou profiler les élèves.",
    ],
  },
  {
    title: "Données utilisateur Google",
    body: [
      "Avec « Continuer avec Google », l'application demande uniquement les autorisations de base openid, email et profile. Elle reçoit ton adresse email, ton nom, ton identifiant de compte Google et, si disponible, ta photo de profil. Aucun accès à Gmail, Drive, Agenda, Contacts ou autre donnée Google n'est demandé.",
      "Ces données servent uniquement à créer et identifier ton compte, à vérifier que tu es élève de Stanislas Cannes et à afficher ton nom aux administrateurs du BDE chargés de valider les comptes.",
      "Les données Google ne sont jamais vendues, transmises à des tiers à des fins publicitaires, ni utilisées pour entraîner des modèles d'intelligence artificielle. Elles sont stockées chez notre prestataire d'authentification et de base de données (Supabase) avec un accès réservé aux administrateurs autorisés.",
      "L'utilisation et le transfert des informations reçues des API Google respectent la Google API Services User Data Policy, y compris les exigences de Limited Use. Tu peux supprimer ton compte et tes données en écrivant à ignacio@juanignacioramos.com, et révoquer l'accès sur myaccount.google.com/permissions.",
    ],
  },
  {
    title: "Votes, forum et confidentialité",
    body: [
      "Un vote est rattaché à ton compte afin d'empêcher plusieurs votes pour un même sondage. Les résultats publiés affichent uniquement des totaux par option.",
      "Un message publié en mode anonyme masque ton identité aux autres élèves. Le BDE peut toutefois accéder aux informations nécessaires à la modération et à la sécurité lorsqu'un abus est signalé ou constaté.",
      "Les administrateurs autorisés peuvent accéder aux données nécessaires à la validation des comptes, à la modération, aux exports administratifs et au fonctionnement du BDE. Les autres élèves n'ont pas accès à ces données.",
    ],
  },
  {
    title: "Cookies, stockage local et journaux",
    body: [
      "Le site utilise principalement des cookies ou un stockage local strictement nécessaires pour maintenir une session de connexion, mémoriser un état d'interface et empêcher les votes répétés dans le navigateur. Ces éléments ne servent pas à suivre ta navigation à des fins publicitaires.",
      "Des journaux techniques peuvent contenir une adresse IP, des informations de navigateur, des dates de connexion et des erreurs afin de détecter les abus et de maintenir la sécurité. Ils ne sont pas utilisés pour établir un profil public des élèves.",
    ],
  },
  {
    title: "Durées de conservation",
    body: [
      "Les données de compte et de profil sont conservées pendant la durée de ton inscription à l'espace élèves, puis supprimées ou anonymisées dans un délai maximal d'un an après la fin de ta scolarité ou la fermeture du compte, sauf obligation légale ou nécessité de traiter un litige.",
      "Les votes sont conservés pendant la durée de vie du sondage et de la publication de ses résultats, puis supprimés ou agrégés lorsque leur conservation nominative n'est plus nécessaire.",
      "Les contenus du forum et documents partagés sont conservés tant qu'ils sont utiles à la communauté ou jusqu'à leur suppression par le BDE. Les journaux de sécurité sont conservés pendant la durée strictement nécessaire à la prévention des abus.",
    ],
  },
  {
    title: "Tes droits",
    body: [
      "Tu peux demander l'accès à tes données, leur rectification, leur effacement, la limitation d'un traitement, ou recevoir les données que tu as fournies dans un format portable lorsque le RGPD le prévoit. Tu peux aussi t'opposer à un traitement fondé sur l'intérêt légitime.",
      "Pour exercer un droit, écris à ignacio@juanignacioramos.com depuis l'adresse associée à ton compte et indique précisément ta demande. Le BDE peut demander un justificatif raisonnable d'identité afin d'éviter de communiquer des données à la mauvaise personne. Une réponse est fournie dans le délai prévu par le RGPD.",
      "Tu peux également introduire une réclamation auprès de la CNIL, 3 place de Fontenoy, TSA 80715, 75334 Paris Cedex 07, ou sur www.cnil.fr.",
    ],
  },
  {
    title: "Mineurs et sécurité",
    body: [
      "L'accès est réservé aux élèves de Stanislas Cannes. Si tu es mineur, utilise le service avec l'accord et l'accompagnement de ton représentant légal lorsque la loi l'exige. Si tu penses qu'une donnée a été collectée de manière inappropriée, contacte immédiatement le BDE.",
      "Le BDE applique des mesures d'accès, d'authentification et de contrôle des permissions adaptées. Aucun service en ligne ne pouvant garantir une sécurité absolue, signale rapidement toute perte d'accès, utilisation suspecte ou contenu problématique à ignacio@juanignacioramos.com.",
    ],
  },
  {
    title: "Mise à jour de cette politique",
    body: [
      "Cette politique peut être mise à jour lorsque le site, ses fonctionnalités ou ses prestataires évoluent. La version publiée sur cette page est la version applicable ; la date de dernière mise à jour est indiquée en bas de page.",
    ],
  },
];
