import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Stuti Creation Fitness - Premium Fitness Equipment",
  description: "Shop premium fitness equipment for your home gym. Free delivery above ₹499. Easy returns. Genuine products.",
  keywords: ["fitness equipment", "home gym", "dumbbells", "yoga mats", "resistance bands", "fitness accessories"],
  authors: [{ name: "Stuti Creation Fitness" }],
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://stuticreationfitness.in",
    siteName: "Stuti Creation Fitness",
    title: "Stuti Creation Fitness - Premium Fitness Equipment",
    description: "Shop premium fitness equipment for your home gym. Free delivery above ₹499.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen bg-gray-50 font-sans antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
