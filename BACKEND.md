# Buyurtmalar, akkauntlar va Telegram sozlamalari

## Supabase va admin

1. Amaldagi Supabase loyihangizni oching yoki yangi loyiha yarating. Mavjud buyurtmalar bo‘lsa, migratsiyadan oldin bazaning zaxira nusxasini oling.
2. SQL Editor orqali [migratsiya faylini](supabase/migrations/202612300001_portfolio_accounts_reviews.sql) ishga tushiring. U `orders` jadvalidagi yozuv va holatlarni saqlaydi. Eski mehmon buyurtmalari admin panelda qoladi. Yangi buyurtma faqat akkauntga kirgan holda yuborilsa, shu akkauntga bog‘lanadi.
3. **Authentication → Providers** bo‘limida Email va Phone provayderlarini faollashtiring. **Allow new users to sign up** parametrini o‘chiring. Sayt Telegram tasdiqlashidan so‘ng Supabase Admin API orqali telefon akkauntini yaratadi. SMS provayderi kerak emas.
4. **Authentication → Users → Add user** orqali admin email va parolini yarating. Emailni tasdiqlangan holda saqlang. Shu emailni serverdagi `ADMIN_EMAILS` qiymatiga yozing. Bir nechta admin bo‘lsa, emaillarni vergul bilan ajrating.
5. Supabase’dagi loyiha URL manzili, publishable/anon kaliti va secret/service-role kalitini oling. Lokal ish uchun `.env.example` faylidan `.env.local` yarating. Hostingda **Environment Variables** panelidan foydalaning.

| O‘zgaruvchi | Qiymat |
|---|---|
| `SUPABASE_URL` | Supabase loyiha URL manzili |
| `SUPABASE_ANON_KEY` | Publishable yoki legacy anon kaliti |
| `SUPABASE_SERVICE_ROLE_KEY` | Server uchun secret yoki legacy service-role kaliti |
| `ADMIN_EMAILS` | Tasdiqlangan admin emaillari |
| `NEXT_PUBLIC_SITE_URL` | Saytning asosiy HTTPS manzili |

Migratsiya va yangi saytni bir chiqarishda ishga tushiring. Migratsiya buyurtma jadvallariga brauzer orqali bevosita yozish huquqini olib tashlaydi. Yangi sayt buyurtmani server API orqali saqlaydi.

Admin panel manzili `/admin-secret-login`. Shu yerda buyurtma holatini o‘zgartirish, sharhni yashirish, qayta ko‘rsatish yoki o‘chirish mumkin. Server har bir admin API so‘rovida akkauntni va `ADMIN_EMAILS` ro‘yxatini tekshiradi.

## Telegram botni ulash

Bot yangi buyurtma va sharhlarni sizga yuboradi. Mijozlar shu bot orqali ro‘yxatdan o‘tish yoki parolni tiklash uchun telefon raqamini tasdiqlaydi.

1. Telegram’da rasmiy `@BotFather`’ni oching. `/newbot` yuboring, nom va `bot` bilan tugaydigan username tanlang. Tokenni oling.
2. Yangi botni Telegram’da oching va **Start** tugmasini bosing. Webhookni ulashdan oldin chat ID ni quyidagi buyruq orqali oling. Bir nechta chat chiqsa, o‘zingiz yozgan xabar yonidagi `message.chat.id` ni tanlang.

   ```bash
   read -rsp 'Bot tokeni: ' TELEGRAM_BOT_TOKEN
   printf '\n'
   curl -fsS "https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/getUpdates" \
     | jq '.result[] | {chat_id: .message.chat.id, text: .message.text}'
   ```

3. Webhook uchun alohida maxfiy qiymat yarating.

   ```bash
   openssl rand -hex 32
   ```

4. Hostingning server muhitiga quyidagi o‘zgaruvchilarni qo‘shing va saytni qayta chiqaring.

   | O‘zgaruvchi | Qiymat |
   |---|---|
   | `TELEGRAM_BOT_TOKEN` | BotFather bergan token |
   | `TELEGRAM_BOT_USERNAME` | Bot username, `@` belgisiz |
   | `TELEGRAM_CHAT_ID` | Xabar oladigan shaxsiy chat ID |
   | `TELEGRAM_WEBHOOK_SECRET` | Uchinchi qadamdagi maxfiy qiymat |

5. Domenni almashtirib, webhookni ulang. Bot tokeni ikkinchi qadamdagi terminal o‘zgaruvchisida qolgan bo‘lishi kerak.

   ```bash
   read -rsp 'Webhook maxfiy qiymati: ' TELEGRAM_WEBHOOK_SECRET
   printf '\n'
   PORTFOLIO_URL=https://portfolio.example.com
   curl -fsS -X POST "https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/setWebhook" \
     --data-urlencode "url=${PORTFOLIO_URL}/api/telegram/webhook" \
     --data-urlencode "secret_token=${TELEGRAM_WEBHOOK_SECRET}" \
     --data-urlencode 'allowed_updates=["message"]'
   unset TELEGRAM_BOT_TOKEN TELEGRAM_WEBHOOK_SECRET
   ```

6. Saytda telefon bilan ro‘yxatdan o‘ting. Botdagi **Telefon raqamimni ulashish** tugmasini ishlating. Saytga qaytib ism va parolni kiriting. Akkauntdan buyurtma bering, Telegram xabarini tekshiring. Admin panelda buyurtmani **Yakunlandi** holatiga o‘tkazing va navbatdagi buyurtma oldidan sharh qoldiring. Telegram’da ikkinchi xabarni tekshiring.

`.env.local`, service-role kaliti, bot tokeni va webhook maxfiy qiymatini Git’ga qo‘shmang. Telegram xabari yetib bormasa ham buyurtma va sharh bazada saqlanadi. Hosting jurnalida `[Telegram]` yozuvini qidiring.
