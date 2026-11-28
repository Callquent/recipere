"use client";

import { useRef } from "react";

export default function BoutonSupprimer({
  action,
  titre,
}: {
  action: () => void | Promise<void>;
  titre: string;
}) {
  const dialogue = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button
        type="button"
        className="bouton bouton-danger"
        onClick={() => dialogue.current?.showModal()}
      >
        Supprimer cette recette
      </button>

      <dialog
        ref={dialogue}
        className="dialogue"
        onClick={(e) => {
          if (e.target === dialogue.current) dialogue.current?.close();
        }}
      >
        <form action={action}>
          <h2>Supprimer cette recette ?</h2>
          <p>
            « {titre} » sera supprimée définitivement, avec ses ingrédients. Cette action est
            irréversible.
          </p>
          <div className="actions-dialogue">
            <button
              type="button"
              className="bouton"
              onClick={() => dialogue.current?.close()}
              autoFocus
            >
              Garder la recette
            </button>
            <button type="submit" className="bouton bouton-danger-plein">
              Supprimer
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
