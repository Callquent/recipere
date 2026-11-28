import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Recettes",
  description: "Mon carnet de recettes de cuisine",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#1a2420" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <header className="entete">
          <div className="conteneur entete-contenu">
            <Link href="/" className="logo">
              <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" fill="currentColor">
                <path d="M7 14a4 4 0 0 1-.5-7.9A4.5 4.5 0 0 1 12 3a4.5 4.5 0 0 1 5.5 3.1A4 4 0 0 1 17 14z" />
                <rect x="7" y="16.5" width="10" height="4" rx="1" />
              </svg>
              Recettes
            </Link>
            <Link href="/recettes/nouvelle" className="bouton bouton-principal entete-ajout">
              Nouvelle recette
            </Link>
          </div>
        </header>
        <main className="conteneur">{children}</main>
        <Link href="/recettes/nouvelle" className="fab" aria-label="Nouvelle recette">
          <span aria-hidden="true">+</span> Ajouter
        </Link>
      </body>
    </html>
  );
}
