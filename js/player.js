
// CINEMIND_X — مشغل الفيديو الموحد

export function createPlayer(box, source, onError = () => {}) {
  let destroyed = false;
  let hls = null;
  let media = null;
  let frame = null;

  const oldStyles = {
    position: box.style.position,
    overflow: box.style.overflow,
    overscrollBehavior: box.style.overscrollBehavior,
    touchAction: box.style.touchAction
  };

  const fail = (reason) => {
    if (!destroyed) {
      onError("PLAYER_ERROR", reason, source);
    }
  };

  const player = {
    destroy() {
      if (destroyed) return;
      destroyed = true;

      if (hls) {
        try { hls.destroy(); } catch {}
        hls = null;
      }

      if (media) {
        try {
          media.pause();
          media.removeAttribute("src");
          media.load();
          media.remove();
        } catch {}
      }

      if (frame) {
        try {
          frame.src = "about:blank";
          frame.remove();
        } catch {}
      }

      box.style.position = oldStyles.position;
      box.style.overflow = oldStyles.overflow;
      box.style.overscrollBehavior = oldStyles.overscrollBehavior;
      box.style.touchAction = oldStyles.touchAction;
    }
  };

  if (!source || !source.url) {
    fail("رابط المصدر غير موجود.");
    return player;
  }

  if (source.type === "embed") {
    let isStreamNaro = false;

    try {
      isStreamNaro = new URL(source.url)
        .hostname
        .includes("streamnaro");
    } catch {}

    box.style.position = "relative";
    box.style.overflow = "hidden";
    box.style.overscrollBehavior = "none";
    box.style.touchAction = "pan-x";

    frame = document.createElement("iframe");
    frame.src = source.url;
    frame.title = source.label || "CINEMIND_X Player";
    frame.allow =
      "autoplay; fullscreen; encrypted-media; picture-in-picture";
    frame.allowFullscreen = true;
    frame.referrerPolicy = "strict-origin-when-cross-origin";

    frame.setAttribute("scrolling", "no");
    frame.setAttribute("frameborder", "0");

    frame.style.cssText = isStreamNaro
      ? `
        display:block;
        position:absolute;
        top:0;
        left:0;
        width:100%;
        height:calc(100% + 150px);
        min-height:340px;
        border:0;
        margin:0;
        padding:0;
        background:#000;
        overflow:hidden;
      `
      : `
        display:block;
        position:absolute;
        top:0;
        left:0;
        width:100%;
        height:100%;
        min-height:0;
        border:0;
        margin:0;
        padding:0;
        background:#000;
        overflow:hidden;
      `;

    box.appendChild(frame);
    return player;
  }

  if (source.type === "mp4" || source.type === "hls") {
    media = document.createElement("video");
    media.controls = true;
    media.playsInline = true;
    media.preload = "metadata";

    media.style.cssText = `
      display:block;
      width:100%;
      height:100%;
      min-height:190px;
      background:#000;
    `;

    box.appendChild(media);

    media.addEventListener("error", () => {
      const error = media.error;

      const reasons = {
        1: "تم إيقاف تحميل الفيديو.",
        2: "حدث خطأ في الشبكة.",
        3: "تعذّر فك ترميز الفيديو.",
        4: "صيغة الفيديو أو الرابط غير مدعوم."
      };

      fail(reasons[error?.code] || "تعذّر تشغيل الفيديو.");
    });

    if (source.type === "mp4") {
      media.src = source.url;
      media.load();
      return player;
    }

    if (media.canPlayType("application/vnd.apple.mpegurl")) {
      media.src = source.url;
      media.load();
      return player;
    }

    import("https://cdn.jsdelivr.net/npm/hls.js@1.5.20/+esm")
      .then(({ default: Hls }) => {
        if (destroyed) return;

        if (!Hls.isSupported()) {
          fail("المتصفح لا يدعم تشغيل HLS.");
          return;
        }

        hls = new Hls({
          enableWorker: true,
          lowLatencyMode: false
        });

        hls.loadSource(source.url);
        hls.attachMedia(media);

        hls.on(Hls.Events.ERROR, (_event, data) => {
          if (data.fatal) {
            fail("تعذّر تحميل بث HLS.");
          }
        });
      })
      .catch(() => fail("تعذّر تحميل محرك HLS."));

    return player;
  }

  fail("نوع المصدر غير مدعوم.");
  return player;
}
