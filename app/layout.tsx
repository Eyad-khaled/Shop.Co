
import type { Metadata } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { ThemeProvider } from "next-themes";
import "./globals.css";
import NavBar from "@/components/NavBar";
import Footer from "@/components/footer";
import ReduxProvider from "@/app/store/provider"
import ScrollSmootherProvider from "@/components/scrollSmoother";
import { TransitionProvider } from "@/lib/motion/PageTransition";

const defaultUrl = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : "https://shop-co-ten-sigma.vercel.app/";

export const metadata: Metadata = {
  metadataBase: new URL(defaultUrl),
  title: "Shop.co — The Edit",
  description: "Clothes, accessories, objects and tech, edited like a lookbook.",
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
