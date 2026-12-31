import { Suspense } from "react";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { chercher, lireFrigo } from "@/lib/frigo";
import { CATEGORIES, TEINTES, TRIS, formaterDuree } from "@/lib/constants";
import Recherche from "@/components/recettes/Recherche";
import Niveau from "@/components/recettes/Niveau";

export const dynamic = "force-dynamic";

type Props = {
  searchParams: Promise<{ q?: string; categorie?: string; favoris?: string; tri?: string; frigo?: string }>;
};

export default async function Accueil({ searchParams }: Props) {
  const { q = "", categorie = "", favoris = "", tri = "recent", frigo: filtreFrigo = "" } = await searchParams;
  const recherche = q.trim();

  const trouvees = await prisma.recette.findMany({
    where: {
      AND: [
        recherche
          ? {
              OR: [
                { titre: { contains: recherche } },
                { description: { contains: recherche } },
                { ingredients: { some: { nom: { contains: recherche } } } },
              ],
            }
          : {},
        categorie ? { categorie } : {},
        favoris === "1" ? { favori: true } : {},
      ],
    },
    include: { ingredients: { select: { nom: true } } },
    orderBy: { createdAt: "desc" },
  });

  // Frigo (application liée dans Triviae) : combien d'ingrédients de chaque recette sont déjà au frigo
  const frigo = await lireFrigo();
  const dispo = new Map<number, { presents: number; total: number }>();
  if (frigo.ok) {
    for (const r of trouvees) {
      const presents = r.ingredients.filter((i: { nom: string }) => chercher(i.nom, frigo.produits)).length;
      dispo.set(r.id, { presents, total: r.ingredients.length });
    }
  }
  const faisable = (id: number) => {
    const d = dispo.get(id);
    return !!d && d.total > 0 && d.presents === d.total;
  };

  let recettes = [...trouvees];
  if (frigo.ok && filtreFrigo === "1") recettes = recettes.filter((r) => faisable(r.id));
  if (tri === "az") {
    recettes.sort((a, b) => a.titre.localeCompare(b.titre, "fr", { sensitivity: "base" }));
  } else if (tri === "frigo" && frigo.ok) {
    const part = (id: number) => {
      const d = dispo.get(id);
      return d && d.total ? d.presents / d.total : 0;
    };
    recettes.sort((a, b) => part(b.id) - part(a.id));
  } else if (tri === "rapide") {
    recettes.sort(
      (a, b) =>
        a.tempsPreparation + a.tempsCuisson - (b.tempsPreparation + b.tempsCuisson)
    );
  }

  const lien = (changements: { categorie?: string; favoris?: string; tri?: string; frigo?: string }) => {
    const valeurs = { categorie, favoris, tri, frigo: filtreFrigo, ...changements };
    const sp = new URLSearchParams();
    if (recherche) sp.set("q", recherche);
    if (valeurs.categorie) sp.set("categorie", valeurs.categorie);
    if (valeurs.favoris) sp.set("favoris", valeurs.favoris);
    if (valeurs.frigo) sp.set("frigo", valeurs.frigo);
    if (valeurs.tri && valeurs.tri !== "recent") sp.set("tri", valeurs.tri);
    const s = sp.toString();
    return s ? `/?${s}` : "/";
  };

  const filtresActifs = Boolean(recherche || categorie || favoris || filtreFrigo);

  return (
    <>
      <div className="page-entete">
        <h1>Recettes</h1>
        <p className="compteur">
          {recettes.length} {recettes.length > 1 ? "recettes" : "recette"}
          {filtresActifs && (
            <>
              {" "}
              <Link href="/" className="lien-discret">
                Tout afficher
              </Link>
            </>
          )}
        </p>
      </div>

      <Suspense fallback={<div className="recherche" />}>
        <Recherche />
      </Suspense>

      <nav className="filtres" aria-label="Catégories">
        <Link
          href={lien({ categorie: "" })}
          className={`filtre${!categorie ? " actif" : ""}`}
          aria-current={!categorie ? "true" : undefined}
        >
          Toutes
        </Link>
        {CATEGORIES.map((c) => (
          <Link
            key={c}
            href={lien({ categorie: c })}
            className={`filtre${categorie === c ? " actif" : ""}`}
            aria-current={categorie === c ? "true" : undefined}
          >
            {c}
          </Link>
        ))}
        <Link
          href={lien({ favoris: favoris === "1" ? "" : "1" })}
          className={`filtre filtre-favori${favoris === "1" ? " actif" : ""}`}
          aria-pressed={favoris === "1"}
        >
          ★ Favorites
        </Link>
        {frigo.ok && (
          <Link
            href={lien({ frigo: filtreFrigo === "1" ? "" : "1" })}
            className={`filtre filtre-frigo${filtreFrigo === "1" ? " actif" : ""}`}
            aria-pressed={filtreFrigo === "1"}
            title={`Recettes dont tous les ingrédients sont dans le frigo (${frigo.source})`}
          >
            ❄ Faisables avec mon frigo
          </Link>
        )}
      </nav>

      {recettes.length > 1 && (
        <nav className="tri" aria-label="Tri">
          <span>Trier par</span>
          {[...TRIS, ...(frigo.ok ? [{ cle: "frigo", libelle: "Mon frigo" }] : [])].map((t) => (
            <Link
              key={t.cle}
              href={lien({ tri: t.cle })}
              className={tri === t.cle || (t.cle === "recent" && !["az", "rapide", "frigo"].includes(tri)) ? "actif" : ""}
            >
              {t.libelle}
            </Link>
          ))}
        </nav>
      )}

      {recettes.length === 0 ? (
        <section className="vide">
          {filtresActifs ? (
            <>
              <h2>Aucune recette trouvée</h2>
              <p>Essayez un autre mot ou retirez un filtre.</p>
              <Link href="/" className="bouton">
                Voir toutes les recettes
              </Link>
            </>
          ) : (
            <>
              <h2>Votre carnet est vide</h2>
              <p>Ajoutez votre première recette pour la retrouver ici.</p>
              <Link href="/recettes/nouvelle" className="bouton bouton-principal">
                Ajouter une recette
              </Link>
            </>
          )}
        </section>
      ) : (
        <ul className="liste">
          {recettes.map((r) => {
            const total = r.tempsPreparation + r.tempsCuisson;
            const teinte = TEINTES[r.categorie] ?? 150;
            return (
              <li key={r.id}>
                <Link href={`/recettes/${r.id}`} className="ligne-recette">
                  {r.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={r.imageUrl} alt="" className="vignette" loading="lazy" />
                  ) : (
                    <span
                      className="vignette vignette-vide"
                      style={{ "--h": teinte } as React.CSSProperties}
                      aria-hidden="true"
                    >
                      {r.titre.charAt(0).toUpperCase()}
                    </span>
                  )}
                  <span className="ligne-texte">
                    <span className="ligne-titre">{r.titre}</span>
                    {r.description && <span className="ligne-desc">{r.description}</span>}
                    <span className="meta">
                      <span className="pastille" style={{ "--h": teinte } as React.CSSProperties}>
                        {r.categorie}
                      </span>
                      {total > 0 && <span>{formaterDuree(total)}</span>}
                      <span>
                        {r.portions} {r.portions > 1 ? "portions" : "portion"}
                      </span>
                      <Niveau difficulte={r.difficulte} />
                      {dispo.get(r.id) && dispo.get(r.id)!.total > 0 && (
                        <span className={faisable(r.id) ? "frigo-oui" : "frigo-part"}>
                          {faisable(r.id) ? "✓ tout au frigo" : `${dispo.get(r.id)!.presents}/${dispo.get(r.id)!.total} au frigo`}
                        </span>
                      )}
                    </span>
                  </span>
                  {r.favori && (
                    <span className="etoile" role="img" aria-label="Favorite">
                      ★
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
