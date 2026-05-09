import { Manrope, Playfair_Display } from "next/font/google";

import "./globals.css";
import { AuthProvider } from "@/components/auth/AuthProvider";
import RouteChangeLoader from "@/components/ui/RouteChangeLoader";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap"
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap"
});

export const metadata = {
  title: "Zasha CMS",
  description: "Zasha Collections admin dashboard"
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${manrope.variable} ${playfair.variable}`}>
      <body>
        <AuthProvider>
          <RouteChangeLoader />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
