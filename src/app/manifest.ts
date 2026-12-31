import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Kithulgala Rafting Admin",
    short_name: "KR Admin",
    description: "Bookings and website content for Kithulgala Rafting.",
    start_url: "/",
    display: "standalone",
    background_color: "#0e2a20",
    theme_color: "#0e2a20",
    icons: [
      { src: "/icons/icon-192.svg", sizes: "192x192", type: "image/svg+xml", purpose: "any" },
      { src: "/icons/icon-512.svg", sizes: "512x512", type: "image/svg+xml", purpose: "maskable" },
    ],
  };
}
