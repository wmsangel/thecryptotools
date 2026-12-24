# thecryptotools.com — партнёрские сети (CJ + Awin)

> Решение владельца 16.11.2026 (через диспетчера): подключаем CJ и Awin. Аккаунты в сетях у владельца есть; вход — через Chrome владельца (Claude in Chrome). Срок задачи — пятница 20.11 (аудитный день, совместимо с проверкой) или 23.11, не двигая быстрые победы 19–20.11. CRM: `0mwir03td2f6aa7c1087550a5` · план: `research/PLAN.md` → «Сетевые задачи».

## Границы (строго)

- **Можно:** добавить сайт площадкой (property/website), подать заявки в программы, взять готовые ссылки, завести sub-id, разместить блоки после одобрения.
- **Нельзя:** трогать настройки аккаунта, выплаты, налоговые/tax-формы, пароли; **принимать договоры сети** (publisher agreement уровня аккаунта — это действие владельца); обходить блок классификатора (если сработал — остановиться и написать диспетчеру).
- **Только AdSense-совместимое, без MFO/займов и беттинга.** Биржи — только если программа в самой сети И разрешена для гео-профиля (ИП КГ); иначе не брать.
- Реквизиты ИП для анкет-выплат заполняет **владелец сам** (идентификаторы/платёжные данные не вносим). Latin-форма для справки — в глобальном CLAUDE.md.

## Sub-id (обязательно на каждой ссылке)

- **CJ Affiliate:** параметр `sid` — `...&sid=<slug-или-страница>`.
- **Awin:** параметр `clickref` — `...&clickref=<slug-или-страница>` (доп. уровни `clickref2..6` при нужде).
- ~~**Impact:** `subId1`~~ — **Impact не используем: аккаунт владельца Declined 16.11 («do not qualify»).**
- Значение sub-id = слаг площадки/страницы, где стоит ссылка (например `tax-report`, `balance-checker`, `guide-hardware-wallets`), чтобы в отчётах сети видеть, какая страница приносит.

### Правило «ссылка готова»

Ссылка считается готовой к размещению **только после клика по ней на проде и подтверждения, что sub-id долетел** в дашборд сети (CJ `sid` / Awin `clickref` виден в отчёте кликов). До этой проверки ссылка остаётся в статусе «черновик» и в код не идёт.

### Интеграция в код (когда ссылки одобрены и проверены)

1. Добавить платформу в `src/lib/platforms.ts` (slug + реальный deep-link с sub-id).
2. Убедиться, что `isReferralLink()` в `src/lib/affiliate.ts` распознаёт ссылку (добавить хост/параметр сети в regex, если не ловится — сейчас ловит `ref/r/invite/join/via/aff/fpr/partner/atid/subid`; **добавить `clickref` и CJ-хосты** при первом размещении).
3. Ссылка автоматически получает `/go/<slug>` (rel="sponsored") через `scripts/build-go-redirects.ts`.
4. На странице — с пометкой рекламы/партнёрства (disclosed, nofollow/sponsored).

## Размещение после одобрения

- **Налоговые сервисы** (Koinly / CoinLedger / CoinTracker / ZenLedger) — рядом с `/crypto-tax-report` и будущей **CSV-сверкой** (РОВ #2, due 05.12). Естественно для рва «налоги+портфель».
- **Аппаратные кошельки** (Ledger / Trezor / Tangem) — в гайдах (`best-crypto-hardware-wallets`, `/compare/*`) и на будущем **balance-checker** (РОВ #1, due 01.12) как CTA «защити ключи».
- Каждый блок — с явной пометкой рекламы.

## Статусы программ

Статус `verify` = проверить в дашборде сети 20.11 (веб-данные ниже индикативны, не авторитетны). Легенда: `applied` / `approved` / `declined` / `not-in-network` / `direct` (своя программа вне CJ/Awin).

| Бренд | Категория | Сеть (факт на 16.11, предв.) | Статус | Примечание |
|---|---|---|---|---|
| Ledger | кошелёк | **in-house** (affiliate.ledger.com); Impact — аккаунт Declined 16.11; CJ/Awin — нет | direct | Только своя in-house, **выплата BTC**. Регистрирует владелец. |
| Trezor | кошелёк | своя (trezor.io/partners); CJ/Awin не подтверждены | verify/direct | До 15%, cookie 30д. Заявка через партнёрскую страницу Trezor. |
| Tangem | кошелёк | **напрямую** (не сеть) | direct | Менеджер Pavel Norik; письмо Алекса ждём. См. M1 в PLAN.md. |
| Koinly | налоги | **своя, внутри приложения** (не CJ/Awin) | direct | 20%, min $100. Регистрация: Koinly app → Refer friends. |
| CoinLedger | налоги | **своя** (coinledger.io/affiliate-program) | direct | 25% recurring. Требует rel="nofollow", запрет купонного трафика. |
| CoinTracker | налоги | своя + возможно через сети (FlexOffers листит) | verify | Проверить, есть ли в CJ/Awin; иначе своя. |
| ZenLedger | налоги | своя / FlexOffers | verify | До $119/клиент + 20%. Проверить сеть. |

**Находка 16.11 (важно):** названные приоритетные бренды (кошельки + налоговые) в основном **НЕ в CJ/Awin** — у них собственные программы или Impact. Значит задача CJ+Awin:
1. Добавить thecryptotools площадкой в CJ и Awin (инфраструктура под будущие программы сети).
2. Пройтись по каталогам CJ/Awin и подать заявки на то крипто/финтех, что **реально там есть** и совместимо (возможно: отдельные биржи при гео-ОК, VPN/безопасность, часть tax-сервисов) — список заполнить после входа.
3. Рва «налоги+портфель» касаются прежде всего **прямые** программы (Koinly, CoinLedger — свои; Ledger — Impact) — их вести отдельным direct-треком (см. ВОПРОС диспетчеру).

## Прямой трек (налоги+портфель)

> Решения владельца 16.11 (через диспетчера), распределение по исполнителю. CRM: `0mwir4tij580d3cd8a2a3d846`.

> ⚠️ **Impact отклонён 16.11:** аккаунт владельца Declined в маркетплейсе Impact («do not qualify»). Property не добавляем, заявки в Impact не подаём. Ledger и CoinTracker — только через их собственные программы (ниже).

### A. Сессия делает 20.11 — прямая заявка на сайте бренда
| Программа | Действие сессии 20.11 | Ожидаемая ставка | Примечания |
|---|---|---|---|
| **CoinTracker** | проверить cointracker.io/affiliate — если программа **открыта** и заявка без регистрации аккаунта/выплатных данных, подать; если требует аккаунт/выплату — передать владельцу | не раскрыта (оценка ~22%) | Налоги → tax-report + CSV-сверка. |

### B. Владелец регистрирует сам — гейт «если выплата проходит» (PayPal в КГ нет)
Владелец регистрируется до поля способа выплаты; если метод не проходит — программа отпадает. Результат передаёт диспетчер; **после его пинга** заявки/ссылки/sub-id/размещение — мои.

> **ПРОВЕРЕНО через Chrome владельца 17.11 — ОБА только PayPal (в КГ нет), застопорено:**
> - **Koinly affiliate:** terms «payments will generally be made via PayPal», min $100, 3 клиента. НЕ вступал (вступление сожгло бы refer-a-friend кредиты). Наш `via=5733C88D` = refer-a-friend (кредиты $25 на счёт), НЕ кэш-партнёрка.
> - **CoinLedger affiliate:** terms «Payments to affiliates are done via PayPal», min $30. Подключён (на сайте с 22.12.2026 код владельца `fpr=q9537i`, ранее стоял `eb2ref`), но выплата PayPal-only.
> - Платёжные данные/формы/пароли не вводил. Дальше — решение владельца (email в поддержку про wire/Payoneer, либо парковка).

| Программа | Регистрация (владелец) | Выплата (гейт) | Ожидаемая ставка | Примечания |
|---|---|---|---|---|
| **CoinLedger** | coinledger.io/affiliate-program → «Sign up to be a Partner» | **PayPal, min $30**, холд 30д → PayPal в КГ под вопросом | **25% recurring** | Сильнейший оффер; выплата только PayPal — вероятный стоп по гео. Запрет платной рекламы/купонов, ссылки `rel="nofollow"`. |
| **Koinly** | аккаунт koinly.io → Profile → «Refer friends» → принять условия → Affiliate Panel | **min $100**, метод уточнить (владелец увидит поле) | **20%** | Регистрация внутри приложения, заявки нет — сразу панель. |
| **Ledger** (in-house) | affiliate.ledger.com — своя программа (Impact закрыт) | **выплата BTC** — проверить, устраивает ли владельца | **~10%** CPS (8–12%) | Кошельки → гайды + balance-checker. Выплата в BTC, не фиат. |

### C. Отложено
- **Trezor** — отложен до пакета с **Tangem** (ждём письмо Алекса). До 15%, cookie 30д. См. M1 в PLAN.md.
- **ZenLedger** — не в текущем раунде; при желании проверить zenledger.io/partner позже (до $119/клиент или 20–30%, противоречиво; та же проблема выплаты).

После регистраций/одобрений — размещаю с пометкой рекламы: налоговые рядом с `/crypto-tax-report` и CSV-сверкой, кошельки в гайдах и balance-checker.

### Проверка 24.12.2026: что осталось в «прямых программах налоги+портфель»

Размещено и в проде: CoinLedger (`fpr=q9537i`), Koinly (`via=560A23AB`), Ledger (`r=c5f06eb56aa8`, tracker-sub-id), Coinpanda (`ref=13fa1b4307e9`), Tangem (`promocode=CR6QNX`), Trezor (refr.cc). Остаток без владельца не закрыть:
- **CoinTracker**: cointracker.com/affiliate теперь программа не про подписку на налоговый софт, а про торговую комиссию (0,5% с сделок по ссылке, выплата USDC, вход без заявки через создание аккаунта). Для налогово-портфельного сайта это не тот оффер (мемкоины, трейдинг), аккаунт создаёт владелец. Не берём без его решения.
- **ZenLedger**: zenledger.io/partner — 20% с покупок реферала, выплата PayPal (та же проблема КГ), регистрация партнёрского аккаунта — владелец.
- Выплаты у CoinLedger, Koinly, ZenLedger, Coinpanda — PayPal; способ получения выплат остаётся за владельцем.

## /go: гейт жеста + подписанный токен (27.11.2026)

Аудит кабинетов сети 27.11: 0 конверсий за 30 дней при тысячах «кликов» — почти целиком боты и префетч. Раньше наши `/go/<id>` были статическими 302 в `_redirects` (любой запрос = клик у партнёра, плюс Next `<Link>` на `/go/...` в гайдах префетчился). Теперь по образцу costtrek (5e142b5/86c22e0):

- **Pages Function** `functions/go/[[path]].js` вместо статических правил (статические `/go/*` в `_redirects` перекрыли бы Function — сборка падает, если они появятся). Назначения — `src/lib/go-map.generated.json` (пишет `scripts/build-go-redirects.ts` из `platforms.ts` + EXTRA ручных офферов 2ndnumber/ishosting/protonvpn/expressvpn + amazon).
- **В HTML нет ни /go-, ни партнёрских URL**: ссылка = `<a href="#" data-go="<id>" data-go-s="<placement>">` (`goProps()` в `src/lib/go-link.ts`). `OutboundTracker` при доверенном нажатии вписывает `/go/<id>?s=…&t=<время>&k=<подпись>` (подпись по id+слаг+запрос+время, TTL 15 мин; `src/lib/go-token.ts`). Скриптовый клик остаётся `#` и отменяется. Проза в гайдах (`[Proton](/go/protonvpn)`) тоже рендерится так (`renderInline`).
- **Гейт**: 204 для бот-UA, префетча (`Sec-Purpose`), `Sec-Fetch-Mode`≠navigate, Chromium-UA без `Sec-Fetch-*`; `Sec-Fetch-User: ?1` обязателен только для Chrome 76+ и Firefox 90+; WebKit (Safari, все браузеры iOS) этот заголовок не шлёт вовсе (находка 14.12), поэтому ему и старым браузерам достаточно same-origin Referer/Sec-Fetch-Site; затем токен. `/go/` в `robots.txt` Disallow.
- **sub-id** подставляет Function: `thecryptotools-<placement>` → Indoleads `p1` (трекеры o10o.xyz / i05o.xyz / gettracker.net), Admitad `subid` (ntzgd/xcdus/qbzdl), Amazon `ascsubtag` + тег `thecryptotools-20`. Прямые программы бирж/брендов (фиксированный реф-код) sub-id не принимают — атрибуция по GA4 `affiliate_click[placement]`.
- **Проверено 27.11 на проде (матрица curl, 15/15)**: Chrome с полным набором → 302; Chrome без `?1` → 204; Safari 17 с полным набором → 302; Safari 17 без `?1` → 204; curl → 204; без токена / голый URL / токен старше 15 мин / подпись чужого id / prefetch / бот-UA / Chromium без Sec-Fetch-* → 204; Safari 15 + Referer → 302 (legacy), без Referer → 204; неизвестный id → 404. Настоящий клик в Chrome по Tangem на гайде → `tangem.com/en/meet-tangem/?promocode=CR6QNX`; скриптовый (`a.click()`) клик ничего не открывает. Маячок: `cta_view` ×3 + `affiliate_click` попали в Analytics Engine.
- **sub-id в кабинетах**: Indoleads ✓ — в отчёте By SubID виден `Sub 1 (p1) = thecryptotools-test-matrix` (и s_id `tctest-sid` у тест-запроса): короткие трекеры o10o/i05o/gettracker принимают `?p1=`, в `Location` он не светится (хранится у сети). Admitad (`subid`) и Amazon (`ascsubtag`) — Function подставляет, видимость в отчёте сети проверить кликом 29.11 (CRM 0mwlntouy…).
- **Учёт (без D1, решение 27.11)**: каждый исход Function шлёт в маячок событием `go_hit{reason, net, offer}` (`reason`=click или причина отказа) — статистика в stats.db, новых ресурсов в аккаунте нет; 302/204 также видны по пути в edge-аналитике Cloudflare. Проверено: события в Analytics Engine.
- **House-ad** (кросс-промо сестринских сайтов, rel sponsored nofollow) — только на главной (и /about, если там появится слот): решение владельца 24.11, `AdSlot` → `HouseAdOnAllowedPage`; в остальных слотах — AdSense или пусто.
- AliExpress и GetYourGuide на сайте не используются (в коде их нет).
- События воронки: `cta_view` (ссылка показана) → `affiliate_click` (нажата, только доверенное) + маячок `b.izntools.com` (то же + `tool_opened`/`tool_used`/`download`/`outbound_click`).

## CJ Affiliate (30.11.2026)

- **Площадка thecryptotools добавлена** в CJ через Chrome владельца: «TheCryptoTools (thecryptotools.com) – Crypto Calculators», **Property ID 101945175**, Website, модель Content/Blog/Media (основная у аккаунта остаётся CalcLumen). Рядом площадки calclumen / rightweekend / almanackit.
- **Каталог крипто/финтех (Clear Filters — по умолчанию стоит фильтр KYRGYZSTAN и каталог пуст):** поиск «crypto/bitcoin/wallet/ledger/tax» — крипто-программ почти нет. Единственная профильная: **Invity.io** (агрегатор обмена, интеграция с Trezor) — 350 CZK (~€14) за лид (установка приложения + регистрация), cookie 30 дней, рынок EEA+Швейцария, платная реклама (SEM) запрещена → **заявка подана 30.11, статус Pending Application** (ручная проверка рекламодателем). Ledger, биржи, Koinly/CoinLedger в CJ нет.
- Смежное (безопасность кошельков), решение диспетчера 30.11 (вариант A): заявки поданы **30.11** — **1Password** (25% с продажи, 3-мес EPC $53.6; статус Pending) и **Surfshark** (40%; «higher approval odds» — возможно автоодобрение). Dashlane (EPC $0.10) и VeePN (дубль VPN) не подавал. Ссылки после одобрения — только через `/go` (гейт + токен), sub-id `sid`=`thecryptotools-<place>`, готовность после клика на проде; место — гайд `crypto-wallet-security` (рядом с Proton/Express).
- **Когда одобрят:** взять ссылку в CJ, вписать в `platforms.ts` (slug `invity`, категория exchange/wallet), sub-id `sid` = placement (добавить `cj` в `netOf` скрипта `build-go-redirects.ts` → параметр `sid`), клик-тест по правилу «ссылка готова после клика». Гео-оговорка: показывать только ЕС/CH-трафику (рынок программы).
- Awin закрыт для сети (автоотказ на уровне аккаунта владельца).

## Coinpanda (30.11.2026) — РАЗМЕЩЕНО (реферальная программа)

- Своя программа Coinpanda (Nexus Finance Ltd), внешней сети нет. **Реферальная программа** (вступил через Chrome владельца: меню профиля → Invite Friends → Join Program): ссылка `https://coinpanda.io/?ref=13fa1b4307e9`, другу $15 скидка, нам 10% (до $40 за друга), кабинет `app.coinpanda.io/referral` (Signups / Buys / All-time Payout / Reward Balance). `app.coinpanda.io/affiliate` ведёт на ту же страницу.
- **Премиум-партнёрка** (20% базово, до 40% по объёму, кастомная ссылка, Affiliate Dashboard): подаётся **письмом на affiliates@coinpanda.io** (кнопки заявки в кабинете нет) — письмо исходящее от имени владельца, нужен «да» (вопрос диспетчеру).
- **Выплата:** terms — «generally via PayPal», минимум $100, запрос раз в 30 дней, холд 30 дней. Платёжные реквизиты вводит владелец (в кабинете «Request Payout»).
- **Размещено:** `platforms.ts` (slug `coinpanda`, категория tax) → `/go/coinpanda` (гейт+токен; sub-id у программы нет — только реф-код, атрибуция по GA4/маячку placement) → tax-CTA на налоговых гайдах (`affiliate:"tax"`, рядом с Koinly/CoinLedger) и compare. Прод: клик-тест Chrome на `/guides/best-crypto-tax-software/` → `coinpanda.io/?ref=13fa1b4307e9` ✓; матрица гейта (Chrome полный → 302, голый URL/curl → 204) ✓.
- Правила программы: не выдавать себя за Coinpanda, не рекламировать напрямую, без спама; ссылки disclosed (rel=sponsored).

## Tangem (прямая партнёрка — ПЕРЕГОВОРЫ 16.11)

Кошелёк-карта (NFC, без seed-фразы). Менеджер: **Alex Shulha, Influencer Manager**. Владелец отвечает сам, диспетчер готовит письмо.

- **Условия (письмо 16.11):** $10 за кошелёк по реф-ссылке; квартальные бонусы; **30% rev-share** с in-app сервисов приведённых пользователей; для нашей аудитории скидка 10% + $5–20 в BTC; бесплатные устройства на обзор. Просят ссылки на каналы.
- **Статус:** ответ Alex 17.11 (CRM `0mwke3awydb43b25ff5617859`, срок 18.11). Регистрация — affiliate.tangem.com. **Условия ПРИНЯТЫ владельцем 17.11:** $10/продажа (hardware), 10% скидка рефералу, 30% rev-share с in-app. **Выплаты USDT TRC-20 через 30д после покупки** (идеально для ИП КГ!); банк-перевод — исключение от 15 продаж/мес. Трекинг продаж по отдельным страницам в дашборде есть. Промокод Alex кастомизирует под бренд; черновик `CRYPTOTOOLS` — **на паузе («пока не писать», 17.11)**, отправлять REPLY в тот же тред после «ок». Бесплатный кошелёк на обзор — владелец ответил Alex адресом доставки сам (17.11), устройство в пути → задача обзора CRM `0mwkeaabq7bc88fb5bf25e57e` (ориентир 08.12, shot-list внутри).
  - 17.11: владелец вошёл через Google OAuth, кабинет открыт. **Условия в дашборде:** $10/продажа (hardware), 10% скидка рефералу, **30% rev-share с in-app** (on/off-ramp, swap, Yield Mode).
  - **✅ АКТИВИРОВАНО 17.11** (владелец добавил payout-кошелёк USDT TRC-20 сам): реф-ссылка `https://tangem.com/meet-tangem/?promocode=CR6QNX`, промокод **`CR6QNX`** (10% скидка рефералу + доп. 10% APPBONUS при покупке в приложении). В `platforms.ts` (slug `tangem`) → `/go/tangem` (клик-тест прод: 302 → meet-tangem?promocode=CR6QNX ✓). **Размещено авто** через wallet-CTA (`affiliate:"wallet"`) на 14 self-custody гайдах (best-crypto-hardware-wallets, how-to-choose-a-hardware-wallet, crypto-wallet-security, how-to-store-a-seed-phrase, hot-wallet-vs-cold-wallet и др., top-3: Ledger/Trezor/Tangem) + `/compare/trezor-vs-tangem` (sponsored) + карточка /exchanges. `isReferralLink` += `promocode`. Коммит ниже.
  - **Sub-id:** у Tangem произвольного sub-id НЕТ — трекинг по единому промокоду CR6QNX; «страницы» в их смысле = выбор лендинга (meet-tangem/why-tangem/main), мы берём **meet-tangem** (app-first: лучшая атрибуция + оба потока дохода + доп.10%). Наша пер-страничная атрибуция — GA4 `affiliate_click[placement]` (data-affiliate=tangem, placement=guide-wallet / compare-trezor-vs-tangem / …).
  - Со-брендовая страница (фото/лого/цитата + эксклюзивная скидка) — опционально через Alex позже.
  - ~~БЛОКЕР 17.11:~~ (снят) реф-ссылка/промокод были залочены до payout-кошелька — Добавление payout-кошелька = поле владельца, не трогаю (адрес мне не передаётся). До разблокировки: ссылки/промокода нет, sub-id и размещение невозможны. Ждём: **владелец сам вводит USDT TRC-20 адрес в «Add wallet»** на affiliate.tangem.com/dashboard → диспетчер пингует «добавил» одной строкой → достаю реф-ссылку + промокод → platforms.ts (slug `tangem`) → /go/tangem + кошельковые CTA зажигаются → sub-id по страницам → клик-тест с прода. CRM `0mwke3awy…` открыта до ссылок на проде.
- **Статус (старое, 16.11):** владелец отправил письмо Алексу: сайт + четыре гайда про кошельки, трафик ~1K/мес, вопросы про sub-id/выплату/тест-устройство.
- **Каналы проекта (для Алекса):** сайт thecryptotools.com (разделы кошельков) + **Instagram [@thecryptotools](https://instagram.com/thecryptotools)** с ежедневным автопостом (задача `thecryptotools-ig-autopost`).
- **sub-id:** узнаем из ответа Tangem (параметр в реф-ссылке). До этого — атрибуция через наш GA4 `affiliate_click[placement]` + edge `/go/tangem`.
- **Интеграция (когда придёт ссылка):** вписать реф-ссылку в `platforms.ts` (slug `tangem`, сейчас голый `https://tangem.com` → не earning) → активирует `/go/tangem` и **авто-зажигает CTA на всех гайдах с `affiliate:"wallet"`** (Tangem войдёт в ротацию wallet-партнёров рядом с Ledger/Trezor/SafePal).
- **План размещения (естественные страницы, все на проде):**
  - `/guides/best-crypto-hardware-wallets/` (главный гайд-кошельки)
  - `/compare/trezor-vs-tangem/` (уже есть) — усилить Tangem
  - `/guides/how-to-choose-a-hardware-wallet/`
  - `/guides/hot-wallet-vs-cold-wallet/`
  - `/guides/crypto-wallet-security/`
  - `/guides/how-to-store-a-seed-phrase/` (Tangem = no-seed-phrase угол, естественно)
  - **balance-checker** (РОВ #1, план 01.12) — CTA «защити ключи»
  - кандидат на новую страницу: `/compare/ledger-vs-tangem/` (пары нет, спрос Bing «ledger vs trezor vs tangem» поз10) — **в план после CJ/Awin 20.11** (решение диспетчера 16.11)
- **AdSense:** кошельки/безопасность — ок; без обещаний доходности.

## WunderTrading (прямая партнёрка — РАЗМЕЩЕНО 16.11)

Платформа автоматизации трейдинга (DCA, grid, копитрейдинг; подключается к бирже по API). Реф-ссылка от владельца.

- **Ссылка:** `https://wundertrading.com/en/register?ref=wbt6a5241dcdff1c7df` → в `platforms.ts` (slug `wundertrading`, категория `trading`) → `/go/wundertrading`.
- **Ставка:** 30–50% lifetime recurring (растёт с числом активных подписчиков; источник — wundertrading.com/affiliates). Cookie — не раскрыт.
- **Sub-id:** отдельного параметра у WunderTrading нет (только `ref`). Пер-страничная атрибуция — через наш GA4 `affiliate_click[placement]` (data-affiliate) + edge-счёт по `/go/*`. Если позже найдётся sub-id-параметр — добавить в ссылку.
- **Где стоит** (компонент `WunderTradingCTA`, пометка «Partner · Ad» + дисклеймер риска, НЕ на главной):
  - `/dca` (lab), placement `dca-lab`
  - `/grid-trading-backtest`, placement `grid-backtest`
  - `/tools/dca-calculator`, placement `tool-dca-calculator`
  - `/tools/dca-vs-lump-sum-calculator`, placement `tool-dca-vs-lump-sum-calculator`
  - `/guides/grid-trading-explained`, placement `guide-grid-trading-explained`
  - плюс карточка в категории Trading на `/exchanges`.
  - НЕ дублировал на страницах, где уже есть `affiliate:"bot"` CTA (встроенные боты бирж): grid-calculator, dca-bot-calculator, гайды crypto-trading-bots-explained / best-crypto-grid-trading-bots — чтобы не стакать два бот-блока.
- **AdSense:** без обещаний доходности и «гарантий»; рядом дисклеймер риска («bot does not guarantee profit… not financial advice»).
- **Клик-тест (прод, 16.11):** `/go/wundertrading` → HTTP 302 → `…register?ref=wbt6a5241dcdff1c7df` ✓; CTA live на `/dca` (200). Коммит — ниже.

## Журнал

- 16.11.2026 — файл заведён; предв. research по сетям (ниже источники). Chrome-работа (property + заявки) запланирована на 20.11.
- 16.11.2026 — решения владельца по прямому треку: Impact-аккаунт есть (КГ в списке) → Ledger+CoinTracker подаёт сессия 20.11 вместе с CJ/Awin (sub-id `subId1`). Koinly/CoinLedger регистрирует владелец сам с гейтом «если выплата проходит» (PayPal в КГ нет) — после пинга заявки/ссылки мои. Trezor отложен в пакет с Tangem. Раздел «Прямой трек» перестроен.
- 16.11.2026 — **WunderTrading размещён** (прямая реф-ссылка владельца): platforms.ts + `/go/wundertrading`, компонент `WunderTradingCTA` на 5 страницах + карточка /exchanges. Клик-тест прод 302→ref ✓. Детали — секция выше.
- 16.11.2026 — **поправка:** Impact отклонил аккаунт владельца (Declined, «do not qualify»). Impact убран: property не добавляем, заявки не подаём. Ledger → только in-house (affiliate.ledger.com, выплата BTC — проверить, устраивает ли; регистрирует владелец). CoinTracker → напрямую через cointracker.io (сессия проверяет 20.11, открыта ли). Остальное без изменений.

### Источники research 16.11
- Ledger: Impact (open) / Awin US closed — affi.io, uppromote directory; своя in-house (BTC) — сторонние гайды.
- Trezor: trezor.io/affiliate, партнёрская страница; до 15%.
- Koinly: support.koinly.io (affiliate FAQ), koinly.io/affiliate — своя, внутри приложения, 20%/min $100.
- CoinLedger: coinledger.io/affiliate-program — 25% recurring, rel=nofollow, запрет купонов.
- CoinTracker/ZenLedger: flexoffers / affpaying — свои/через сети, проверить.
