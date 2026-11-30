UPDATE abonnement_prestataire
SET date_fin = date_debut + INTERVAL '1 month'
WHERE statut IN ('actif', 'resilie')
  AND date_debut IS NOT NULL
  AND date_fin IS NULL;
