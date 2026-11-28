"use client";

import { useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import { CATEGORIES, DIFFICULTES, UNITES } from "@/lib/constants";

type RecetteInitiale = {
  titre: string;
  description: string;
  categorie: string;
  difficulte: string;
  portions: number;
  tempsPreparation: number;
  tempsCuisson: number;
  imageUrl: string;
  etapes: string;
  notes: string;
  favori: boolean;
  ingredients: { nom: string; quantite: number | null; unite: string }[];
};

type Ligne = { cle: number; nom: string; quantite: string; unite: string };

function Enregistrer({ libelle }: { libelle: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="bouton bouton-principal" disabled={pending}>
      {pending ? "Enregistrement…" : libelle}
    </button>
  );
}

export default function RecetteForm({
  action,
  recette,
  libelle,
  retour,
}: {
  action: (fd: FormData) => void | Promise<void>;
  recette?: RecetteInitiale;
  libelle: string;
  retour: string;
}) {
  const compteur = useRef(0);
  const conteneur = useRef<HTMLDivElement>(null);
  const aFocaliser = useRef<number | null>(null);

  const nouvelleLigne = (nom = "", quantite = "", unite = ""): Ligne => ({
    cle: compteur.current++,
    nom,
    quantite,
    unite,
  });

  const [lignes, setLignes] = useState<Ligne[]>(() => {
    if (recette && recette.ingredients.length > 0) {
      return recette.ingredients.map((i) =>
        nouvelleLigne(
          i.nom,
          i.quantite === null ? "" : String(i.quantite).replace(".", ","),
          i.unite
        )
      );
    }
    return [nouvelleLigne(), nouvelleLigne(), nouvelleLigne()];
  });

  const [imageUrl, setImageUrl] = useState(recette?.imageUrl ?? "");
  const [imageOk, setImageOk] = useState(true);

  // Après l'ajout d'une ligne, le focus va sur sa quantité.
  useEffect(() => {
    if (aFocaliser.current === null) return;
    conteneur.current
      ?.querySelector<HTMLInputElement>(`[data-cle="${aFocaliser.current}"] input`)
      ?.focus();
    aFocaliser.current = null;
  }, [lignes]);

  const modifier = (cle: number, champ: keyof Omit<Ligne, "cle">, valeur: string) =>
    setLignes((ls) => ls.map((l) => (l.cle === cle ? { ...l, [champ]: valeur } : l)));

  const ajouterApres = (cle: number | null) => {
    const ligne = nouvelleLigne();
    aFocaliser.current = ligne.cle;
    setLignes((ls) => {
      if (cle === null) return [...ls, ligne];
      const i = ls.findIndex((l) => l.cle === cle);
      return [...ls.slice(0, i + 1), ligne, ...ls.slice(i + 1)];
    });
  };

  return (
    <form action={action} className="formulaire">
      <section className="bloc">
        <h2>L&apos;essentiel</h2>

        <div className="champ">
          <label htmlFor="titre">Titre</label>
          <input
            id="titre"
            name="titre"
            required
            autoFocus={!recette}
            defaultValue={recette?.titre}
            placeholder="Ex. Tarte aux poireaux"
          />
        </div>

        <div className="champ">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            name="description"
            rows={2}
            defaultValue={recette?.description}
            placeholder="Une phrase pour donner envie"
          />
        </div>

        <div className="grille-champs">
          <div className="champ">
            <label htmlFor="categorie">Catégorie</label>
            <select id="categorie" name="categorie" defaultValue={recette?.categorie ?? "Plat"}>
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="champ">
            <label htmlFor="difficulte">Difficulté</label>
            <select
              id="difficulte"
              name="difficulte"
              defaultValue={recette?.difficulte ?? "Facile"}
            >
              {DIFFICULTES.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </div>
          <div className="champ">
            <label htmlFor="portions">Portions</label>
            <input
              id="portions"
              name="portions"
              type="number"
              inputMode="numeric"
              min={1}
              defaultValue={recette?.portions ?? 4}
            />
          </div>
          <div className="champ">
            <label htmlFor="tempsPreparation">Préparation (min)</label>
            <input
              id="tempsPreparation"
              name="tempsPreparation"
              type="number"
              inputMode="numeric"
              min={0}
              defaultValue={recette?.tempsPreparation ?? 0}
            />
          </div>
          <div className="champ">
            <label htmlFor="tempsCuisson">Cuisson (min)</label>
            <input
              id="tempsCuisson"
              name="tempsCuisson"
              type="number"
              inputMode="numeric"
              min={0}
              defaultValue={recette?.tempsCuisson ?? 0}
            />
          </div>
        </div>

        <div className="champ">
          <label htmlFor="imageUrl">Adresse de la photo</label>
          <input
            id="imageUrl"
            name="imageUrl"
            type="url"
            value={imageUrl}
            onChange={(e) => {
              setImageUrl(e.target.value);
              setImageOk(true);
            }}
            placeholder="https://…"
          />
          {imageUrl && imageOk && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={imageUrl}
              alt="Aperçu de la photo"
              className="apercu"
              onError={() => setImageOk(false)}
            />
          )}
          {imageUrl && !imageOk && (
            <p className="aide aide-erreur">
              Cette image ne s&apos;affiche pas. Vérifiez l&apos;adresse.
            </p>
          )}
        </div>
      </section>

      <section className="bloc">
        <fieldset className="champ">
          <legend>Ingrédients</legend>
          <p className="aide">Entrée dans le nom d&apos;un ingrédient ajoute une ligne.</p>
          <datalist id="unites">
            {UNITES.map((u) => (
              <option key={u} value={u} />
            ))}
          </datalist>
          <div className="lignes-ingredients" ref={conteneur}>
            {lignes.map((l) => (
              <div className="ligne-ingredient" key={l.cle} data-cle={l.cle}>
                <input
                  name="ingredientQuantite"
                  value={l.quantite}
                  onChange={(e) => modifier(l.cle, "quantite", e.target.value)}
                  inputMode="decimal"
                  placeholder="Qté"
                  aria-label="Quantité"
                />
                <input
                  name="ingredientUnite"
                  value={l.unite}
                  onChange={(e) => modifier(l.cle, "unite", e.target.value)}
                  list="unites"
                  placeholder="Unité"
                  aria-label="Unité"
                />
                <input
                  name="ingredientNom"
                  value={l.nom}
                  onChange={(e) => modifier(l.cle, "nom", e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      ajouterApres(l.cle);
                    }
                  }}
                  placeholder="Ingrédient"
                  aria-label="Nom de l'ingrédient"
                />
                <button
                  type="button"
                  className="bouton-icone"
                  onClick={() => setLignes((ls) => ls.filter((x) => x.cle !== l.cle))}
                  aria-label="Retirer cet ingrédient"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
          <button type="button" className="lien-bouton" onClick={() => ajouterApres(null)}>
            Ajouter un ingrédient
          </button>
        </fieldset>
      </section>

      <section className="bloc">
        <h2>Préparation</h2>

        <div className="champ">
          <label htmlFor="etapes">Étapes</label>
          <textarea
            id="etapes"
            name="etapes"
            rows={8}
            defaultValue={recette?.etapes}
            placeholder="Une étape par ligne"
          />
          <p className="aide">Une étape par ligne. La numérotation est automatique.</p>
        </div>

        <div className="champ">
          <label htmlFor="notes">Notes</label>
          <textarea
            id="notes"
            name="notes"
            rows={3}
            defaultValue={recette?.notes}
            placeholder="Astuces, variantes, conservation…"
          />
        </div>

        <label className="case">
          <input type="checkbox" name="favori" defaultChecked={recette?.favori} />
          Recette favorite
        </label>
      </section>

      <div className="barre-actions">
        <Enregistrer libelle={libelle} />
        <Link href={retour} className="bouton">
          Annuler
        </Link>
      </div>
    </form>
  );
}
