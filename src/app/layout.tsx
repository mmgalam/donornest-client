import type { Metadata } from "next";
import { Bricolage_Grotesque, Hind_Siliguri } from "next/font/google";
import { Toaster } from "react-hot-toast";
import "./globals.css";
import MotionProvider from "@/components/motion/MotionProvider";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  display: "swap",
});

const hind = Hind_Siliguri({
  subsets: ["latin", "bengali"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hind",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "DonorNest | Blood donation network for Bangladesh",
    template: "%s | DonorNest",
  },
  description:
    "Find blood donors by district and upazila, post donation requests, and respond to people who need blood.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-theme="donornest">
      <body
        className={`${bricolage.variable} ${hind.variable} font-sans antialiased`}
      >
        <MotionProvider>{children}</MotionProvider>
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 3500,
            style: {
              borderRadius: "1rem",
              border: "1px solid var(--color-base-300)",
              background: "var(--color-base-100)",
              color: "var(--color-base-content)",
              fontSize: "0.875rem",
              fontWeight: 500,
              boxShadow: "0 10px 25px -5px rgba(27, 26, 34, 0.12)",
            },
          }}
        />
      </body>
    </html>
  );
}
