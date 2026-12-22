
// CINEMIND_X — Vixsrc مستقل عن VidLink

const API = "https://streamnaro.online/api/zenith.php";

export async function getVixsrcSource({ id }) {
  const endpoint = new URL(API);

  endpoint.searchParams.set("action", "stream");
  endpoint.searchParams.set("id", String(id));
  endpoint.searchParams.set("srv", "vixsrc");
  endpoint.searchParams.set("hevc", "1");

  const response = await fetch(endpoint.toString(), {
    method: "GET",
    cache: "no-store",
    headers: { Accept: "application/json" }
  });

  if (!response.ok) {
    throw new Error(`خطأ Zenith: HTTP ${response.status}`);
  }

  const data = await response.json();

  if (!data.success || !data.url) {
    throw new Error("لم يتم العثور على بث Vixsrc.");
  }

  return {
    id: "vixsrc",
    type: "hls",
    url: new URL(data.url, API).href,
    label: "Server 2 · Vixsrc",
    quality: "Auto"
  };
}
