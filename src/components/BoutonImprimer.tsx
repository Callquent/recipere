"use client";

export default function BoutonImprimer() {
  return (
    <button type="button" className="bouton" onClick={() => window.print()}>
      Imprimer
    </button>
  );
}
