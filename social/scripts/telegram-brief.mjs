/**
 * Публикует утренний или вечерний выпуск (social/out/brief-<date>[-evening].*) в публичный
 * Telegram-канал проекта: картинка-сводка + отформатированный текст (HTML), без хэштегов.
 *
 * Конфиг social/.telegram.json (не в git): bot_token (общий сетевой бот) и channel_id —
 * @username публичного канала или числовой id. Нужен бот-администратор канала с правом
 * публикации. Без channel_id скрипт ничего не шлёт и выходит с кодом 2: личный chat_id
 * владельца для публикаций НЕ используется.
 *
 * Запуск: node social/scripts/telegram-brief.mjs [morning|evening] [YYYY-MM-DD]
 * Дедуп: social/tg-posted.json, ключ brief-<date>-<ed>. Токен нигде не печатается.
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname, basename } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const ed = process.argv[2] === "evening" ? "evening" : "morning";
const day = process.argv[3] || new Date(Date.now() + 6 * 3600e3).toISOString().slice(0, 10); // Бишкек
const stem = join(ROOT, "out", `brief-${day}${ed === "evening" ? "-evening" : ""}`);
const JOURNAL = join(ROOT, "tg-posted.json");
const key = `brief-${day}-${ed}`;

let cfg = {};
try { cfg = JSON.parse(readFileSync(join(ROOT, ".telegram.json"), "utf8")); } catch {}
const bot = process.env.TG_BOT_TOKEN || cfg.bot_token;
const channel = process.env.TG_CHANNEL_ID || cfg.channel_id;
if (!bot || !channel) { console.error("no channel_id (public channel) or bot_token in social/.telegram.json"); process.exit(2); }
for (const f of [`${stem}.json`, `${stem}.png`]) if (!existsSync(f)) { console.error("missing", basename(f)); process.exit(1); }
const journal = existsSync(JOURNAL) ? JSON.parse(readFileSync(JOURNAL, "utf8")) : {};
if (journal[key]) { console.log("already posted", key); process.exit(0); }

const { data, missing, snapshotUtc } = JSON.parse(readFileSync(`${stem}.json`, "utf8"));
if (!data.crypto && !data.calendar) { console.error("not enough data", missing); process.exit(1); }

const utm = (p) => `https://thecryptotools.com${p}?utm_source=telegram&utm_medium=social&utm_campaign=brief-${ed}`;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const sgn = (v) => `${v >= 0 ? "+" : "−"}${Math.abs(v).toFixed(1)}%`;
const nice = (iso) => new Date(iso + "T12:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

const out = [];
out.push(`<b>${ed === "evening" ? "🌙 Evening wrap" : "☀️ Morning brief"} · ${nice(day)}</b>\nPrices as of ${(snapshotUtc || "").slice(11, 16)} UTC`);
if (data.crypto) {
  const l = ["<b>📈 Markets</b>"];
  for (const [k, v] of Object.entries(data.crypto)) l.push(`${k}  <b>$${Math.round(v.price).toLocaleString("en-US")}</b>  ${sgn(v.d1)} 24h${ed === "evening" ? "" : `, ${sgn(v.d7)} 7d`}`);
  if (data.fng) l.push(`Fear &amp; Greed  <b>${data.fng.value}</b> ${esc(data.fng.label)} (yesterday ${data.fng.prev})`);
  if (data.us10y) l.push(`US 10Y  <b>${data.us10y.value.toFixed(2)}%</b>`);
  if (data.eurusd) l.push(`EUR/USD  <b>${data.eurusd.value.toFixed(4)}</b> (ECB reference)`);
  out.push(l.join("\n"));
}
const cal = data.calendar?.events || [];
const today = cal.filter((e) => e.date === day);
const ahead = cal.filter((e) => e.date > day).slice(0, 4);
const extra = (data.extra || []).filter((e) => e.date === day && !e.minor);
if (today.length || extra.length || ahead.length) {
  const l = ["<b>🗓 Calendar</b>"];
  for (const e of today) l.push(`Today, ${esc(e.time)}: <b>${esc(e.short)}</b> — ${esc(e.covers)} (${esc(e.publisher)})`);
  for (const e of extra) l.push(`Today${e.time ? `, ${esc(e.time)}` : ""}: ${esc(e.name)} (<a href="${esc(e.url)}">${esc(e.source)}</a>)`);
  for (const e of ahead) l.push(`${nice(e.date)}: ${esc(e.short)} — ${esc(e.covers)}`);
  l.push(`<a href="${utm("/economic-calendar/")}">Full economic calendar →</a>`);
  out.push(l.join("\n"));
}
if (data.news?.length) {
  out.push(["<b>📰 News (primary sources)</b>", ...data.news.map((r) => `• ${esc(r.text)} (<a href="${esc(r.url)}">${esc(r.source)}</a>, ${nice(r.date)})`)].join("\n"));
}
out.push(`Not financial advice. Free tools: <a href="${utm("/")}">thecryptotools.com</a>`);
const text = out.join("\n\n");

async function tg(method, form) {
  const r = await fetch(`https://api.telegram.org/bot${bot}/${method}`, { method: "POST", body: form });
  const j = await r.json();
  if (!j.ok) throw new Error(`${method}: ${j.description}`);
  return j;
}
const photo = new FormData();
photo.append("chat_id", channel);
photo.append("photo", new Blob([readFileSync(`${stem}.png`)]), basename(`${stem}.png`));
await tg("sendPhoto", photo);
const msg = new FormData();
msg.append("chat_id", channel);
msg.append("text", text);
msg.append("parse_mode", "HTML");
msg.append("disable_web_page_preview", "true");
await tg("sendMessage", msg);
journal[key] = `${new Date().toISOString()} (autopost)`;
writeFileSync(JOURNAL, JSON.stringify(journal, null, 2) + "\n");
console.log("posted", key);
