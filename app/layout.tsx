
import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { ThemeProvider } from "next-themes";
import "./globals.css";
import NavBar from "@/components/NavBar";
import Footer from "@/components/footer";
import ReduxProvider from "@/app/store/provider"
import ScrollSmootherProvider from "@/components/scrollSmoother";
import { TransitionProvider } from "@/lib/motion/PageTransition";
import { SITE } from "@/lib/site";
import { DECIDE_INTRO } from "@/lib/motion/intro";
import { IntroShutter } from "@/components/home/IntroShutter";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: SITE.title, template: `%s | ${SITE.name}` },
  description: SITE.description,
  applicationName: SITE.name,
  keywords: [...SITE.keywords],
  category: "shopping",
  creator: SITE.name,
  publisher: SITE.name,
  openGraph: { type: "website", siteName: SITE.name, locale: "en_US", title: SITE.title, description: SITE.description },
  twitter: { card: "summary_large_image", title: SITE.title, description: SITE.description },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  formatDetection: { telephone: false, address: false, email: false },
};

export const viewport: Viewport = {
  themeColor: SITE.colors.linen,
  colorScheme: "light",
};

const geistSans = Geist({
  variable: "--font-geist-sans",
  display: "swap",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  display: "swap",
  subsets: ["latin"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-serif",
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
  subsets: ["latin"],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: DECIDE_INTRO }} />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable} bg-linen font-sans text-ink antialiased`}
      >
        <ReduxProvider>

          <ThemeProvider
            attribute="class"
            defaultTheme="light"
            enableSystem
            disableTransitionOnChange
          >
            <TransitionProvider>
              <IntroShutter />
              <NavBar />
              <ScrollSmootherProvider>
                <main className="pt-[64px]">{children}</main>
                <div className="w-full">
                  <Footer />
                </div>
              </ScrollSmootherProvider>
            </TransitionProvider>
          </ThemeProvider>
        </ReduxProvider>
      </body>
    </html>
  );
}
