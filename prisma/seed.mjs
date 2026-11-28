import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  if ((await prisma.recette.count()) > 0) {
    console.log("La base contient déjà des recettes, rien à ajouter.");
    return;
  }

  await prisma.recette.create({
    data: {
      titre: "Pâtes à la crème de courgette",
      description: "Un plat rapide, crémeux, prêt en vingt minutes.",
      categorie: "Plat",
      difficulte: "Facile",
      portions: 4,
      tempsPreparation: 10,
      tempsCuisson: 15,
      favori: true,
      etapes:
        "Cuire les pâtes dans une grande casserole d'eau salée.\nFaire revenir la courgette en rondelles dans l'huile d'olive pendant 8 minutes.\nAjouter la crème, le sel et le poivre, laisser mijoter 3 minutes.\nÉgoutter les pâtes, mélanger avec la sauce et servir avec du parmesan.",
      ingredients: {
        create: [
          { nom: "pâtes", quantite: 400, unite: "g", ordre: 0 },
          { nom: "courgettes", quantite: 2, unite: "", ordre: 1 },
          { nom: "crème fraîche", quantite: 20, unite: "cl", ordre: 2 },
          { nom: "huile d'olive", quantite: 2, unite: "c. à soupe", ordre: 3 },
          { nom: "parmesan râpé", quantite: 50, unite: "g", ordre: 4 },
        ],
      },
    },
  });

  await prisma.recette.create({
    data: {
      titre: "Gâteau au yaourt",
      description: "La recette de base, avec le pot de yaourt comme mesure.",
      categorie: "Dessert",
      difficulte: "Facile",
      portions: 8,
      tempsPreparation: 10,
      tempsCuisson: 35,
      etapes:
        "Préchauffer le four à 180 °C et beurrer un moule.\nMélanger le yaourt, le sucre et les œufs.\nAjouter la farine, la levure et l'huile, puis mélanger jusqu'à obtenir une pâte lisse.\nVerser dans le moule et cuire 35 minutes.",
      ingredients: {
        create: [
          { nom: "yaourt nature", quantite: 1, unite: "pot", ordre: 0 },
          { nom: "sucre", quantite: 2, unite: "pot", ordre: 1 },
          { nom: "farine", quantite: 3, unite: "pot", ordre: 2 },
          { nom: "huile", quantite: 1, unite: "pot", ordre: 3 },
          { nom: "œufs", quantite: 3, unite: "", ordre: 4 },
          { nom: "sachet de levure", quantite: 1, unite: "", ordre: 5 },
        ],
      },
    },
  });

  console.log("2 recettes d'exemple ajoutées.");
}

main().finally(() => prisma.$disconnect());
