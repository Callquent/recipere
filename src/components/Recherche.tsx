"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export default function Recherche() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [valeur, setValeur] = useState(params.get("q") ?? "");
  const [enCours, startTransition] = useTransition();
  const champ = useRef<HTMLInputElement>(null);
  const minuteur = useRef<ReturnType<typeof setTimeout> | null>(null);

  const appliquer = (texte: string) => {
    const sp = new URLSearchParams(params.toString());
    if (texte.trim()) sp.set("q", texte.trim());
    else sp.delete("q");
    const s = sp.toString();
    startTransition(() => router.replace(s ? `${pathname}?${s}` : pathname));
  };

  const changer = (texte: string) => {
    setValeur(texte);
    if (minuteur.current) clearTimeout(minuteur.current);
    minuteur.current = setTimeout(() => appliquer(texte), 300);
  };

  // Raccourci « / » pour aller dans la recherche
  useEffect(() => {
    const surTouche = (e: KeyboardEvent) => {
      const cible = e.target as HTMLElement;
      const saisie = ["INPUT", "TEXTAREA", "SELECT"].includes(cible.tagName);
      if (e.key === "/" && !saisie) {
        e.preventDefault();
        champ.current?.focus();
      }
    };
    window.addEventListener("keydown", surTouche);
    return () => window.removeEventListener("keydown", surTouche);
  }, []);

  return (
    <div className="recherche" role="search" aria-busy={enCours}>
      <input
        ref={champ}
        type="search"
        value={valeur}
        onChange={(e) => changer(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            if (minuteur.current) clearTimeout(minuteur.current);
            appliquer(valeur);
          }
        }}
        placeholder="Chercher une recette ou un ingrédient"
        aria-label="Rechercher une recette"
        enterKeyHint="search"
      />
      {valeur && (
        <button
          type="button"
          className="recherche-effacer"
          aria-label="Effacer la recherche"
          onClick={() => {
            setValeur("");
            appliquer("");
            champ.current?.focus();
          }}
        >
          ×
        </button>
      )}
    </div>
  );
}
