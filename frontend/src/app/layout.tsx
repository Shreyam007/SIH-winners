import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/context/LanguageContext";
import { AuthProvider } from "@/context/AuthContext";
import TopNav from "@/components/navigation/TopNav";
import BottomTabBar from "@/components/navigation/BottomTabBar";

const atkinson = Atkinson_Hyperlegible({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-atkinson",
  display: "swap",
});

export const metadata: Metadata = {
  title: "YojanaMitra - Government Scheme Navigator",
  description: "Find and apply for government schemes and benefits tailored to your family.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${atkinson.variable} overflow-x-hidden`}>
      <body className="antialiased min-h-dvh flex flex-col bg-background text-foreground overflow-x-hidden w-full max-w-full">
        <AuthProvider>
          <LanguageProvider>
            <TopNav />
            <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8 pb-24 lg:pb-12">
              {children}
            </main>
            <BottomTabBar />
          </LanguageProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
