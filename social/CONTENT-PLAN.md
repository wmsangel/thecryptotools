# Instagram @thecryptotools — контент-план на 4 недели (19.12.2026 — 17.01.2027)

**Частота:** 4 публикации в неделю — вт, чт, сб, вс (слот 11:40 Бишкек, задача `thecryptotools-ig-autopost`).
Сб — рилс (1080×1920, собирается `social/scripts/make-reel.sh`), остальное — карусели и одиночные посты.
Правила: каждая цифра воспроизводима в инструменте, на который ведёт пост; цен и прогнозов нет; ссылка в био
`thecryptotools.com/?utm_source=instagram&utm_medium=social`; дедуп по `social/ig-posted.json`. Контент лежит в
`social/posts.js` (поле `date`); готовы недели 1, остальные дописываются за 2 дня до начала недели (задачи в CRM).

| Дата | День | Формат | id | Тема → страница | Готово |
|---|---|---|---|---|---|
| 19.12 | сб | рилс | balance-checker-reel | Баланс любого BTC-адреса → /bitcoin-address-balance-checker/ | ✅ файл |
| 20.12 | вс | пост | simulator-10k | $10 000 игровых денег → /crypto-trading-simulator/ | ✅ |
| 22.12 | вт | карусель | break-even | Безубыточность с комиссией → /tools/profit-calculator/ | ✅ |
| 24.12 | чт | пост | dca-average | Средняя цена входа при DCA → /tools/dca-calculator/ | ✅ |
| 26.12 | сб | рилс | fee-compare-reel | Комиссии бирж на одной сделке → /exchanges/ | неделя 2 |
| 27.12 | вс | пост | liquidation-myth | Плечо двигает цену ликвидации → /tools/liquidation-calculator/ | неделя 2 |
| 29.12 | вт | карусель | tax-year-end | 4 вещи перед концом налогового года → /crypto-tax-report/ | неделя 2 |
| 31.12 | чт | пост | recap-tools | Что нового на сайте за декабрь → / | неделя 2 |
| 02.01 | сб | рилс | simulator-reel | Как торговать на симуляторе за 30 секунд → /crypto-trading-simulator/ | неделя 3 |
| 03.01 | вс | пост | staking-apy-vs-apr | APR и APY: разница → /tools/staking-rewards-calculator/ | неделя 3 |
| 05.01 | вт | карусель | wallet-safety | Как не попасть на фейковый кошелёк → /guides/ (безопасность) | неделя 3 |
| 07.01 | чт | пост | impermanent-loss | Импермантная потеря на примере → /tools/impermanent-loss-calculator/ | неделя 3 |
| 09.01 | сб | рилс | dca-reel | DCA в 3 слайда → /tools/dca-calculator/ | неделя 4 |
| 10.01 | вс | пост | position-size | Размер позиции от риска → /tools/position-size-calculator/ | неделя 4 |
| 12.01 | вт | карусель | grid-vs-hold | Сетка против холда → /grid-trading-backtest/ | неделя 4 |
| 15.01 | чт | пост | glossary-term | Термин недели → /glossary/ | неделя 4 |

Если новая функция на сайте выходит в эти дни — она идёт вне очереди (правило «Новости проекта»), остальное сдвигается.

## Ежедневный пост по экономическому календарю (решение владельца 18.12.2026)
После релиза календаря событий (задача CRM 0mxss6drc4, срок 30.12): ежедневная публикация «события дня» в дополнение к 4/нед
или с переходом на ежедневный ритм. Только данные первоисточников с названием источника на слайде, время ET+UTC, ссылка на
/economic-calendar/ с UTM `utm_source=instagram&utm_medium=social`. В момент релиза обновить `thecryptotools-ig-autopost`.
