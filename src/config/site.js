
export const siteConfig = {
  name: "Behruz G'ayratov",

  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",

  phone: "+998(93)-855-84-88",
  email: "gayratovbehruz98@gmail.com",
  telegram: "https://t.me/gvbehruz",
  instagram: "https://www.instagram.com/gv_behruz?igsh=MWNyb2pucXphYWJqOQ==",
  github: "https://github.com/Behruz141",

  // CV (PDF). Faylni public/ papkaga tashlang (masalan public/cv.pdf), so'ng shu yerga "/cv.pdf" deb yozing.
  // null bo'lsa "CV yuklab olish" tugmasi ko'rinmaydi.
  cvUrl: null,

  // Yuqoridagi "Yangi loyihalar uchun ochiqman" nishoni. Band bo'lsangiz false qiling.
  availableForWork: true,
};
