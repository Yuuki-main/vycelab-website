import type { StaticImageData } from "next/image";
import clarity from "@/assets/work/claritytx.jpg";
import geniffy from "@/assets/work/geniffy.jpg";
import goods from "@/assets/work/goods-and-services.jpg";
import moving from "@/assets/work/moving-easy.jpg";
import nexon from "@/assets/work/nexon-and-co.jpg";
import pink from "@/assets/work/pink-bubble.jpg";

export type Project = { name: string; kind: string; text: string; url: string; image: StaticImageData };

/* Pictures are 1440 x 900 screenshots in src/assets/work. */
export const projects: Project[] = [
  { name: "Goods & Services", kind: "Shopify store", url: "https://shopgoodsandservices.com/", image: goods,
    text: "Shoe repair, resoling and custom sneakers from a workshop in Los Angeles." },
  { name: "Geniffy", kind: "Web app", url: "https://geniffy.com/", image: geniffy,
    text: "Carries decisions and fixes from one AI coding session into the next, even in a different tool." },
  { name: "ClarityTX", kind: "Web app", url: "https://meetclaritytx.com/", image: clarity,
    text: "Helps healthcare practitioners research clinical questions and build treatment plans." },
  { name: "Pink Bubble", kind: "E-commerce app", url: "https://www.thepinkbubble.in/", image: pink,
    text: "Cute stationery, toys, beauty and home finds, sold online in India." },
  { name: "Moving Easy", kind: "Web app", url: "https://movingeasy.co.nz/", image: moving,
    text: "People in New Zealand describe their move, compare quotes and book a mover." },
  { name: "Nexon & Co", kind: "Online store and CRM", url: "https://www.nexonandco.com.au/", image: nexon,
    text: "For an Australian supplier of solar panels, inverters and home batteries." },
];
