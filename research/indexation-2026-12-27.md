# Индексация thecryptotools.com, разбор 27.12.2026

Источник: таблица `url_inspection` (GSC URL Inspection, 349 проверенных адресов, последняя проверка каждого). Не индексировано: 83 Google не знает + 54 просканированы без индексации.

## Разбивка по типам страниц

| Тип | Проверено | Неизвестны Google | Просканированы, не в индексе |
|---|---|---|---|
| coin×tool (`/coins/<монета>/<инструмент>/`) | 101 | 25 | 18 |
| `/investment-calculator/<монета>/` | 59 | 45 | 2 |
| гайды | 42 | 9 | 4 |
| инструменты `/tools/` | 38 | 3 | 7 |
| хабы монет | 19 | 0 | 1 |

## Проверка технических причин (прод, 27.12)

Для всех непроиндексированных адресов (кроме investment-calculator и dca, которые 25.12 получили noindex осознанно) проверил canonical, meta robots, наличие в sitemap и внутренние ссылки.
- canonical: у всех сам на себя, с завершающим слэшем.
- robots: index (у 9 coin×tool `/profit-calculator/` noindex,follow по решению 11.11: celestia, ethena, immutable, injective, ondo, pendle, pudgy-penguins, thorchain, virtuals-protocol).
- sitemap: все остальные есть в sitemap.xml.
- внутренние ссылки: девять гайдов, которых Google не знает, есть на хабе `/guides/` и на 3–23 других страницах каждый.
- Вывод: технической причины нет (не sitemap, не canonical, не ссылки). Причина та же, что в диагнозе 11.11: низкий авторитет домена и бюджет обхода на шаблонных близнецах. Новые гайды (`best-*`, `crypto-wallet-security` и др.) просто ещё не обошли; запрос индексации по лимиту 2 URL в день.

## Что исправлено 25–27.12

- 70 страниц `/investment-calculator/<монета>/` и 37 `/dca/<стратегия>/`: noindex,follow и вынесены из sitemap (показов за 90 дней: 1 Google, 3 Bing). Это убирает из «неизвестных» 45 адресов.

## Предложение по прореживанию (только список, не применено)

coin×tool, которых Google не знает или не индексирует, по инструментам. Предлагаю не трогать до замера эффекта от 25.12 (смотреть GSC «Страницы» через 2–3 недели); если эффекта нет, следующий шаг: noindex,follow у демандлесс-комбинаций по списку ниже, оставив монеты с показами в Bing (106 страниц, 42 клика/90д).

- `profit-calculator` (35): arbitrum (crawled-not-indexed), artificial-superintelligence-alliance (crawled-not-indexed), bittensor (crawled-not-indexed), bnb (crawled-not-indexed), celestia (unknown), chainlink (crawled-not-indexed), cronos (unknown), curve (unknown), decentraland (unknown), dogwifhat (crawled-not-indexed), ethena (unknown), ethereum-classic (crawled-not-indexed), filecoin (unknown), hyperliquid (unknown), immutable (unknown), injective (unknown), lido (crawled-not-indexed), litecoin (unknown), mantle (unknown), ondo (unknown), optimism (crawled-not-indexed), pendle (unknown), pepe (unknown), pudgy-penguins (unknown), pyth (crawled-not-indexed), render (unknown), sei (crawled-not-indexed), shiba-inu (crawled-not-indexed), sky (unknown), the-graph (unknown), thorchain (unknown), tron (unknown), virtuals-protocol (unknown), worldcoin (unknown), xrp (crawled-not-indexed)
- `liquidation-calculator` (4): aptos (crawled-not-indexed), bittorrent (unknown), dogwifhat (crawled-not-indexed), zcash (crawled-not-indexed)
- `dca-calculator` (3): bittorrent (crawled-not-indexed), near (crawled-not-indexed), stacks (crawled-not-indexed)
- `market-cap-calculator` (3): bittorrent (unknown), decentraland (crawled-not-indexed), the-graph (crawled-not-indexed)
- `average-price-calculator` (2): bittorrent (unknown), uniswap (crawled-not-indexed)
- `staking-calculator` (1): ethereum (crawled-not-indexed)
