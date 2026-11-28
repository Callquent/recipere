export default function Chargement() {
  return (
    <div aria-busy="true" aria-label="Chargement">
      <div className="squelette squelette-titre" />
      <div className="squelette squelette-champ" />
      <ul className="liste">
        {[0, 1, 2, 3].map((i) => (
          <li key={i} className="squelette-ligne">
            <div className="squelette squelette-vignette" />
            <div className="squelette-textes">
              <div className="squelette squelette-ligne-titre" />
              <div className="squelette squelette-ligne-meta" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
