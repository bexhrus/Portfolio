import "./globals.css";
import Providers from "@/components/Providers";
import Header from "@/layouts/header/Header";
import Footer from "@/layouts/footer/Footer";
import ScrollToTopButton from "@/components/to-top-btn/ScrollToTopButton";
import { siteConfig } from "@/config/site";

const description =
  "Behruz G‘ayratov — frontend dasturchi va AI vositalari bilan ishlash bo‘yicha o‘rta darajadagi mutaxassis.";

export const metadata = {
  metadataBase: new URL(siteConfig.siteUrl),
  title: {
    default: "Behruz G‘ayratov — Frontend va AI",
    template: "%s | Behruz G‘ayratov",
  },
  description,
  openGraph: {
    title: "Behruz G‘ayratov — Frontend va AI",
    description,
    type: "website",
    siteName: "Behruz G‘ayratov",
    locale: "uz_UZ",
  },
  twitter: { card: "summary_large_image" },
};

const preferencesScript = `
try {
  const theme = localStorage.getItem("theme");
  document.documentElement.classList.toggle("dark", theme !== "light");
  const language = localStorage.getItem("lang");
  if (["uz","ru","en"].includes(language)) document.documentElement.lang = language;
} catch {}
`;

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: siteConfig.name,
  jobTitle: "Frontend Developer",
  url: siteConfig.siteUrl,
  email: siteConfig.email,
  sameAs: [siteConfig.github, siteConfig.telegram, siteConfig.instagram],
};

export default function RootLayout({ children }) {
  return (
    <html lang="uz" className="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: preferencesScript }} />
      </head>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <Providers>
          <Header />
          <main id="main-content">{children}</main>
          <Footer />
          <ScrollToTopButton />
        </Providers>
      </body>
    </html>
  );
}
