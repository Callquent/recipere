"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export default function Etapes({ etapes }: { etapes: string[] }) {
  const [faites, setFaites] = useState<Set<number>>(new Set());
  const [supporte, setSupporte] = useState(false);
  const [ecranAllume, setEcranAllume] = useState(false);
  const verrou = useRef<WakeLockSentinel | null>(null);
  const voulu = useRef(false);

  useEffect(() => {
    setSupporte("wakeLock" in navigator);
  }, []);

  const demander = useCallback(async () => {
    try {
      verrou.current = await navigator.wakeLock.request("screen");
      setEcranAllume(true);
      verrou.current.addEventListener("release", () => setEcranAllume(false));
    } catch {
      voulu.current = false;
      setEcranAllume(false);
    }
  }, []);

  // Le verrou saute quand l'onglet passe en arrière-plan : on le reprend au retour.
  useEffect(() => {
    const retour = () => {
      if (document.visibilityState === "visible" && voulu.current) demander();
    };
    document.addEventListener("visibilitychange", retour);
    return () => {
      document.removeEventListener("visibilitychange", retour);
      voulu.current = false;
      verrou.current?.release().catch(() => {});
    };
  }, [demander]);

  const basculerEcran = async () => {
    if (voulu.current) {
      voulu.current = false;
      await verrou.current?.release();
      verrou.current = null;
      setEcranAllume(false);
    } else {
      voulu.current = true;
      await demander();
    }
  };

  const basculer = (i: number) =>
    setFaites((prev) => {
      const suivant = new Set(prev);
      if (suivant.has(i)) suivant.delete(i);
      else suivant.add(i);
      return suivant;
    });

  if (etapes.length === 0) {
    return <p className="vide-doux">Aucune étape renseignée.</p>;
  }

  return (
    <div>
      <div className="etapes-outils">
        <span className="etapes-progression" aria-live="polite">
          {faites.size} / {etapes.length} {etapes.length > 1 ? "étapes faites" : "étape faite"}
        </span>
        <span className="etapes-boutons">
          {faites.size > 0 && (
            <button type="button" className="lien-bouton" onClick={() => setFaites(new Set())}>
              Tout décocher
            </button>
          )}
          {supporte && (
            <button
              type="button"
              className="lien-bouton"
              aria-pressed={ecranAllume}
              onClick={basculerEcran}
            >
              {ecranAllume ? "Écran gardé allumé" : "Garder l'écran allumé"}
            </button>
          )}
        </span>
      </div>

      <ol className="etapes">
        {etapes.map((texte, i) => (
          <li key={i} className={faites.has(i) ? "faite" : ""}>
            <label>
              <input
                type="checkbox"
                checked={faites.has(i)}
                onChange={() => basculer(i)}
                aria-label={`Étape ${i + 1} faite`}
              />
              <span className="etape-texte">{texte}</span>
            </label>
          </li>
        ))}
      </ol>
    </div>
  );
}
