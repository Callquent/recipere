import Link from "next/link";

export default function NotFound() {
  return (
    <section className="vide">
      <h1>Recette introuvable</h1>
      <p>Elle a peut-être été supprimée, ou l&apos;adresse est incorrecte.</p>
      <Link href="/" className="bouton bouton-principal">
        Retour aux recettes
      </Link>
    </section>
  );
}
