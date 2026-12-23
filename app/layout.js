import "@fontsource/archivo-black";
import "@fontsource-variable/inter";
import "./globals.css";

const site = process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const metadata = {
  metadataBase: new URL(site),
  title: "The Dollar Fart Club: send someone a fart in a box",
  description: "Pay a quid. Send someone a fart in a box. They open it. It farts. Welcome to the club.",
  icons: { icon: "/icon.svg" },
};

export const viewport = { width: "device-width", initialScale: 1, themeColor: "#2b1a0f" };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
