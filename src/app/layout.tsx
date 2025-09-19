import type { Metadata } from "next";
import "./globals.css";
import VisualEditsMessenger from "../visual-edits/VisualEditsMessenger";
import ErrorReporter from "@/components/ErrorReporter";
import Script from "next/script";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { SyncUserOnMount } from "@/components/auth/sync-user-on-mount";
import { GlobalFetchSpinner } from "@/components/ui/global-fetch-spinner";

export const metadata: Metadata = {
  title: "Sooper.Trading — Stock Advisory & Trade Ideas",
  description: "Research-backed stock recommendations, market outlooks, and structured trading process.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <ErrorReporter />
        {/* Ensure Better Auth user is mirrored to Supabase */}
        <SyncUserOnMount />
        <Script
          src="https://slelguoygbfzlpylpxfs.supabase.co/storage/v1/object/public/scripts//route-messenger.js"
          strategy="afterInteractive"
          data-target-origin="*"
          data-message-type="ROUTE_CHANGE"
          data-include-search-params="true"
          data-only-in-iframe="true"
          data-debug="true"
          data-custom-data='{"appName": "YourApp", "version": "1.0.0", "greeting": "hi"}'
        />
        <Header />
        <GlobalFetchSpinner />
        {children}
        <Footer />
        <VisualEditsMessenger />
      </body>
    </html>
  );
}