import "./globals.css";
import { Analytics } from "@vercel/analytics/next"
import SmoothScroll from "@/components/SmoothScroll";

export const metadata = {
  title: "Flamethread | Roast your Reddit Profile",
  description: "Enter a Reddit username and get an AI-generated roast built from their real comment history.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <SmoothScroll />
        {children}
      </body>
      <Analytics />
    </html>
  );
}
