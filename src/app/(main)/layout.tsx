import { Suspense } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ChatWidget from "@/components/chat/ChatWidget";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {/* Navbar-এ usePathname আছে, তাই Suspense লাগে। লোড হওয়ার আগে খালি header বসে থাকবে */}
      <Suspense
        fallback={
          <header className="sticky top-0 z-40 h-16 border-b border-base-300 bg-base-100" />
        }
      >
        <Navbar />
      </Suspense>

      <main className="min-h-[70vh]">
        <Suspense
          fallback={
            <div className="flex min-h-[50vh] items-center justify-center">
              <span className="loading loading-spinner loading-lg text-primary" />
            </div>
          }
        >
          {children}
        </Suspense>
      </main>

      <Footer />
      <ChatWidget />
    </>
  );
}
