import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "AlphaBoard",
  description: "Dashboard bourse et crypto, simple et deployable sur Netlify"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
