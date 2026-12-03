import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HELLO ONLINE MARKETPLACE | Your Needs. Our Services.",
  description:
    "A convenient place to request CV writing, cover letters, document services, design and other practical assistance in Tanzania.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
