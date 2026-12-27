export type Ad = { name: string; kind: string; src: string; poster: string };

/* Sample ads. Files are in public/ads. */
export const ads: Ad[] = [
  { name: "Bella Vita", kind: "Perfume", src: "/ads/bella-vita.mp4", poster: "/ads/bella-vita.jpg" },
  { name: "Libas", kind: "Festive fashion", src: "/ads/libas.mp4", poster: "/ads/libas.jpg" },
  { name: "Grand Seiko", kind: "Watches", src: "/ads/grand-seiko.mp4", poster: "/ads/grand-seiko.jpg" },
];
