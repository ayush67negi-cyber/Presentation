import type { Metadata, Viewport } from "next";
import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/cormorant-garamond/400-italic.css";
import "@fontsource/plus-jakarta-sans/400.css";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Aenne Burda — Eine räumliche Ausstellung | 1949–1987",
  description:
    "Wirtschaftswunder, Konsum und Unternehmertum: Eine interaktive 3D-Ausstellung über Aenne Burda und den Fernsehfilm von 2018.",
  keywords: [
    "Aenne Burda",
    "Wirtschaftswunder",
    "Burda Moden",
    "Geschichtsfernsehen",
    "Konsumkultur",
  ],
  openGraph: {
    title: "Aenne Burda — Eine räumliche Ausstellung",
    description: "Sechs Kammern zwischen Filmerinnerung und wirtschaftlicher Realität.",
    type: "website",
    locale: "de_DE",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#171615",
  colorScheme: "dark",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="de">
      <body>{children}</body>
    </html>
  );
}
