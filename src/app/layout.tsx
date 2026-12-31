import type { Metadata, Viewport } from "next";
import { Big_Shoulders, Hanken_Grotesk } from "next/font/google";
import { connection } from "next/server";
import type { ReactNode } from "react";
import { Toaster } from "react-hot-toast";
import { Shell } from "@/components/Shell";
import { ConfirmProvider } from "@/components/ui";
import { SessionProvider } from "@/lib/session";
import "./globals.css";

const shoulders = Big_Shoulders({ subsets: ["latin"], variable: "--font-shoulders", display: "swap", adjustFontFallback: false });
const hanken = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-hanken", display: "swap" });

export const metadata: Metadata = {
  title: "Kithulgala Rafting Admin",
  description: "Bookings and website content for Kithulgala Rafting.",
  robots: { index: false, follow: false },
  appleWebApp: { capable: true, title: "Rafting Admin" },
  icons: { icon: "/icons/icon-192.svg", apple: "/icons/icon-192.svg" },
};
export const viewport: Viewport = { themeColor: "#0e2a20", viewportFit: "cover" };

export default async function RootLayout({ children }: { children: ReactNode }) {
  await connection(); // every page carries its own CSP nonce, so none is prerendered
  return (
    <html lang="en" className={`${shoulders.variable} ${hanken.variable}`}>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-foam focus:p-3">
          Skip to content
        </a>
        <Toaster position="top-center" />
        <SessionProvider>
          <ConfirmProvider>
            <Shell>{children}</Shell>
          </ConfirmProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
