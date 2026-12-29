import type { NextConfig } from "next";

/* The site is plain files in public/night. They are served from the root, so visitors never see the folder. */
const FOLDERS = ["styles", "scripts", "img", "fonts", "films", "vendor", "wasm", "work"];

const nextConfig: NextConfig = {
  rewrites: async () => ({
    beforeFiles: [
      { source: "/", destination: "/night/index.html" },
      { source: "/index.html", destination: "/night/index.html" },
      { source: "/atelier", destination: "/night/atelier.html" },
      { source: "/atelier.html", destination: "/night/atelier.html" },
      { source: "/:page(case-[a-z0-9]+\\.html)", destination: "/night/:page" },
      { source: "/:picture(og(?:-atelier)?\\.jpg)", destination: "/night/:picture" },
      ...FOLDERS.map((folder) => ({ source: `/${folder}/:path*`, destination: `/night/${folder}/:path*` })),
    ],
    afterFiles: [],
    fallback: [],
  }),
  redirects: async () => [
    // addresses from earlier versions of the site
    { source: "/projects", destination: "/work/index.html", permanent: true },
    { source: "/projects/tea-country-holidays", destination: "/case-tea.html", permanent: true },
    { source: "/projects/iq-iron-fitness", destination: "/case-iq.html", permanent: true },
    { source: "/projects/clash-bazar", destination: "/work/clash-bazar.html", permanent: true },
    { source: "/projects/personal-portfolio-v2", destination: "/work/byrishav.html", permanent: true },
    { source: "/projects/:slug", destination: "/work/index.html", permanent: false },
    // taken off the portfolio; old links go to the list
    { source: "/work/:gone(green-tech-academy|record-book-of-india).html", destination: "/work/index.html", permanent: false },
    { source: "/work", destination: "/work/index.html", permanent: true },
    ...["/v5", "/v6", "/v7", "/v9", "/v10", "/night", "/night/index.html"].map((source) => ({
      source,
      destination: "/",
      permanent: true,
    })),
    { source: "/night/atelier.html", destination: "/atelier", permanent: true },
    { source: "/night/:path*", destination: "/:path*", permanent: true },
  ],
  headers: async () => [
    {
      source: "/(.*)",
      headers: [
        ...(process.env.VERCEL_ENV === "preview" ? [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] : []),
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        {
          key: "Content-Security-Policy",
          value: [
            "default-src 'self'",
            // the walls (Rust) and the butterfly (Blood) run as WebAssembly
            "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'",
            "style-src 'self' 'unsafe-inline'",
            "img-src 'self' data: blob:",
            "font-src 'self'",
            "connect-src 'self'",
            "object-src 'none'",
            "base-uri 'self'",
            "frame-ancestors 'none'",
          ].join("; "),
        },
      ],
    },
    // Pictures, films and fonts change rarely; code may change with any release, so browsers
    // ask every time (a tiny "nothing new" answer when it hasn't). Anything looser shows visitors a mix of old and new.
    ...["img", "films", "fonts", "vendor", "wasm"].map((folder) => ({
      source: `/${folder}/:path*`,
      headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" }],
    })),
    ...["styles", "scripts"].map((folder) => ({
      source: `/${folder}/:path*`,
      headers: [{ key: "Cache-Control", value: "public, max-age=0, must-revalidate" }],
    })),
  ],
};

export default nextConfig;
