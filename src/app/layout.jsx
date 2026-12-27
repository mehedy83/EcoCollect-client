import { Toaster } from "react-hot-toast";
import AiChat from "@/components/AiChat";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import "./globals.css";

export const metadata = {
  title: "EcoCollect — Smart Waste Collection & Recycling",
  description:
    "Request waste pickup, track collection, pay online and see how much of your waste was recycled with EcoCollect.",
};

// Apply saved theme before first paint to avoid a flash.
const themeScript = `(function(){try{var t=localStorage.getItem("ecocollect-theme")||"light";document.documentElement.setAttribute("data-theme",t);if(t==="dark")document.documentElement.classList.add("dark");}catch(e){}})();`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <Navbar />
        <main className="min-h-[70vh]">{children}</main>
        <Footer />
        <AiChat />
        <Toaster position="top-center" toastOptions={{ duration: 3500 }} />
      </body>
    </html>
  );
}
