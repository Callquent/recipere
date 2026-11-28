export const CATEGORIES = [
  "Entrée",
  "Plat",
  "Dessert",
  "Petit-déjeuner",
  "Goûter",
  "Boisson",
  "Sauce",
];

/** Teinte (0-360) utilisée pour les vignettes sans photo, une par catégorie. */
export const TEINTES: Record<string, number> = {
  Entrée: 145,
  Plat: 28,
  Dessert: 335,
  "Petit-déjeuner": 45,
  Goûter: 18,
  Boisson: 200,
  Sauce: 5,
};

export const DIFFICULTES = ["Facile", "Moyen", "Difficile"];

export const TRIS = [
  { cle: "recent", libelle: "Récentes" },
  { cle: "az", libelle: "A–Z" },
  { cle: "rapide", libelle: "Plus rapides" },
] as const;

export const UNITES = [
  "g",
  "kg",
  "ml",
  "cl",
  "l",
  "c. à café",
  "c. à soupe",
  "tasse",
  "pot",
  "pincée",
];

export function formaterDuree(minutes: number): string {
  if (minutes <= 0) return "";
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h} h` : `${h} h ${String(m).padStart(2, "0")}`;
}

export function lireEtapes(etapes: string): string[] {
  return etapes
    .split("\n")
    .map((e) => e.trim())
    .filter(Boolean);
}
