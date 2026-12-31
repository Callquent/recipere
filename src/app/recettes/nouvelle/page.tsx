import RecetteForm from "@/components/recettes/RecetteForm";
import { creerRecette } from "@/lib/actions/recettes";

export default function NouvelleRecette() {
  return (
    <>
      <h1 className="titre-page">Nouvelle recette</h1>
      <RecetteForm action={creerRecette} libelle="Enregistrer la recette" retour="/" />
    </>
  );
}
