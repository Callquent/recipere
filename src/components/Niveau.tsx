import { DIFFICULTES } from "@/lib/constants";

export default function Niveau({ difficulte }: { difficulte: string }) {
  const niveau = Math.max(0, DIFFICULTES.indexOf(difficulte)) + 1;
  return (
    <span className="niveau" title={`Difficulté : ${difficulte}`}>
      <span className="niveau-points" aria-hidden="true">
        {DIFFICULTES.map((d, i) => (
          <i key={d} className={i < niveau ? "plein" : ""} />
        ))}
      </span>
      {difficulte}
    </span>
  );
}
