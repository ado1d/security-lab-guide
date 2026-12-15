import type { Metadata } from "next";
import "./globals.css";
import { TopBar } from "@/components/TopBar";
import { SelectionAskAi } from "@/components/SelectionAskAi";

export const metadata: Metadata = {
  title: "Security Lab Guide — CSE-478 / CSE-446",
  description:
    "Interactive beginner-friendly guide for the Computer Security and Web Engineering labs: Linux, crypto attacks, OpenSSL, Apache, TLS and authentication — with a built-in AI assistant.",
};

export default function RootLayout({ children }: { children }: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <TopBar />
        {children}
        <SelectionAskAi />
        <footer>
          <div className="container">
            <span>CSE-478 Introduction to Computer Security · CSE-446 Web Engineering</span>
            <span>Built for beginners. Your API key never leaves your browser except to call the model you choose.</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
