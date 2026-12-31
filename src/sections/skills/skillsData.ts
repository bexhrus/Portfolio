export type SkillLanguage = "uz" | "en" | "ru";

type Localized = Record<SkillLanguage, string>;

type Skill = {
  id: string;
  name: string;
  summary: Localized;
  detail: Localized;
};

export const skills: Skill[] = [
  {
    id: "react", name: "React",
    summary: { uz: "Interfeyslar va qayta ishlatiladigan komponentlar.", en: "Interfaces and reusable components.", ru: "Интерфейсы и переиспользуемые компоненты." },
    detail: {
      uz: "Savat, filtrlar, shakllar va boshqaruv panelini komponentlarga ajrataman. React Lumen, Veloura, Zarhal va shu portfolio interfeysining asosida ishlaydi.",
      en: "I split carts, filters, forms, and dashboards into reusable components. React powers Lumen, Veloura, Zarhal, and this portfolio.",
      ru: "Разделяю корзины, фильтры, формы и панели управления на компоненты. React лежит в основе Lumen, Veloura, Zarhal и этого портфолио.",
    },
  },
  {
    id: "html", name: "HTML",
    summary: { uz: "Semantik sahifalar va klaviaturada qulay shakllar.", en: "Semantic pages and keyboard-friendly forms.", ru: "Семантические страницы и удобные с клавиатуры формы." },
    detail: {
      uz: "Sahifa mazmunini sarlavhalar, navigatsiya va bo‘limlar yordamida tartiblayman. Buyurtma va hisob shakllarida izchil yorliqlar hamda brauzerning tabiiy boshqaruvlarini qo‘llayman.",
      en: "I structure content with headings, navigation, and sections. Order and account forms use consistent labels and native browser controls.",
      ru: "Структурирую контент заголовками, навигацией и разделами. В формах заказов и аккаунта использую понятные подписи и нативные элементы браузера.",
    },
  },
  {
    id: "css", name: "CSS",
    summary: { uz: "Moslashuvchan maketlar, mavzular va holatlar.", en: "Responsive layouts, themes, and interaction states.", ru: "Адаптивные макеты, темы и состояния интерфейса." },
    detail: {
      uz: "Grid va Flexbox orqali murakkab maketlarni telefon ekraniga moslayman. Mavzu ranglari uchun CSS o‘zgaruvchilaridan, harakat effektlari uchun esa foydalanuvchining qurilma sozlamalaridan foydalanaman.",
      en: "I adapt complex layouts to mobile screens with Grid and Flexbox. CSS variables keep themes consistent, and motion follows the user's device preferences.",
      ru: "Адаптирую сложные макеты под телефоны с Grid и Flexbox. CSS-переменные поддерживают единство тем, а анимации учитывают настройки устройства.",
    },
  },
  {
    id: "javascript", name: "JavaScript",
    summary: { uz: "Sahifa interaktivligi, so‘rovlar va shakl oqimlari.", en: "Page interactions, requests, and form flows.", ru: "Интерактивность страниц, запросы и сценарии форм." },
    detail: {
      uz: "Brauzerdagi hodisalar va API javoblarini boshqaraman. Portfolio buyurtma shakli, til tanlash va sharhlarni yangilash JavaScript orqali ishlaydi.",
      en: "I handle browser events and API responses. JavaScript runs this portfolio's order form, language selection, and review updates.",
      ru: "Обрабатываю события браузера и ответы API. JavaScript управляет формой заказа, выбором языка и обновлением отзывов в портфолио.",
    },
  },
  {
    id: "typescript", name: "TypeScript",
    summary: { uz: "Komponentlar va ma’lumotlar uchun aniq turlar.", en: "Typed components and data contracts.", ru: "Типизированные компоненты и контракты данных." },
    detail: {
      uz: "Turlar yordamida komponent va ma’lumotlar orasidagi bog‘lanishlarni tekshiraman. TypeScript Lumen, Veloura va Zarhal loyihalarida qo‘llangan.",
      en: "I use types to check connections between components and data. Lumen, Veloura, and Zarhal use TypeScript.",
      ru: "Проверяю связи между компонентами и данными с помощью типов. TypeScript используется в Lumen, Veloura и Zarhal.",
    },
  },
  {
    id: "next", name: "Next.js",
    summary: { uz: "Sahifalar, server amallari va tasvir optimizatsiyasi.", en: "Pages, server handlers, and image optimization.", ru: "Страницы, серверные обработчики и оптимизация изображений." },
    detail: {
      uz: "App Router orqali sahifalar va API yo‘llarini bir loyihada yuritaman. Portfolio, Lumen va Veloura Next.js asosida qurilgan.",
      en: "I manage pages and API routes in a single project with the App Router. This portfolio, Lumen, and Veloura are built with Next.js.",
      ru: "Веду страницы и маршруты API в одном проекте с App Router. Это портфолио, Lumen и Veloura построены на Next.js.",
    },
  },
  {
    id: "vite", name: "Vite",
    summary: { uz: "React loyihalarini ishlab chiqish va yig‘ish.", en: "Development and builds for React projects.", ru: "Разработка и сборка React-проектов." },
    detail: {
      uz: "Asosan mijoz brauzerida ishlaydigan React ilovalarida Vite yordamida mahalliy muhit va production yig‘ilmasini sozlayman. Zarhal interfeysi Vite ishlatadi.",
      en: "I use Vite to configure development and production builds for client-side React applications. The Zarhal interface uses Vite.",
      ru: "Настраиваю разработку и production-сборку клиентских React-приложений на Vite. Интерфейс Zarhal использует Vite.",
    },
  },
  {
    id: "tailwind", name: "Tailwind CSS",
    summary: { uz: "Komponent uslublari va ekran o‘lchamiga mos variantlar.", en: "Component styles and responsive variants.", ru: "Стили компонентов и адаптивные варианты." },
    detail: {
      uz: "Tailwind yordamida o‘lcham, oraliq va interaktiv holatlarni komponent ichida tartiblayman. Uni do‘konlar va portfolio loyihasida qo‘lladim.",
      en: "I use Tailwind to keep spacing, sizing, and interactive states local to components. I applied it to the shops and portfolio.",
      ru: "С Tailwind держу размеры, интервалы и интерактивные состояния внутри компонентов. Использовал его в магазинах и портфолио.",
    },
  },
  {
    id: "node", name: "Node.js",
    summary: { uz: "Serverdagi JavaScript va loyiha vositalari.", en: "Server-side JavaScript and development tooling.", ru: "Серверный JavaScript и инструменты разработки." },
    detail: {
      uz: "Next.js serveri, npm orqali kutubxonalar va build jarayoni Node.js muhitida ishlaydi. Telegram webhooki va buyurtma so‘rovlari shu serverda qayta ishlanadi.",
      en: "The Next.js server, npm dependencies, and builds run on Node.js. The server handles the Telegram webhook and order requests.",
      ru: "Сервер Next.js, npm-зависимости и сборка работают на Node.js. Сервер обрабатывает вебхук Telegram и запросы заказов.",
    },
  },
  {
    id: "github", name: "Git / GitHub",
    summary: { uz: "Kod tarixi, branchlar va loyiha repozitoriylari.", en: "Code history, branches, and repositories.", ru: "История кода, ветки и репозитории проектов." },
    detail: {
      uz: "O‘zgarishlarni Git orqali alohida branchlarda saqlayman. GitHub repozitoriylarida loyiha tarixi, konfiguratsiya va kod manbalari bir joyda yuritiladi.",
      en: "I track changes on Git branches and keep project history, configuration, and sources together in GitHub repositories.",
      ru: "Веду изменения в ветках Git. Историю, конфигурацию и исходный код проектов храню вместе в репозиториях GitHub.",
    },
  },
  {
    id: "figma", name: "Figma",
    summary: { uz: "Interfeys maketlari va dizayndan kodga o‘tish.", en: "Interface layouts and design-to-code work.", ru: "Макеты интерфейсов и перенос дизайна в код." },
    detail: {
      uz: "Figma maketidan komponent o‘lchamlari, tipografiya va holatlarni aniqlayman. Maketdagi ko‘rinishni turli ekranlarga mos ishlaydigan interfeysga aylantiraman.",
      en: "I read sizing, typography, and states from Figma layouts and translate them into interfaces that work across screen sizes.",
      ru: "Читаю размеры, типографику и состояния из макетов Figma и переношу их в интерфейсы для разных экранов.",
    },
  },
  {
    id: "vercel", name: "Vercel",
    summary: { uz: "Next.js loyihalarini joylash va tekshirish.", en: "Deployments and previews for Next.js projects.", ru: "Деплой и предпросмотр проектов Next.js." },
    detail: {
      uz: "Lumen va Veloura Vercel’da ishlaydi. Joylashdan keyin brauzerda navigatsiya, tasvirlar va server yo‘llarini tekshiraman.",
      en: "Lumen and Veloura run on Vercel. After deployment, I check navigation, media, and server routes in the browser.",
      ru: "Lumen и Veloura работают на Vercel. После деплоя проверяю навигацию, изображения и серверные маршруты в браузере.",
    },
  },
  {
    id: "netlify", name: "Netlify",
    summary: { uz: "Statik frontend yig‘ilmasini joylash sozlamalari.", en: "Deployment configuration for static frontends.", ru: "Конфигурация деплоя статических фронтендов." },
    detail: {
      uz: "Zarhal repozitoriysida Netlify uchun joylash sozlamalari bor. Bunday konfiguratsiyada build buyrug‘i, chiqish papkasi va sahifa yo‘llarini uyg‘unlashtiraman.",
      en: "The Zarhal repository includes Netlify deployment settings. I align the build command, output directory, and page routing in that configuration.",
      ru: "Репозиторий Zarhal содержит настройки деплоя Netlify. В такой конфигурации согласую команду сборки, выходную папку и маршруты страниц.",
    },
  },
  {
    id: "postgres", name: "PostgreSQL",
    summary: { uz: "Bog‘langan ma’lumotlar va barqaror saqlash.", en: "Relational data and persistent storage.", ru: "Связанные данные и постоянное хранение." },
    detail: {
      uz: "Portfolio buyurtmalari va sharhlarini PostgreSQL’da bog‘layman. Lumen va Veloura loyihalarida PostgreSQL Neon orqali ishlatilgan.",
      en: "This portfolio links orders and reviews in PostgreSQL. Lumen and Veloura use PostgreSQL through Neon.",
      ru: "Заказы и отзывы этого портфолио связаны в PostgreSQL. Lumen и Veloura используют PostgreSQL через Neon.",
    },
  },
  {
    id: "prisma", name: "Prisma",
    summary: { uz: "Ilova va ma’lumotlar bazasi o‘rtasidagi so‘rovlar.", en: "Queries between an application and its database.", ru: "Запросы между приложением и базой данных." },
    detail: {
      uz: "Lumen va Veloura ma’lumotlar modeli hamda PostgreSQL so‘rovlarini Prisma orqali yuritadi. Sxema ilovada ishlatiladigan bog‘lanishlarni aniq ifodalaydi.",
      en: "Lumen and Veloura use Prisma for data models and PostgreSQL queries. The schema records the relationships the application uses.",
      ru: "Lumen и Veloura используют Prisma для моделей данных и запросов PostgreSQL. Схема описывает связи, которые использует приложение.",
    },
  },
  {
    id: "supabase", name: "Supabase",
    summary: { uz: "Autentifikatsiya, sessiyalar va ma’lumotlarni saqlash.", en: "Authentication, sessions, and persistent data.", ru: "Аутентификация, сессии и хранение данных." },
    detail: {
      uz: "Bu portfolioda Supabase hisoblarga kirish va PostgreSQL ma’lumotlarini saqlash uchun ishlatiladi. Buyurtma va sharhlarni o‘zgartirish serverda tekshiriladi.",
      en: "This portfolio uses Supabase for sign-in and PostgreSQL storage. The server checks changes to orders and reviews.",
      ru: "Портфолио использует Supabase для входа и хранения в PostgreSQL. Изменения заказов и отзывов проверяются на сервере.",
    },
  },
];
