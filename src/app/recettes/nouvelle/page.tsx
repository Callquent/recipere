import RecetteForm from "@/components/RecetteForm";
import { creerRecette } from "@/app/actions";

export default function NouvelleRecette() {
  return (
    <>
      <h1 className="titre-page">Nouvelle recette</h1>
      <RecetteForm action={creerRecette} libelle="Enregistrer la recette" retour="/" />
    </>
  );
}
