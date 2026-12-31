import { siteConfig } from "@/config/site";

const shopStack = ["TypeScript", "Next.js", "React", "Tailwind CSS", "Prisma", "PostgreSQL (Neon)"];

export const projects = [
  {
    id: 2,
    name: "Lumen",
    style: "lumen",
    tags: shopStack,
    desktop: "/projects/lumen-desktop.webp",
    mobile: "/projects/lumen-mobile.webp",
    liveLink: "https://lumen-giftshop.vercel.app/",
  },
  {
    id: 3,
    name: "Veloura",
    style: "veloura",
    tags: [...shopStack, "Motion", "Lenis"],
    desktop: "/projects/veloura-desktop.webp",
    mobile: "/projects/veloura-mobile.webp",
    liveLink: "https://veloura-clothes.vercel.app/",
  },
  {
    id: 1,
    name: "Zarhal",
    style: "zarhal",
    tags: ["React", "TypeScript", "Tailwind CSS", "Vite", "REST API", "PostgreSQL", "Netlify"],
    desktop: "/projects/zarhal-desktop.webp",
    liveLink: "https://jewel-shop-ui.vercel.app/",
    gitLink: `${siteConfig.github}/jewel-shop-UI`,
  },
];
