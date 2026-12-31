import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { chercher, lireFrigo } from "@/lib/frigo";
import { formaterDuree, lireEtapes } from "@/lib/constants";
import { basculerFavori, supprimerRecette } from "@/lib/actions/recettes";
import Portions from "@/components/recettes/Portions";
import Etapes from "@/components/recettes/Etapes";
import Niveau from "@/components/recettes/Niveau";
import BoutonImprimer from "@/components/ui/BoutonImprimer";
import BoutonSupprimer from "@/components/ui/BoutonSupprimer";

export const dynamic = "force-dynamic";

export default async function DetailRecette({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: idTexte } = await params;
  const id = Number(idTexte);
  if (!Number.isInteger(id)) notFound();

  const recette = await prisma.recette.findUnique({
    where: { id },
    include: { ingredients: { orderBy: { ordre: "asc" } } },
  });
  if (!recette) notFound();

  const frigo = await lireFrigo();
  const stock: Record<number, string> = {};
  if (frigo.ok) {
    for (const ing of recette.ingredients) {
      const p = chercher(ing.nom, frigo.produits);
      if (p) stock[ing.id] = `${p.quantite} ${p.unite}`.trim();
    }
  }

  const etapes = lireEtapes(recette.etapes);
  const total = recette.tempsPreparation + recette.tempsCuisson;

  return (
    <article className="recette">
      <Link href="/" className="retour">
        ← Toutes les recettes
      </Link>

      <header className="recette-entete">
        <p className="recette-categorie">{recette.categorie}</p>
        <h1 className="titre-recette">{recette.titre}</h1>
        {recette.description && <p className="chapo">{recette.description}</p>}

        <dl className="stats">
          {recette.tempsPreparation > 0 && (
            <div>
              <dt>Préparation</dt>
              <dd>{formaterDuree(recette.tempsPreparation)}</dd>
            </div>
          )}
          {recette.tempsCuisson > 0 && (
            <div>
              <dt>Cuisson</dt>
              <dd>{formaterDuree(recette.tempsCuisson)}</dd>
            </div>
          )}
          {recette.tempsPreparation > 0 && recette.tempsCuisson > 0 && (
            <div>
              <dt>Total</dt>
              <dd>{formaterDuree(total)}</dd>
            </div>
          )}
          <div>
            <dt>Difficulté</dt>
            <dd>
              <Niveau difficulte={recette.difficulte} />
            </dd>
          </div>
        </dl>

        <div className="actions-recette">
          <form action={basculerFavori.bind(null, recette.id)}>
            <button
              type="submit"
              className={`bouton${recette.favori ? " bouton-favori" : ""}`}
              aria-pressed={recette.favori}
            >
              {recette.favori ? "★ Favorite" : "☆ Ajouter aux favorites"}
            </button>
          </form>
          <Link href={`/recettes/${recette.id}/modifier`} className="bouton">
            Modifier
          </Link>
          <BoutonImprimer />
        </div>
      </header>

      {recette.imageUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={recette.imageUrl} alt={recette.titre} className="photo" />
      )}

      <div className="recette-corps">
        <Portions
          base={recette.portions}
          ingredients={recette.ingredients}
          frigo={frigo.ok ? { source: frigo.source, stock } : undefined}
        />

        <div>
          <section aria-label="Préparation">
            <h2>Préparation</h2>
            <Etapes etapes={etapes} />
          </section>

          {recette.notes && (
            <section aria-label="Notes" className="notes">
              <h2>Notes</h2>
              <p>{recette.notes}</p>
            </section>
          )}
        </div>
      </div>

      <footer className="recette-pied">
        <BoutonSupprimer action={supprimerRecette.bind(null, recette.id)} titre={recette.titre} />
      </footer>
    </article>
  );
}
