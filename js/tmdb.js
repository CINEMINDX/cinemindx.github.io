// CINEMIND_X — جلب بيانات الأفلام والمسلسلات من TMDB (منفصل تماماً عن مصادر الفيديو)
import { CONFIG } from "./config.js";

const cache = new Map();

async function request(url) {
  let lastError;
  for (let attempt = 0; attempt < 2; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), CONFIG.requestTimeoutMs || 12000);
    try {
      const res = await fetch(url, { signal: controller.signal });
      if (res.status === 429 || res.status >= 500) { lastError = new Error(`TMDB ${res.status}`); continue; }
      if (!res.ok) { const e = new Error(`TMDB ${res.status}`); e.noRetry = true; throw e; }
      return await res.json();
    } catch (error) {
      lastError = error && error.name === "AbortError" ? new Error("انتهت مهلة الاتصال بـ TMDB") : error;
      if (lastError && lastError.noRetry) throw lastError;
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastError || new Error("تعذّر الاتصال بـ TMDB");
}

export async function tmdb(path, params = {}) {
  const base = CONFIG.tmdbProxy || "https://api.themoviedb.org/3";
  const q = new URLSearchParams({ language: CONFIG.lang, ...params });
  if (!CONFIG.tmdbProxy) q.set("api_key", CONFIG.tmdbKey);
  const url = `${base}${path}?${q}`;
  if (cache.has(url)) return cache.get(url);
  const data = await request(url);
  cache.set(url, data); // الأخطاء لا تُخزَّن
  return data;
}

// كثير من الأعمال بلا ملخص عربي: نكمل الملخص بالإنجليزية بدل ترك الصفحة فارغة
async function withOverview(data, path) {
  if (data && !data.overview && CONFIG.lang !== "en-US") {
    try {
      const en = await tmdb(path, { language: "en-US" });
      if (en && en.overview) data.overview = en.overview;
    } catch {}
  }
  return data;
}

const vid = { append_to_response: "videos,watch/providers", include_video_language: "en," + CONFIG.lang.slice(0, 2) };
export const getMovie = async (id) => withOverview(await tmdb(`/movie/${id}`, vid), `/movie/${id}`);
export const getShow = async (id) => withOverview(await tmdb(`/tv/${id}`, vid), `/tv/${id}`);

export async function findId(type, query, year) {
  const p = { query };
  if (year) p[type === "tv" ? "first_air_date_year" : "year"] = year;
  const r = (await tmdb(`/search/${type}`, p)).results || [];
  return r[0]?.id || null;
}

export const getSeason = (id, n) => tmdb(`/tv/${id}/season/${n}`);
export const poster = (p, size = "w342") => (p ? `${CONFIG.img}${size}${p}` : "");
