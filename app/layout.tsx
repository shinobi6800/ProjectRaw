import "./globals.css";
import type { Metadata } from "next";
import { Geist } from "next/font/google";
import ClientWrapper from "@/components/ClientWrapper";

const defaultUrl = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(defaultUrl),
  title: "Bandstore",
  description: "Bandstore is your one-stop shop for the latest and greatest in band merchandise. From t-shirts to hoodies, we've got you covered with high-quality products that let you show off your love for your favorite bands. Explore our collection and find the perfect gear to rock on!",
};

const geistSans = Geist({
  variable: "--font-geist-sans",
  display: "swap",
  subsets: ["latin"],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className="dark">
      <body className={`${geistSans.className} antialiased`}>
        <ClientWrapper>
          {children}
        </ClientWrapper>
      </body>
    </html>
  )
}