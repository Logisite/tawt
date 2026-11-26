import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tawt — curtailment desk",
  description: "Buys CAISO day-ahead power prices and hashprice, then prints a mine-or-curtail schedule with receipts.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
