import type { Metadata } from "next";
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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={atkinson.variable}>
      <body className="antialiased min-h-dvh flex flex-col bg-background text-foreground">
        <AuthProvider>
          <LanguageProvider>
            <TopNav />
            <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-6 pb-24 lg:pb-8">
              {children}
            </main>
            <BottomTabBar />
          </LanguageProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
