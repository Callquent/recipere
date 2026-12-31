import type { Metadata, Viewport } from "next";
import Image from "next/image";
import Link from "next/link";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: "Recettes",
  description: "Mon carnet de recettes de cuisine",
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <header className="entete">
          <div className="conteneur entete-contenu">
            <Link href="/" className="logo">
              <Image src={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/logo.svg`} alt="" width={26} height={26} priority />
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
