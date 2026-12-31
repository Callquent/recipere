import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { modifierRecette } from "@/lib/actions/recettes";
import RecetteForm from "@/components/recettes/RecetteForm";

export const dynamic = "force-dynamic";

export default async function ModifierRecette({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: idTexte } = await params;
  const id = Number(idTexte);
  if (!Number.isInteger(id)) notFound();

  const recette = await prisma.recette.findUnique({
    where: { id },
    include: { ingredients: { orderBy: { ordre: "asc" } } },
  });
  if (!recette) notFound();

  return (
    <>
      <h1 className="titre-page">Modifier la recette</h1>
      <RecetteForm
        action={modifierRecette.bind(null, recette.id)}
        recette={recette}
        libelle="Enregistrer les modifications"
        retour={`/recettes/${recette.id}`}
      />
    </>
  );
}
