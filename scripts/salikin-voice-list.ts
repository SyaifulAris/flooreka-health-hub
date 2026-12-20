/** Senarai semua ayat Salikin untuk dijana suara: npx tsx scripts/salikin-voice-list.ts > senarai.json */
import { GREETINGS, HOME, OTHER, TIPS, speechText, textKey, type Lang } from '../src/components/layout/salikin-tips';

const out: { key: string; lang: Lang; text: string; speech: string }[] = [];
const seen = new Set<string>();
const add = (lang: Lang, text: string) => {
  const key = textKey(text);
  if (seen.has(key)) return;
  seen.add(key);
  out.push({ key, lang, text, speech: speechText(text, lang) });
};
for (const lang of ['ms', 'en'] as Lang[]) {
  GREETINGS[lang].forEach((t) => add(lang, t));
  HOME[lang].forEach((t) => add(lang, t));
  TIPS.forEach((g) => g.tips[lang].forEach((t) => add(lang, t)));
  OTHER[lang].forEach((t) => add(lang, t));
}
console.log(JSON.stringify(out));
