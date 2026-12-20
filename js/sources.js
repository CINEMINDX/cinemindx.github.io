
// CINEMIND_X — إدارة فهرس مصادر المشاهدة
const STORAGE_KEY = "cinemind.sources.v1";
const KEY_RE = /^(movie:\d+|tv:\d+(?::\d+:\d+)?)$/;

export const keyOf = (type, id, season, episode) => {
  const t = type === "tv" || type === "series" ? "tv" : "movie";
  const base = `${t}:${String(id).trim()}`;
  return t === "tv" && season != null && episode != null
    ? `${base}:${Number(season)}:${Number(episode)}`
    : base;
};

const validType = v => ["mp4", "hls", "embed"].includes(v);

const validUrl = v => {
  try {
    return new URL(v).protocol === "https:";
  } catch {
    return false;
  }
};

const cleanSource = (s = {}) => {
  if (!validType(s.type))
    throw new Error("نوع المصدر غير مدعوم.");

  const url = String(s.url || "").trim();

  if (!validUrl(url))
    throw new Error("رابط HTTPS غير صحيح.");

  return {
    id: String(s.id || crypto.randomUUID()),
    type: s.type,
    url,
    label: String(s.label || "").trim(),
    quality: String(s.quality || "").trim()
  };
};

function mergeItems(remote = {}, local = {}) {
  const result = {};

  for (const key of new Set([
    ...Object.keys(remote),
    ...Object.keys(local)
  ])) {
    if (!KEY_RE.test(key)) continue;

    const a = Array.isArray(remote[key]) ? remote[key] : [];
    const b = Array.isArray(local[key]) ? local[key] : [];

    const merged = new Map();

    for (const item of [...a, ...b]) {
      try {
        const source = cleanSource(item);
        merged.set(source.url, source);
      } catch {}
    }

    result[key] = [...merged.values()];
  }

  return result;
}

export class SourceStore {
  constructor() {
    this.items = {};
  }

  async load(url = "./data/sources.json") {
    let remote = {};
    let local = {};

    try {
      const response = await fetch(url, {
        cache: "no-store"
      });

      if (response.ok) {
        const json = await response.json();
        if (json?.items && typeof json.items === "object")
          remote = json.items;
      }
    } catch (error) {
      console.warn("Remote sources unavailable:", error);
    }

    try {
      const saved = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || "null"
      );

      if (saved?.items && typeof saved.items === "object")
        local = saved.items;
    } catch {}

    this.items = mergeItems(remote, local);
    return this;
  }

  list(key) {
    return Array.isArray(this.items[key])
      ? this.items[key]
      : [];
  }

  saveLocal() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ items: this.items })
      );
    } catch {}
  }

  add(key, source) {
    if (!KEY_RE.test(key))
      throw new Error("مفتاح العمل غير صحيح.");

    const item = cleanSource(source);

    if (this.list(key).some(x => x.url === item.url))
      throw new Error("الرابط موجود مسبقاً.");

    this.items[key] = [...this.list(key), item];
    this.saveLocal();

    return item;
  }

  update(key, id, source) {
    const list = this.list(key);
    const index = list.findIndex(x => x.id === id);

    if (index < 0)
      throw new Error("المصدر غير موجود.");

    const item = cleanSource({ ...source, id });

    this.items[key] = list.map((x, i) =>
      i === index ? item : x
    );

    this.saveLocal();
    return item;
  }

  remove(key, id) {
    this.items[key] = this.list(key).filter(
      x => x.id !== id
    );

    if (!this.items[key].length)
      delete this.items[key];

    this.saveLocal();
  }

  replaceBase(oldBase, newBase) {
    let count = 0;

    for (const list of Object.values(this.items)) {
      for (const item of list) {
        if (item.url.startsWith(oldBase)) {
          item.url = newBase + item.url.slice(oldBase.length);
          count++;
        }
      }
    }

    this.saveLocal();
    return count;
  }

  importJSON(raw) {
    const parsed = typeof raw === "string"
      ? JSON.parse(raw)
      : raw;

    if (!parsed?.items || typeof parsed.items !== "object")
      throw new Error("صيغة الملف غير صحيحة.");

    const next = {};

    for (const [key, list] of Object.entries(parsed.items)) {
      if (!KEY_RE.test(key) || !Array.isArray(list))
        throw new Error(`مصادر غير صحيحة: ${key}`);

      next[key] = list.map(cleanSource);
    }

    this.items = next;
    this.saveLocal();
  }

  exportJSON() {
    return JSON.stringify(
      { items: this.items },
      null,
      2
    );
  }

  reset() {
    localStorage.removeItem(STORAGE_KEY);
    this.items = {};
  }
}
