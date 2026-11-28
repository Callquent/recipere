import { hubUrl } from "./hub";

// ---------------------------------------------------------------------------------------------
// Contenu du frigo, fourni par une autre application (Frigus) :
//   GET /api/frigo -> { items: [{ name, quantity, unit, expiresAt? }] }
// Le lien se crée dans Triviae > Liens (« Recipere reçoit le contenu du frigo de Frigus »).
// ---------------------------------------------------------------------------------------------

export type Produit = { nom: string; quantite: number; unite: string; cle: string };
export type Frigo = {
  /** Un lien « frigo » existe dans Triviae. */
  lie: boolean;
  /** Nom de l'application qui fournit le frigo. */
  source: string;
  /** Le frigo a pu être lu. */
  ok: boolean;
  produits: Produit[];
};

const AUCUN: Frigo = { lie: false, source: "", ok: false, produits: [] };

/** Minuscules, sans accents, sans article ni pluriel : « Des Tomates » -> « tomate ». */
export function normaliser(texte: string): string {
  const mots = texte
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/œ/g, "oe")
    .replace(/\(.*?\)/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .split(" ")
    .filter((m) => m && !["de", "du", "des", "d", "le", "la", "les", "l", "un", "une", "au", "aux", "en", "et"].includes(m));
  return mots.map((m) => (m.length > 3 ? m.replace(/(s|x)$/, "") : m)).join(" ");
}

/** Un ingrédient est au frigo si son nom et celui d'un produit sont identiques, ou si l'un contient tous les mots de l'autre. */
export function chercher(ingredient: string, produits: Produit[]): Produit | null {
  const cle = normaliser(ingredient);
  if (!cle) return null;
  const mots = cle.split(" ");
  let meilleur: Produit | null = null;
  for (const p of produits) {
    if (!p.cle) continue;
    if (p.cle === cle) return p;
    const pm = p.cle.split(" ");
    const inclus = mots.every((m) => pm.includes(m)) || pm.every((m) => mots.includes(m));
    if (inclus && (!meilleur || p.cle.length < meilleur.cle.length)) meilleur = p;
  }
  return meilleur;
}

/** Lit le lien « frigo » chez Triviae puis le contenu du frigo. Ne lève jamais d'erreur. */
export async function lireFrigo(): Promise<Frigo> {
  const hub = await hubUrl();
  if (!hub) return AUCUN;
  try {
    const id = process.env.TRIVIAE_APP_ID || "recettes";
    const res = await fetch(`${hub}/hub/links/for/${encodeURIComponent(id)}`, { signal: AbortSignal.timeout(1500), cache: "no-store" });
    if (!res.ok) return AUCUN;
    const data = (await res.json()) as { links?: unknown };
    const liens = Array.isArray(data.links) ? (data.links as Record<string, unknown>[]) : [];
    const lien = liens.find((l) => l && l.feed === "frigo" && typeof l.provider === "string");
    if (!lien) return AUCUN;
    const source = String(lien.name ?? lien.provider);
    const base: Frigo = { lie: true, source, ok: false, produits: [] };
    const r = await fetch(`${hub}/apps/${encodeURIComponent(String(lien.provider))}/api/frigo`, {
      signal: AbortSignal.timeout(4000),
      cache: "no-store",
      headers: { accept: "application/json" },
    });
    if (!r.ok || !(r.headers.get("content-type") ?? "").includes("json")) return base;
    const brut = (await r.json()) as { items?: unknown };
    if (!Array.isArray(brut.items)) return base;
    const produits: Produit[] = [];
    for (const it of brut.items.slice(0, 5000)) {
      const i = (it ?? {}) as Record<string, unknown>;
      const nom = typeof i.name === "string" ? i.name.trim().slice(0, 120) : "";
      const quantite = typeof i.quantity === "number" ? i.quantity : 0;
      if (!nom || !(quantite > 0)) continue;
      produits.push({ nom, quantite, unite: typeof i.unit === "string" ? i.unit.slice(0, 20) : "", cle: normaliser(nom) });
    }
    return { ...base, ok: true, produits };
  } catch {
    return AUCUN;
  }
}
