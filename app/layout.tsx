import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { ScrollProgress } from "@/components/ui/scroll-progress";
import { ChristmasThemeProvider } from "@/components/christmas/christmas-theme-provider";
import { ChristmasSparkleProvider } from "@/components/christmas/christmas-sparkle-effect";
import { MotionProvider } from "@/components/christmas/motion-provider";
import { ChristmasAmbientBackground } from "@/components/christmas/christmas-ambient-background";
import { GlobalSnowfall } from "@/components/christmas/global-snowfall";
import { InteractiveStarField } from "@/components/christmas/interactive-star-field";
import { ChristmasCursorTrail } from "@/components/christmas/christmas-cursor-trail";
import { ChristmasDivider } from "@/components/christmas/christmas-decorations";
import { PageTransition } from "@/components/christmas/page-transition";
import { site, socials } from "@/lib/site";

const bricolageGrotesque = localFont({
  src: "../public/fonts/BricolageGrotesque-Variable.ttf",
  weight: "200 800",
  variable: "--font-bricolage-grotesque",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "Arrise Digital — Partners in Progress",
    template: "%s — Arrise Digital",
  },
  description: site.description,
  keywords: [
    "digital agency",
    "social media marketing",
    "video production",
    "web development",
    "AI automation",
    "creative studio",
    "brand building",
    "Arrise Digital",
  ],
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  publisher: site.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: site.url,
    siteName: site.name,
    title: "Arrise Digital — Partners in Progress",
    description: site.description,
  },
  twitter: {
    card: "summary_large_image",
    title: "Arrise Digital — Partners in Progress",
    description: site.description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  category: "technology",
};

export const viewport: Viewport = {
  themeColor: "#F7F7F5",
  width: "device-width",
  initialScale: 1,
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${site.url}/#organization`,
      name: site.name,
      url: site.url,
      email: site.email,
      slogan: site.slogan,
      description: site.description,
      sameAs: socials
        .filter((social) => social.href.startsWith("http"))
        .map((social) => social.href),
      contactPoint: [
        {
          "@type": "ContactPoint",
          telephone: site.phone,
          contactType: "sales",
          email: site.email,
          availableLanguage: ["English"],
        },
      ],
      knowsAbout: [
        "Social Media Marketing",
        "Video Production",
        "Web Development",
        "AI Automation",
        "Branding",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${site.url}/#website`,
      url: site.url,
      name: site.name,
      description: site.description,
      publisher: { "@id": `${site.url}/#organization` },
      inLanguage: "en",
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`christmas-theme ${bricolageGrotesque.variable} ${bricolageGrotesque.className}`}
    >
      <body className={`${bricolageGrotesque.className} bg-paper text-ink antialiased`}>
        <ChristmasThemeProvider>
          <MotionProvider>
            <ChristmasSparkleProvider>
              <ChristmasAmbientBackground />
              <GlobalSnowfall />
              <InteractiveStarField />
              <ChristmasCursorTrail />
              <a
                href="#main"
                className="sr-only z-[500] rounded-full bg-lime px-5 py-3 text-sm text-[#140A04] focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
              >
                Skip to content
              </a>
              <ScrollProgress />
              <Header />
              <main id="main">
                <PageTransition>{children}</PageTransition>
              </main>
              <ChristmasDivider />
              <Footer />
              <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
              />
            </ChristmasSparkleProvider>
          </MotionProvider>
        </ChristmasThemeProvider>
      </body>
    </html>
  );
}

