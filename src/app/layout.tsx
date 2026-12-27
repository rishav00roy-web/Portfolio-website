import type { Metadata, Viewport } from "next";
import { PROFILE } from "@/lib/profile";
import { SITE_URL } from "@/lib/schema";

/* Only the "not found" page is drawn by Next.js. The site itself is the plain files in public/night. */
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: PROFILE.name, template: `%s | ${PROFILE.name}` },
  description: PROFILE.summary,
};

export const viewport: Viewport = { themeColor: "#0d1022", colorScheme: "dark" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link rel="stylesheet" href="/styles/fonts.css" precedence="default" />
        <link rel="stylesheet" href="/styles/style.css" precedence="default" />
      </head>
      <body>{children}</body>
    </html>
  );
}
