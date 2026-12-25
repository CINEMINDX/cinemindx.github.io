// CINEMIND_X — الإعدادات العامة
const ls = (key) => {
  try { return localStorage.getItem(key); } catch { return null; }
};

const LANGUAGES = {
  ar: "ar",
  en: "en-US"
};

let saved = ls("cm-lang");
if (!saved) {
  try { saved = JSON.parse(ls("cmx-set") || "{}").lang; } catch {}
}
const ui = saved === "en" ? "en" : "ar";

export const CONFIG = {
  tmdbKey: ls("cm-key") || "14169778c1429a0057cc2e019e83b463",
  tmdbProxy: "",
  youtubeKey: ls("cm-yt-key") || "", // مفتاح YouTube Data API v3 المجاني للبحث التلقائي في السيرفر العربي
  ui,
  lang: LANGUAGES[ui],
  img: "https://image.tmdb.org/t/p/",
  sourcesUrl: "./data/sources.json",
  requestTimeoutMs: 12000, // مهلة طلب TMDB الواحد
  testTimeoutMs: 20000     // مهلة اختبار مصدر فيديو في لوحة الإدارة
};
