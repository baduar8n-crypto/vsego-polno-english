# Всего полно — английский язык

Рабочий сайт: https://baduar8n-crypto.github.io/vsego-polno-english/

GitHub Pages открывает курс в защищённом фрейме с действующего сервера https://vsego-polno-english.exuberantjelly32.chatgpt.site/. Аккаунты и результаты обоих адресов хранятся в одной базе D1. Встроенный кабинет использует отдельную сессионную cookie с атрибутом Partitioned.

Интерактивный курс из 400 уроков: упражнения разных типов, озвучка, регистрация, сохранение прогресса и админка. У каждого тарифа есть кнопка «Купить» и отдельная страница оформления. На действующем сайте все уроки временно открыты бесплатно.

## Локальный запуск

Требуется Node.js 22.13 или новее. Проект использует Vinext, Cloudflare Workers и D1.

```sh
npm install
npm run build
npx wrangler d1 execute site-creator-d1 --local --config dist/server/wrangler.json --file drizzle/0000_warm_longshot.sql --persist-to .wrangler/state
npm run start
```

Для собственного размещения создайте Cloudflare D1 и укажите привязку `DB`. Схема базы находится в `drizzle/`. Администратора нужно создать в своей базе отдельно: личные данные и пароль владельца действующего сайта в репозиторий не входят.

Озвучка находится в `public/media/`. Данные уроков — в `course.mjs`, `topics.mjs` и `dialogues.mjs`. Интерфейс — в `public/app.js` и `public/styles.css`.

## Оплата через RollyPay

В секретах сервера задаются ROLLYPAY_API_KEY и ROLLYPAY_SIGNING_SECRET. В настройках кассы callback_url должен указывать на https://vsego-polno-english.exuberantjelly32.chatgpt.site/api/rollypay/callback. До подключения кассы все уроки бесплатны. Счёт формируется для вошедшего ученика по выбранному тарифу. Оплаченный срок учитывается по подписанному уведомлению кассы.
