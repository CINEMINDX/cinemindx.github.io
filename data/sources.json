// CINEMIND_X — إدارة فهرس مصادر المشاهدة
const STORAGE_KEY = "cinemind.sources.v1";
const KEY_RE = /^(movie:\d+|tv:\d+(?::\d+:\d+)?)$/;

export const keyOf = (type, id, season, episode) => {
  const t = type === "tv" || type === "series" ? "tv" : "movie";
  const base = `${t}:${String(id).trim()}`;
  return t === "tv" && season != null && episode != null
    ? `${base}:${Number(season)}:${Number(episode)}` : base;
};

const validType = (v) => ["mp4", "hls", "embed"].includes(v);
const validUrl = (v) => {
  try { return new URL(v).protocol === "https:"; } catch { return false; }
};

const cleanSource = (s = {}) => {
  if (!validType(s.type)) throw new Error("نوع المصدر يجب أن يكون mp4 أو hls أو embed.");
  const url = String(s.url || "").trim();
  if (!validUrl(url)) throw new Error("أدخل رابطاً صحيحاً يبدأ بـ https:// (روابط http لا تعمل داخل موقع https).");
  return {
    id: String(s.id || (globalThis.crypto?.randomUUID?.() || `src-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`)),
    type: s.type,
    url,
    label: String(s.label || "").trim(),
    quality: String(s.quality || "").trim()
  };
};

export class SourceStore {
  constructor() { this.items = {}; }

  // يقرأ الملف المنشور، ثم يستبدله بنسخة هذا المتصفح إن وُجدت تعديلات محلية
  async load(url = "./data/sources.json") {
    let remote = {};
    try {
      const response = await fetch(url, { cache: "no-store" });
      if (response.ok) {
        const json = await response.json();
        if (json && json.items && typeof json.items === "object" && !Array.isArray(json.items)) remote = json.items;
      }
    } catch (_) {}
    this.items = remote;
    try {
      const local = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (local && local.items && typeof local.items === "object" && !Array.isArray(local.items)) this.items = local.items;
    } catch (_) {}
    return this;
  }

  list(key) { return Array.isArray(this.items[key]) ? this.items[key] : []; }

  saveLocal() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ items: this.items })); } catch (_) {}
  }

  add(key, source) {
    if (!KEY_RE.test(key)) throw new Error("مفتاح العمل غير صحيح.");
    const item = cleanSource(source);
    if (this.list(key).some((x) => x.url === item.url)) throw new Error("هذا الرابط مضاف مسبقاً لنفس العمل.");
    this.items[key] = [...this.list(key), item];
    this.saveLocal();
    return item;
  }

  update(key, id, source) {
    const list = this.list(key);
    const index = list.findIndex((x) => x.id === id);
    if (index < 0) throw new Error("لم يتم العثور على المصدر المطلوب.");
    const item = cleanSource({ ...source, id });
    this.items[key] = list.map((x, i) => (i === index ? item : x));
    this.saveLocal();
    return item;
  }

  remove(key, id) {
    this.items[key] = this.list(key).filter((x) => x.id !== id);
    if (!this.items[key].length) delete this.items[key];
    this.saveLocal();
  }

  replaceBase(oldBase, newBase) {
    let count = 0;
    for (const list of Object.values(this.items)) {
      for (const item of list) {
        if (typeof item.url === "string" && item.url.startsWith(oldBase)) {
          item.url = newBase + item.url.slice(oldBase.length);
          count++;
        }
      }
    }
    this.saveLocal();
    return count;
  }

  importJSON(raw) {
    const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
    if (!parsed || !parsed.items || typeof parsed.items !== "object" || Array.isArray(parsed.items)) throw new Error("صيغة الملف غير صحيحة.");
    const next = {};
    for (const [key, list] of Object.entries(parsed.items)) {
      if (!KEY_RE.test(key)) throw new Error(`مفتاح غير صحيح: ${key}`);
      if (!Array.isArray(list)) throw new Error(`قائمة المصادر غير صحيحة: ${key}`);
      next[key] = list.map(cleanSource);
    }
    this.items = next;
    this.saveLocal();
  }

  exportJSON() { return JSON.stringify({ items: this.items }, null, 2); }

  reset() {
    try { localStorage.removeItem(STORAGE_KEY); } catch (_) {}
    this.items = {};
  }
}
