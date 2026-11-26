import "./globals.css";
export const metadata = { title: "SkillKamao AI", description: "Learn & Earn AI skills", manifest: "/manifest.json" };
export const viewport = { themeColor: "#10b981", width: "device-width", initialScale: 1 };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><head><link rel="apple-touch-icon" href="/icon-192.png" />
    <meta name="apple-mobile-web-app-capable" content="yes" /></head><body>{children}</body></html>);
}
