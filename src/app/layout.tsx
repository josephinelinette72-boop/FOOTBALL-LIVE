import type { Metadata } from "next";
import { AppHeader } from "@/components/AppHeader";
import "./globals.css";

export const metadata: Metadata = {
  title: "LiveScore | BZSCORE Football",
  description:
    "Live football scores, standings, teams, and players — powered by BZSCORE.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AppHeader />
        <main className="main-content">{children}</main>
      </body>
    </html>
  );
}
