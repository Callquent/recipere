<p align="center"><img src="public/logo.svg" width="96" alt="Logo Recipere"></p>

# Recipere

**Votre carnet de recettes de cuisine.**

## Fonctionnalités

- Recherche, catégories, tri et favoris.
- Portions ajustables et ingrédients à cocher.
- Ajout et modification de recettes.

## Aperçu

*Captures réalisées avec des données de démonstration.*

### Toutes les recettes

![Toutes les recettes](docs/captures/accueil.png)

### Une recette

![Une recette](docs/captures/recette.png)

### Nouvelle recette

![Nouvelle recette](docs/captures/ajout.png)

### Sur téléphone

<p align="center"><img src="docs/captures/mobile.png" width="300" alt="Recipere sur téléphone"></p>

## Démarrage

```bash
npm install
npm run db:push
npm run dev
```

| Commande | Action |
| --- | --- |
| `npm run dev` | `next dev` |
| `npm run build` | `prisma generate && next build` |
| `npm run start` | `next start` |
| `npm run postinstall` | `prisma generate` |
| `npm run db:push` | `prisma db push` |
| `npm run db:seed` | `node prisma/seed.mjs` |
