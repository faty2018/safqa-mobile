export interface AO {
  id: string;
  reference: string;
  intitule: string;
  objet: string | null;
  acheteurPublic: string;
  montantEstime: number | null;
  dateLimiteRemisePlis: string | null;
  lienSource: string | null;
  createdAt: string;
  statutAnalyse?: "non_analyse" | "terminee" | "echec" | "non_analysable";
}

export type TenderStatus = "nouveau" | "en_cours" | "cloture";

export function deriveStatus(ao: AO): TenderStatus {
  if (!ao.dateLimiteRemisePlis) return "nouveau";
  const now = new Date();
  const limite = new Date(ao.dateLimiteRemisePlis);
  if (limite < now) return "cloture";
  const joursRestants = (limite.getTime() - now.getTime()) / 86_400_000;
  return joursRestants <= 7 ? "en_cours" : "nouveau";
}

export interface NotificationAlerte {
  id: string;
  utilisateurId: string;
  aoId: string;
  type: "nouvelle_correspondance" | "changement_statut";
  alerteCritereId: string | null;
  titre: string;
  message: string | null;
  dateLimiteOffre: string | null;
  lu: boolean;
  emailEnvoye: boolean;
  createdAt: string;
}