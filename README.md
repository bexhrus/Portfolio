# Behruz G‘ayratov portfoliysi

Next.js App Router, React, Tailwind CSS va Supabase. Portfolio, buyurtmalar, akkauntlar, sharhlar va admin panel bitta loyihada ishlaydi.

```bash
npm ci
npm run dev
```

Lokal saytni `http://localhost:3000` manzilida oching. Akkauntlar, buyurtmalar, sharhlar va Telegram ishlashi uchun server muhitini sozlang. [Supabase va Telegram qo‘llanmasi](BACKEND.md)

## Tekshirish

```bash
npm run typecheck
npm run lint
npm run build
npm start
```

- Shaxsiy ma’lumotlar va kontaktlar. [site.js](src/config/site.js)
- Loyihalar, texnologiyalar va jonli havolalar. [projectsData.js](src/components/projects/projectsData.js)
- Vite’dan Next.js’ga dastlabki ko‘chirish qaydlari. [QOLLANMA.md](QOLLANMA.md)
