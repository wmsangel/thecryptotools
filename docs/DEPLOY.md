# Деплой

Сайт статический (`output: "export"`) и живёт на **Cloudflare Pages**, проект
`thecryptotools` (см. `wrangler.toml`). DNS: `thecryptotools.com` и `www` — CNAME на
`thecryptotools.pages.dev`; `www` → apex делает Redirect Rule в зоне.

**cPanel, GoDaddy и FTP больше не используются** (миграция 16.09.2026). Токены cPanel не
нужны и не просятся. Старый скрипт `scripts/deploy.mjs` и `scripts/.deploy.env.example`
остались в репозитории только как архив и больше не вызываются.

## Выкатить сайт

```bash
npm run deploy
```

Это то же, что `npm run deploy:pages`: сборка (`npm run build`, включая снапшоты
DCA/Fear&Greed/макро и `/go`-карту), `wrangler pages deploy` в каталог `out/` и пинг
IndexNow. Нужны Node 22 и вход в Cloudflare (`wrangler login`) на машине.

По правилам сети запускать одной чистой командой, лог читать отдельно:

```bash
cd ~/Sites/izn.crypto && npm run deploy > /tmp/thecryptotools-deploy.log 2>&1; echo $?
```

Бывает разовый таймаут Cloudflare API — повторить команду.

## Что проверить после деплоя

```bash
# правка доехала (у сайта есть service worker: смотри HTML через curl)
curl -s "https://thecryptotools.com/?x=$RANDOM" | grep -c "<нужная строка>"

# все <loc> в карте сайта со слешем на конце (пусто = хорошо)
curl -s https://thecryptotools.com/sitemap.xml | grep -o "<loc>[^<]*" | grep -v "/$"
```

## Заголовки и редиректы

Работают файлы Pages: `public/_headers`, `public/_redirects`, `functions/` (в том числе
`/go`, гейт партнёрских ссылок). `public/.htaccess` остался от Apache и на Pages не
действует.

## Не забыть

- Ежедневные снапшоты (`src/lib/*/snapshot.json`) обновляются при сборке; свежесть сайта
  равна времени последнего деплоя.
- Коммит и пуш в `main` сайт не обновляют: деплой — отдельный шаг.
