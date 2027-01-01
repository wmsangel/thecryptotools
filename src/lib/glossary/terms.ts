/**
 * ============================================================================
 * Crypto glossary — config-driven. One object per term.
 * ============================================================================
 * Rendered as a single hub page (/glossary) grouped by category, each term with
 * an anchor (#slug) and links into the tools / guides / data pages that term
 * relates to. The glossary exists to (a) rank for "what is X" queries and (b)
 * be a dense internal-linking hub that feeds our calculators and guides — so
 * every definition that has a matching tool or guide links to it.
 *
 * `short` is a one-sentence definition (used for the snippet and the term list).
 * `body` expands it to 2–3 plain sentences. Links in `body` use inline markdown
 * ([label](/path)) rendered by renderInline. `links` are the curated cards shown
 * under the term.
 */

export type GlossaryCategory = "trading" | "defi" | "market" | "wallets" | "metrics";

export interface GlossaryLink {
  label: string;
  href: string;
}

export interface GlossaryTerm {
  slug: string;
  term: string;
  /** Other spellings/abbreviations, for on-page search + keywords. */
  aliases?: string[];
  category: GlossaryCategory;
  short: string;
  body: string;
  links?: GlossaryLink[];
  /** Long form for terms that have one: sections with a worked example, then FAQ. */
  sections?: { h2: string; paragraphs: string[]; table?: { head: string[]; rows: string[][] } }[];
  faq?: { q: string; a: string }[];
  /** ISO date of the last substantive edit, printed on the page. */
  updatedAt?: string;
}

export const GLOSSARY_CATEGORIES: { id: GlossaryCategory; title: string; blurb: string }[] = [
  { id: "trading", title: "Trading", blurb: "Orders, leverage and the mechanics of a trade." },
  { id: "metrics", title: "Metrics & analysis", blurb: "The numbers used to size risk and read performance." },
  { id: "market", title: "Market & valuation", blurb: "How a coin is priced and what moves the whole market." },
  { id: "defi", title: "DeFi & earning", blurb: "Staking, yield and the ways crypto pays you." },
  { id: "wallets", title: "Wallets & security", blurb: "Where coins live and how they get lost." },
];

export const glossaryTerms: GlossaryTerm[] = [
  // ---- Trading ----
  {
    slug: "market-order",
    term: "Market order",
    category: "trading",
    short: "An order that fills immediately at the best available price.",
    body: "A market order prioritises speed over price: it takes whatever the order book offers right now, so it always fills but pays the taker fee and can slip on thin pairs. Use it on deep markets where the spread is tiny.",
    links: [{ label: "Order types explained", href: "/guides/crypto-order-types-explained" }, { label: "Trading fee calculator", href: "/tools/trading-fee-calculator" }],
  },
  {
    slug: "limit-order",
    term: "Limit order",
    category: "trading",
    short: "An order that fills only at your chosen price or better.",
    body: "A limit order rests on the book until the market reaches your price, giving you price control and usually the cheaper maker fee — at the cost of maybe never filling. It's the safe choice on thin altcoins where a market order would walk the book.",
    links: [{ label: "Order types explained", href: "/guides/crypto-order-types-explained" }],
  },
  {
    slug: "stop-loss",
    term: "Stop-loss",
    aliases: ["stop loss", "stop order"],
    category: "trading",
    short: "A trigger that sells once price falls to a set level, to cap a loss.",
    body: "A stop-loss is not an order on the book — it's a trigger that fires an order when price hits your stop. A plain stop-loss sends a market order (guaranteed exit, uncertain price); a stop-limit sends a limit order (capped price, but it may not fill in a fast drop).",
    links: [{ label: "Stop-loss / take-profit calculator", href: "/tools/stop-loss-take-profit-calculator" }, { label: "Risk/reward & stop-loss", href: "/guides/risk-reward-and-stop-loss" }],
  },
  {
    slug: "take-profit",
    term: "Take-profit",
    aliases: ["take profit", "tp"],
    category: "trading",
    short: "A trigger that closes a position once price reaches a profit target.",
    body: "The mirror image of a stop-loss: it banks a gain automatically instead of letting a winner round-trip back. Many traders scale out with a ladder of take-profits rather than one, selling portions at rising targets.",
    links: [{ label: "Take-profit ladder calculator", href: "/tools/take-profit-ladder-calculator" }],
  },
  {
    slug: "leverage",
    term: "Leverage",
    category: "trading",
    short: "Borrowed funds that multiply both your gains and your losses.",
    body: "Trading at 10× means a 10% move against you wipes out your margin and triggers liquidation. Leverage doesn't change a trade's expected value — it compresses the distance to being forced out, which is why most accounts that blow up used it.",
    links: [{ label: "Leverage explained", href: "/guides/understanding-crypto-leverage" }, { label: "Liquidation calculator", href: "/tools/liquidation-calculator" }],
  },
  {
    slug: "liquidation",
    term: "Liquidation",
    category: "trading",
    short: "The forced closure of a leveraged position when margin runs out.",
    body: "When a leveraged position moves far enough against you that your collateral can no longer cover the loss, the exchange closes it automatically at the liquidation price — usually with a fee. Knowing that price before you enter is the whole point of position sizing.",
    links: [{ label: "Liquidation price calculator", href: "/tools/liquidation-calculator" }, { label: "How liquidation price works", href: "/guides/how-to-calculate-liquidation-price" }],
  },
  {
    slug: "funding-rate",
    term: "Funding rate",
    category: "trading",
    short: "Periodic payments between longs and shorts that keep perpetual futures near spot.",
    body: "Perpetual futures have no expiry, so a funding rate is paid every few hours from one side to the other to tether the contract price to spot. Positive funding means longs pay shorts (a crowded-long market); it's a real, recurring cost of holding a position.",
    links: [{ label: "Funding rates explained", href: "/guides/perpetual-funding-rates-explained" }],
  },
  {
    slug: "dca",
    term: "Dollar-cost averaging (DCA)",
    aliases: ["dollar cost averaging", "dca"],
    category: "trading",
    short: "Buying a fixed amount on a schedule instead of timing the market.",
    body: "DCA spreads purchases over time so your average entry smooths out volatility and you never bet everything on one price. It trades the chance of a perfect entry for the discipline of never needing one.",
    links: [{ label: "DCA calculator", href: "/tools/dca-calculator" }, { label: "Dollar-cost averaging, explained", href: "/guides/dollar-cost-averaging-crypto" }, { label: "Live DCA strategy lab", href: "/dca" }],
  },
  {
    slug: "grid-trading",
    term: "Grid trading",
    category: "trading",
    short: "An automated strategy that buys dips and sells rallies across a price range.",
    body: "A grid bot places a ladder of buy and sell orders at set intervals, profiting from oscillation within a range. It prints in choppy, sideways markets and bleeds in a sustained trend — the risk lives in the open drawdown, not the win rate.",
    links: [{ label: "Grid trading explained", href: "/guides/grid-trading-explained" }, { label: "Grid calculator", href: "/tools/grid-calculator" }],
  },
  {
    slug: "maker-taker",
    term: "Maker vs taker fee",
    aliases: ["maker fee", "taker fee"],
    category: "trading",
    short: "The lower fee for adding liquidity (maker) vs the higher one for removing it (taker).",
    body: "You pay the maker fee when your limit order rests on the book and adds liquidity, and the taker fee when your order fills immediately and removes it. Over many trades the gap compounds, which is why a post-only flag exists.",
    links: [{ label: "Trading fees explained", href: "/guides/crypto-trading-fees-explained" }, { label: "Trading fee calculator", href: "/tools/trading-fee-calculator" }],
  },

  // ---- Metrics & analysis ----
  {
    slug: "roi",
    term: "ROI (return on investment)",
    aliases: ["return on investment", "roi"],
    category: "metrics",
    short: "Profit as a percentage of what you put in.",
    body: "ROI is profit divided by cost, expressed as a percent — the simplest way to compare outcomes of different sizes. It says nothing about time or risk taken, so a 50% ROI over a day and over five years are very different things.",
    links: [{ label: "Profit calculator", href: "/tools/profit-calculator" }],
  },
  {
    slug: "apr-apy",
    term: "APR vs APY",
    aliases: ["apr", "apy", "annual percentage yield"],
    category: "metrics",
    short: "Simple annual rate (APR) vs the compounded one (APY).",
    body: "APR is the flat yearly rate; APY folds in compounding, so it's higher the more often rewards are reinvested. Yield products quote whichever looks bigger, so always check which one you're being shown.",
    links: [{ label: "APR vs APY, explained", href: "/guides/apr-vs-apy-crypto" }, { label: "Compound interest calculator", href: "/tools/compound-interest-calculator" }],
  },
  {
    slug: "drawdown",
    term: "Drawdown",
    category: "metrics",
    short: "How far an asset or account has fallen from its peak.",
    body: "Maximum drawdown is the deepest peak-to-trough fall over a period — the single best measure of how much pain a strategy puts you through. Crypto's majors have spent much of their history more than 50% below their highs.",
    links: [{ label: "Crypto drawdown study", href: "/research/crypto-drawdowns" }, { label: "Max drawdown calculator", href: "/tools/max-drawdown-calculator" }],
  },
  {
    slug: "volatility",
    term: "Volatility",
    category: "metrics",
    short: "How sharply a price swings around its average.",
    body: "Higher volatility means bigger moves in both directions and a wider range of outcomes. It's the raw material of trading opportunity and of risk — the same number that makes a grid profitable can also deepen a drawdown.",
    links: [{ label: "Portfolio volatility calculator", href: "/tools/portfolio-volatility-calculator" }],
  },
  {
    slug: "sharpe-ratio",
    term: "Sharpe ratio",
    category: "metrics",
    short: "Return earned per unit of risk (volatility) taken.",
    body: "The Sharpe ratio divides excess return by volatility, so a higher number means you were paid more for the risk you carried. The Sortino ratio refines it by counting only downside volatility, which is what most people actually fear.",
    links: [{ label: "Understanding the Sharpe ratio", href: "/guides/understanding-sharpe-ratio" }, { label: "Sortino vs Sharpe", href: "/guides/sortino-vs-sharpe-ratio" }],
  },
  {
    slug: "win-rate",
    term: "Win rate",
    aliases: ["winrate"],
    category: "metrics",
    short: "The share of trades that closed in profit.",
    body: "Win rate alone is misleading: a strategy can win 90% of the time and still lose money if the losers are large. Read it alongside the average win/loss and the break-even win rate your risk/reward actually requires.",
    links: [{ label: "Win rate calculator", href: "/tools/win-rate-calculator" }],
  },
  {
    slug: "correlation",
    term: "Correlation",
    category: "metrics",
    short: "How closely two assets move together, from −1 to +1.",
    body: "A correlation near +1 means two coins rise and fall in lockstep, so holding both adds little diversification. Most large crypto assets are highly correlated to Bitcoin, which is why a portfolio of ten alts can still move as one.",
    links: [{ label: "Crypto correlation study", href: "/research/crypto-correlation" }, { label: "Correlation tool", href: "/portfolio/correlation" }],
  },

  // ---- Market & valuation ----
  {
    slug: "market-cap",
    term: "Market capitalisation",
    aliases: ["market cap", "marketcap"],
    category: "market",
    short: "The live price multiplied by the circulating supply.",
    body: "Market cap is the market's total valuation of a coin, and it's why a low per-coin price doesn't mean \"cheap\" — a $0.01 coin with a trillion in supply is larger than a $100 coin with a million. It's the right lens for comparing sizes, not the sticker price.",
    links: [{ label: "Market cap calculator", href: "/tools/market-cap-calculator" }, { label: "Market cap, explained", href: "/guides/crypto-market-cap-explained" }],
  },
  {
    slug: "fdv",
    term: "Fully diluted valuation (FDV)",
    aliases: ["fdv", "fully diluted valuation"],
    category: "market",
    short: "Market cap if every token that will ever exist were already circulating.",
    body: "FDV prices the entire maximum supply at today's price, including tokens still locked or unissued. A large gap between FDV and market cap is a warning: a lot of future supply is waiting to dilute holders.",
    links: [{ label: "Market cap calculator (incl. FDV)", href: "/tools/market-cap-calculator" }, { label: "Token unlocks & vesting", href: "/guides/token-unlocks-and-vesting" }],
  },
  {
    slug: "circulating-supply",
    term: "Circulating supply",
    category: "market",
    short: "The number of coins currently available and trading.",
    body: "Circulating supply excludes locked, reserved or unissued tokens, and it's the figure used to compute market cap. Watching how it grows — through mining, staking rewards or unlocks — tells you how much dilution is underway.",
    links: [{ label: "Token unlocks tracker", href: "/unlocks" }],
  },
  {
    slug: "halving",
    term: "Halving",
    category: "market",
    short: "The scheduled 50% cut in a coin's block reward, roughly every four years for Bitcoin.",
    body: "A halving cuts new issuance in half, so the flow of fresh supply drops and scarcity rises. It's the engine behind Bitcoin's four-year cycle narrative and the stock-to-flow model.",
    links: [{ label: "Bitcoin halving explained", href: "/guides/bitcoin-halving-explained" }, { label: "Halving countdown", href: "/tools/bitcoin-halving-countdown" }, { label: "Stock-to-flow model", href: "/bitcoin-stock-to-flow" }],
  },
  {
    slug: "stablecoin",
    term: "Stablecoin",
    category: "market",
    short: "A crypto token designed to hold a steady value, usually $1.",
    body: "Stablecoins like USDT and USDC aim to stay pegged to a fiat currency, acting as the cash leg of crypto trading and a refuge from volatility. The peg holds only as well as the reserves or mechanism behind it — not all are equally safe.",
    links: [{ label: "Stablecoins explained", href: "/guides/stablecoins-explained" }],
  },
  {
    slug: "fear-greed-index",
    term: "Fear & Greed Index",
    category: "market",
    short: "A 0–100 gauge of overall crypto market sentiment.",
    body: "Low readings mean Extreme Fear (the crowd is selling and may have oversold); high readings mean Extreme Greed (the market may be overheated). Most use it as a contrarian signal — it measures mood, not value.",
    links: [{ label: "Live Fear & Greed Index", href: "/fear-and-greed-index" }],
  },

  // ---- DeFi & earning ----
  {
    slug: "staking",
    term: "Staking",
    category: "defi",
    short: "Locking coins to help secure a proof-of-stake network in exchange for rewards.",
    body: "Staking earns a yield for committing your coins to validate transactions, but it can carry a lock-up and, for some assets, slashing risk. The headline APR is before the token's own inflation and any fees a provider takes.",
    links: [{ label: "What is staking", href: "/guides/what-is-crypto-staking" }, { label: "Staking rewards calculator", href: "/tools/staking-rewards-calculator" }],
  },
  {
    slug: "liquid-staking",
    term: "Liquid staking",
    category: "defi",
    short: "Staking that gives you a tradable token representing your staked position.",
    body: "Instead of locking coins away, liquid staking issues a derivative (like stETH) you can trade or use in DeFi while still earning staking rewards. It adds flexibility but also a layer of smart-contract and peg risk.",
    links: [{ label: "Liquid staking explained", href: "/guides/liquid-staking-explained" }],
  },
  {
    slug: "impermanent-loss",
    term: "Impermanent loss",
    category: "defi",
    short: "The loss a liquidity provider takes versus simply holding the two assets.",
    body: "When you supply a trading pair to a liquidity pool and the prices diverge, you end up with more of the falling asset and less of the rising one — worth less than if you'd just held. It only becomes permanent when you withdraw.",
    links: [{ label: "Impermanent loss explained", href: "/guides/understanding-impermanent-loss" }, { label: "Impermanent loss calculator", href: "/tools/impermanent-loss-calculator" }],
  },
  {
    slug: "airdrop",
    term: "Airdrop",
    category: "defi",
    short: "A free distribution of tokens to wallets, usually to reward early users.",
    body: "Projects airdrop tokens to decentralise ownership and reward genuine early activity. The valuable ones are retroactive — you qualify by really using a protocol before it has a token — and \"claim\" scams are the most common way people lose funds chasing them.",
    links: [{ label: "Crypto airdrops explained", href: "/guides/crypto-airdrops-explained" }, { label: "Airdrop value calculator", href: "/tools/crypto-airdrop-calculator" }],
  },

  // ---- Wallets & security ----
  {
    slug: "seed-phrase",
    term: "Seed phrase",
    aliases: ["recovery phrase", "mnemonic"],
    category: "wallets",
    short: "The 12–24 words that back up and fully control a wallet.",
    body: "The seed phrase is the wallet — anyone who has it can take the funds, and no one can help you if you lose it. Write it by hand, store it offline (ideally on metal), and never type it into a website or app that asks you to \"validate\" or \"restore\".",
    links: [{ label: "How to store a seed phrase", href: "/guides/how-to-store-a-seed-phrase" }, { label: "Wallet security guide", href: "/guides/crypto-wallet-security" }],
  },
  {
    slug: "cold-hot-wallet",
    term: "Cold vs hot wallet",
    aliases: ["cold wallet", "hot wallet", "hardware wallet"],
    category: "wallets",
    short: "Offline key storage (cold) vs an internet-connected app (hot).",
    body: "A hot wallet — a phone or browser app — is convenient for small, active balances but exposed if your device is compromised. A cold wallet keeps keys offline on a hardware device and is where savings belong.",
    links: [{ label: "Hot vs cold wallet", href: "/guides/hot-wallet-vs-cold-wallet" }, { label: "Best hardware wallets", href: "/guides/best-crypto-hardware-wallets" }],
  },
  {
    slug: "gas-fee",
    term: "Gas fee",
    category: "wallets",
    short: "The network fee paid to process an on-chain transaction.",
    body: "Gas pays the validators who include your transaction in a block, and it rises with network demand — on Ethereum a simple transfer can cost cents or dollars depending on congestion. It's separate from any exchange trading fee.",
    links: [{ label: "Gas fee calculator", href: "/tools/gas-fee-calculator" }],
  },
  {
    slug: "wallet-drainer",
    term: "Wallet drainer / approval scam",
    aliases: ["approval scam", "wallet drainer"],
    category: "wallets",
    short: "A malicious signature that authorises a contract to empty your wallet.",
    body: "Instead of stealing a password, drainers trick you into signing a token approval or transaction that lets an attacker move your assets later. It's the fastest-growing theft method — read what you sign, and revoke old approvals.",
    links: [{ label: "Wallet drainers & approval scams", href: "/guides/wallet-drainers-and-approval-scams" }, { label: "How to avoid crypto scams", href: "/guides/how-to-avoid-crypto-scams" }],
  },

  // ---- Batch 2026-11-01 ----
  {
    slug: "slippage",
    term: "Slippage",
    category: "trading",
    short: "The gap between the price you expect and the price your order actually fills at.",
    body: "Slippage happens when the market moves before your order fills, or the order book is too thin to fill it all at one price, so part fills worse. Market orders on low-liquidity pairs slip the most; a limit order caps the price you'll accept but may not fully fill.",
    links: [{ label: "Trade cost calculator", href: "/tools/trade-cost-calculator" }, { label: "Order types explained", href: "/guides/crypto-order-types-explained" }, { label: "Order book", href: "/glossary/order-book" }],
    updatedAt: "2026-12-30",
    sections: [
      {
        h2: "Slippage formula",
        paragraphs: [
          "For a buy: (average fill price − expected price) ÷ expected price × 100. For a sell, swap the two prices, so that a worse fill is a positive number in both cases. The expected price is the best quote on screen when you sent the order.",
        ],
      },
      {
        h2: "Worked example: a market buy that walks the book",
        paragraphs: [
          "Round numbers chosen to show the arithmetic, not a real market. You want to buy 2 units. The best ask is $100.00, but only 0.5 units are offered there, so the order takes the next levels too.",
        ],
        table: {
          head: ["Price level", "Units filled", "Cost"],
          rows: [["$100.00", "0.5", "$50.00"], ["$100.20", "0.5", "$50.10"], ["$100.50", "1.0", "$100.50"], ["Total", "2.0", "$200.60"]],
        },
      },
      {
        h2: "What the example costs",
        paragraphs: [
          "The average fill is $200.60 ÷ 2 = $100.30, so slippage is $0.30 per unit, or 0.30%: $0.60 more than the screen price suggested. Selling back through a similar book loses about as much again, before any exchange fee.",
          "Put your own figures into the [trade cost calculator](/tools/trade-cost-calculator) to see slippage next to fees and spread.",
        ],
      },
      {
        h2: "How to reduce slippage",
        paragraphs: [
          "Use a limit order when the price matters more than being filled. Check the depth of the [order book](/glossary/order-book) against your order size, split a large order into parts, and prefer the more liquid pair or venue. On a decentralised exchange, set a slippage tolerance: the trade reverts if the price moves past it.",
        ],
      },
    ],
    faq: [
      { q: "Can slippage be positive?", a: "Yes. If the price moves in your favour between sending and filling, the average fill is better than expected and the formula gives a negative cost." },
      { q: "Is slippage the same as the spread?", a: "No. The spread is the gap between the best bid and best ask before you trade. Slippage is how far your own fill lands from the price you expected." },
      { q: "Do limit orders have slippage?", a: "A limit order never fills at a worse price than its limit. The risk moves to not being filled, or being filled only in part." },
    ],
  },
  {
    slug: "order-book",
    term: "Order book",
    aliases: ["orderbook", "bid-ask spread"],
    category: "trading",
    short: "The live list of buy and sell orders waiting at each price.",
    body: "The order book stacks bids (buyers) below the current price and asks (sellers) above it; the gap between the best bid and best ask is the spread. A deep book absorbs large orders with little slippage; a thin one lets a single order walk the price.",
    links: [{ label: "Trade cost calculator", href: "/tools/trade-cost-calculator" }, { label: "Slippage", href: "/glossary/slippage" }, { label: "Order types explained", href: "/guides/crypto-order-types-explained" }],
    updatedAt: "2027-01-01",
    sections: [
      {
        h2: "How to read an order book",
        paragraphs: [
          "Bids are offers to buy, asks are offers to sell. The highest bid and the lowest ask are the best prices available right now, and the gap between them is the spread. The mid price is halfway between the two: (best bid + best ask) ÷ 2. To compare pairs with different prices, express the spread as a share of the mid price: (best ask − best bid) ÷ mid price × 100.",
          "Public feeds usually add all orders at one price into a single level. [Coinbase Exchange's order book documentation](https://docs.cdp.coinbase.com/api-reference/exchange-api/rest-api/products/get-product-book) (checked 1 January 2027), for example, offers the best bid and ask only, an aggregated book and a non-aggregated one.",
        ],
      },
      {
        h2: "Worked example: spread and depth",
        paragraphs: [
          "Round numbers chosen to show the arithmetic, not a real market. Total units is the running sum from the best price outward, which traders call depth.",
        ],
        table: {
          head: ["Side", "Price", "Units", "Total units"],
          rows: [
            ["Ask 3", "$100.50", "1.0", "2.0"],
            ["Ask 2", "$100.20", "0.5", "1.0"],
            ["Ask 1 (best)", "$100.00", "0.5", "0.5"],
            ["Bid 1 (best)", "$99.80", "0.8", "0.8"],
            ["Bid 2", "$99.60", "1.2", "2.0"],
            ["Bid 3", "$99.30", "2.0", "4.0"],
          ],
        },
      },
      {
        h2: "What the book says about your trade",
        paragraphs: [
          "The spread is $100.00 − $99.80 = $0.20, the mid price is $99.90, and the spread is 0.20% of it.",
          "A market buy of 2 units takes all three ask levels and costs $200.60, an average of $100.30. A market sell of 2 units takes two bid levels: 0.8 × $99.80 + 1.2 × $99.60 = $199.36, an average of $99.68. Buying and selling back at once would lose $1.24, about 0.62% of the purchase, before any fee. A small order pays mostly the spread; a larger one also pays [slippage](/glossary/slippage).",
        ],
      },
      {
        h2: "What an order book does not show",
        paragraphs: [
          "It is a snapshot. Orders can be cancelled before yours arrives, so visible depth is not a promise. Some venues allow orders that show only part of their size. Automated market makers on decentralised exchanges price trades from a liquidity pool and have no order book of this kind.",
        ],
      },
    ],
    faq: [
      { q: "What does a wide spread mean?", a: "Few orders compete near the current price, so entering and leaving a position costs more. It is common on thinly traded pairs." },
      { q: "What is a buy wall or a sell wall?", a: "An unusually large order, or group of orders, at one price. It can be cancelled at any moment, so it does not guarantee that the price will stop there." },
      { q: "Does a limit order appear in the order book?", a: "Usually yes, if it does not fill immediately: it rests at its price until it is matched or cancelled. A market order takes resting orders and does not wait in the book." },
    ],
  },
  {
    slug: "perpetual-futures",
    term: "Perpetual futures",
    aliases: ["perps", "perpetual swap", "perp"],
    category: "trading",
    short: "A futures contract with no expiry, kept near the spot price by a funding rate.",
    body: "A perpetual (or \"perp\") lets you hold a leveraged long or short indefinitely. Instead of expiring, it uses a periodic funding payment between longs and shorts to tether its price to spot. It's the most-traded crypto derivative — and a fast way to get liquidated.",
    links: [{ label: "Funding rates explained", href: "/guides/perpetual-funding-rates-explained" }, { label: "Liquidation calculator", href: "/tools/liquidation-calculator" }],
  },
  {
    slug: "pnl",
    term: "PnL (profit & loss)",
    aliases: ["pnl", "unrealized pnl", "realized pnl", "profit and loss"],
    category: "metrics",
    short: "How much a position has made or lost — on paper (unrealized) or booked (realized).",
    body: "Unrealized PnL is the gain or loss on a position you still hold, moving with every price tick; realized PnL is locked in the moment you close. Only realized PnL is actual money — and in most countries it's the point a taxable event occurs.",
    links: [{ label: "Profit calculator", href: "/tools/profit-calculator" }, { label: "How crypto is taxed", href: "/guides/crypto-taxes-explained" }],
  },
  {
    slug: "all-time-high",
    term: "All-time high (ATH)",
    aliases: ["ath", "all-time low", "atl"],
    category: "market",
    short: "The highest price an asset has ever traded at; its mirror is the all-time low (ATL).",
    body: "An ATH is the record peak price since a coin launched. It works as both psychology and reference — \"down 60% from ATH\" frames how far something has fallen. A new ATH often draws fresh attention, but a high price on its own says nothing about value.",
    links: [{ label: "Market cap", href: "/glossary/market-cap" }],
  },
  {
    slug: "tokenomics",
    term: "Tokenomics",
    category: "market",
    short: "The economic design of a token — its supply, issuance, distribution and utility.",
    body: "Tokenomics covers how many tokens exist and ever will, how fast new ones unlock (emission/inflation), who holds them, and what the token is actually used for. Weak tokenomics — heavy unlocks, concentrated holders, no real demand — sinks projects regardless of the tech.",
    links: [{ label: "Circulating supply", href: "/glossary/circulating-supply" }, { label: "Fully diluted valuation", href: "/glossary/fdv" }, { label: "Token unlock calendar", href: "/unlocks" }],
  },
  {
    slug: "token-burn",
    term: "Token burn",
    aliases: ["burn", "coin burn"],
    category: "market",
    short: "Permanently removing tokens from circulation by sending them to an unspendable address.",
    body: "A burn destroys tokens by locking them in an address nobody holds the keys to, cutting circulating supply for good. Projects burn to signal scarcity or to offset new issuance; whether it lifts the price depends on demand, not the burn alone.",
    links: [{ label: "Circulating supply", href: "/glossary/circulating-supply" }],
  },
  {
    slug: "tvl",
    term: "Total value locked (TVL)",
    aliases: ["tvl", "total value locked"],
    category: "defi",
    short: "The total value of assets deposited in a DeFi protocol.",
    body: "TVL sums every coin users have staked, lent or pooled in a protocol, usually priced in dollars. It's the standard yardstick for a DeFi platform's size — though it swings with token prices, and can be inflated by the same assets being counted across layered protocols.",
    links: [{ label: "Staking", href: "/glossary/staking" }, { label: "Yield farming", href: "/glossary/yield-farming" }],
  },
  {
    slug: "liquidity-pool",
    term: "Liquidity pool",
    aliases: ["lp", "amm pool"],
    category: "defi",
    short: "A smart-contract pool of tokens that a decentralised exchange trades against automatically.",
    body: "Instead of matching individual buyers and sellers, an AMM trades against a pool funded by liquidity providers, who earn a share of the trading fees. Providers take on impermanent loss when the pooled tokens' prices diverge.",
    links: [{ label: "Impermanent loss", href: "/glossary/impermanent-loss" }, { label: "Impermanent loss guide", href: "/guides/understanding-impermanent-loss" }],
  },
  {
    slug: "yield-farming",
    term: "Yield farming",
    aliases: ["liquidity mining"],
    category: "defi",
    short: "Moving crypto between DeFi protocols to chase the highest return.",
    body: "Yield farmers supply liquidity, lend or stake to earn trading fees plus token incentives, often hopping between protocols as rewards shift. Advertised APYs can be huge and short-lived, and carry smart-contract, de-peg and impermanent-loss risk on top of price risk.",
    links: [{ label: "Yield farming APY calculator", href: "/tools/yield-farming-apy-calculator" }, { label: "APR vs APY", href: "/glossary/apr-apy" }],
  },
  {
    slug: "private-key",
    term: "Private key",
    aliases: ["public key", "private keys"],
    category: "wallets",
    short: "The secret number that controls a wallet and signs its transactions.",
    body: "A private key proves ownership of the coins at its address: whoever holds it can move the funds, and there is no reset. Your seed phrase is just a human-readable backup of it. Never type a private key into a website — that is handing over the wallet.",
    links: [{ label: "Seed phrase", href: "/glossary/seed-phrase" }, { label: "Wallets explained", href: "/guides/crypto-wallets-explained" }],
  },
];
