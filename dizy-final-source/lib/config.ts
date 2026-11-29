// Paramètres économiques de la plateforme (modifiables ici sans toucher au reste du code).

// Commission prélevée par Dizy sur chaque vente, en pourcentage (0 = aucune commission,
// la plateforme se rémunère via l'abonnement vendeur).
export const PLATFORM_COMMISSION_RATE = 0;

// Montant minimum (en DZD) qu'un vendeur peut demander à retirer.
export const MIN_WITHDRAWAL = 2000;

// Part nette revenant au vendeur après commission.
export function sellerShare(gross: number): number {
  const commission = Math.round(gross * (PLATFORM_COMMISSION_RATE / 100));
  return gross - commission;
}
