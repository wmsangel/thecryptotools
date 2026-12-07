/**
 * Keeps a <meta name="description"> inside the length search engines actually show.
 * Prefers to stop at the end of a sentence; otherwise cuts at a word and adds an
 * ellipsis. Visible page copy is never passed through this — only the meta tag.
 */
export function clampDescription(text: string, max = 158): string {
  const s = text.replace(/\s+/g, " ").trim();
  if (s.length <= max) return s;
  const head = s.slice(0, max);
  const sentence = Math.max(head.lastIndexOf(". "), head.lastIndexOf("? "), head.lastIndexOf("! "));
  if (sentence >= 90) return head.slice(0, sentence + 1);
  const word = head.slice(0, max - 1);
  return `${word.slice(0, word.lastIndexOf(" ")).replace(/[\s,;:—–-]+$/, "")}…`;
}
