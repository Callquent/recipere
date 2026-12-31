"use client";

import { useState } from "react";

type Ligne = {
  id: number;
  nom: string;
  quantite: number | null;
  unite: string;
};

const nombre = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 });

export default function Portions({
  base,
  ingredients,
  frigo,
}: {
  base: number;
  ingredients: Ligne[];
  /** Présent seulement si le frigo est lié : texte du stock par ingrédient (absent = pas au frigo). */
  frigo?: { source: string; stock: Record<number, string> };
}) {
  const reference = Math.max(1, base);
  const [portions, setPortions] = useState(reference);
  const [pris, setPris] = useState<Set<number>>(new Set());
  const [copie, setCopie] = useState(false);
  const facteur = portions / reference;

  const texteLigne = (ing: Ligne) => {
    const quantite =
      ing.quantite !== null
        ? `${nombre.format(ing.quantite * facteur)}${ing.unite ? ` ${ing.unite}` : ""} `
        : "";
    return `${quantite}${ing.nom}`;
  };

  const basculer = (id: number) =>
    setPris((prev) => {
      const suivant = new Set(prev);
      if (suivant.has(id)) suivant.delete(id);
      else suivant.add(id);
      return suivant;
    });

  const copier = async () => {
    try {
      await navigator.clipboard.writeText(
        ingredients.map((ing) => `- ${texteLigne(ing)}`).join("\n")
      );
      setCopie(true);
      setTimeout(() => setCopie(false), 2000);
    } catch {
      /* presse-papiers indisponible : rien à faire */
    }
  };

  return (
    <section className="ingredients" aria-label="Ingrédients">
      <h2>Ingrédients</h2>

      <div className="portions">
        <button
          type="button"
          onClick={() => setPortions((p) => Math.max(1, p - 1))}
          aria-label="Retirer une portion"
          disabled={portions <= 1}
        >
          −
        </button>
        <span aria-live="polite">
          {portions} {portions > 1 ? "portions" : "portion"}
        </span>
        <button
          type="button"
          onClick={() => setPortions((p) => p + 1)}
          aria-label="Ajouter une portion"
        >
          +
        </button>
      </div>

      {frigo && ingredients.length > 0 && (
        <p className="frigo-resume">
          {ingredients.filter((i) => frigo.stock[i.id]).length} / {ingredients.length} ingrédients dans le frigo
          <span className="frigo-source"> ({frigo.source})</span>
        </p>
      )}

      {ingredients.length === 0 ? (
        <p className="vide-doux">Aucun ingrédient renseigné.</p>
      ) : (
        <ul>
          {ingredients.map((ing) => (
            <li key={ing.id} className={pris.has(ing.id) ? "pris" : ""}>
              <label>
                <input
                  type="checkbox"
                  checked={pris.has(ing.id)}
                  onChange={() => basculer(ing.id)}
                />
                <span>
                  {ing.quantite !== null && (
                    <strong>
                      {nombre.format(ing.quantite * facteur)}
                      {ing.unite ? ` ${ing.unite}` : ""}
                    </strong>
                  )}{" "}
                  {ing.nom}
                </span>
                {frigo &&
                  (frigo.stock[ing.id] ? (
                    <span className="frigo-oui" title={`Au frigo : ${frigo.stock[ing.id]}`}>
                      ✓ au frigo
                    </span>
                  ) : (
                    <span className="frigo-non">à acheter</span>
                  ))}
              </label>
            </li>
          ))}
        </ul>
      )}

      <div className="ingredients-pied">
        {portions !== reference && (
          <button type="button" className="lien-bouton" onClick={() => setPortions(reference)}>
            Revenir à {reference} {reference > 1 ? "portions" : "portion"}
          </button>
        )}
        {ingredients.length > 0 && (
          <button type="button" className="lien-bouton" onClick={copier}>
            {copie ? "Liste copiée" : "Copier la liste"}
          </button>
        )}
      </div>
    </section>
  );
}
