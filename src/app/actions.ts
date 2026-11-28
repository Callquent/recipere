"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

function entier(valeur: FormDataEntryValue | null, defaut = 0): number {
  const n = parseInt(String(valeur ?? ""), 10);
  return Number.isFinite(n) && n >= 0 ? n : defaut;
}

function lireQuantite(texte: string | undefined): number | null {
  const t = (texte ?? "").trim().replace(",", ".");
  if (!t) return null;
  if (t.includes("/")) {
    const [a, b] = t.split("/").map(Number);
    return b && Number.isFinite(a / b) && a >= 0 ? a / b : null;
  }
  const n = Number(t);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

function lireFormulaire(fd: FormData) {
  const noms = fd.getAll("ingredientNom").map(String);
  const quantites = fd.getAll("ingredientQuantite").map(String);
  const unites = fd.getAll("ingredientUnite").map(String);

  const ingredients = noms
    .map((nom, i) => ({
      nom: nom.trim(),
      quantite: lireQuantite(quantites[i]),
      unite: (unites[i] ?? "").trim(),
      ordre: i,
    }))
    .filter((ing) => ing.nom);

  return {
    champs: {
      titre: String(fd.get("titre") ?? "").trim(),
      description: String(fd.get("description") ?? "").trim(),
      categorie: String(fd.get("categorie") ?? "Plat"),
      difficulte: String(fd.get("difficulte") ?? "Facile"),
      portions: Math.max(1, entier(fd.get("portions"), 4)),
      tempsPreparation: entier(fd.get("tempsPreparation")),
      tempsCuisson: entier(fd.get("tempsCuisson")),
      imageUrl: String(fd.get("imageUrl") ?? "").trim(),
      etapes: String(fd.get("etapes") ?? "").trim(),
      notes: String(fd.get("notes") ?? "").trim(),
      favori: fd.get("favori") === "on",
    },
    ingredients,
  };
}

export async function creerRecette(fd: FormData) {
  const { champs, ingredients } = lireFormulaire(fd);
  if (!champs.titre) return;

  const recette = await prisma.recette.create({
    data: { ...champs, ingredients: { create: ingredients } },
  });

  revalidatePath("/");
  redirect(`/recettes/${recette.id}`);
}

export async function modifierRecette(id: number, fd: FormData) {
  const { champs, ingredients } = lireFormulaire(fd);
  if (!champs.titre) return;

  await prisma.recette.update({
    where: { id },
    data: {
      ...champs,
      ingredients: { deleteMany: {}, create: ingredients },
    },
  });

  revalidatePath("/");
  revalidatePath(`/recettes/${id}`);
  redirect(`/recettes/${id}`);
}

export async function supprimerRecette(id: number) {
  await prisma.recette.delete({ where: { id } });
  revalidatePath("/");
  redirect("/");
}

export async function basculerFavori(id: number) {
  const recette = await prisma.recette.findUnique({
    where: { id },
    select: { favori: true },
  });
  if (!recette) return;

  await prisma.recette.update({
    where: { id },
    data: { favori: !recette.favori },
  });

  revalidatePath("/");
  revalidatePath(`/recettes/${id}`);
}
