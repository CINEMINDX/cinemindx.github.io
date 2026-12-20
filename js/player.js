
if (source.type === "embed") {
  const isStreamNaro = (() => {
    try {
      return new URL(source.url).hostname.includes("streamnaro");
    } catch {
      return false;
    }
  })();

  box.style.position = "relative";
  box.style.overflow = "hidden";
  box.style.overscrollBehavior = "none";
  box.style.width = "100%";

  if (isStreamNaro) {
    box.style.aspectRatio = "16 / 9";
    box.style.minHeight = "300px";
  }

  frame = document.createElement("iframe");

  frame.src = source.url;
  frame.title = source.label || "CINEMIND_X Player";
  frame.allow = "autoplay; fullscreen; encrypted-media; picture-in-picture";
  frame.allowFullscreen = true;
  frame.referrerPolicy = "strict-origin-when-cross-origin";

  frame.setAttribute("scrolling", "no");
  frame.setAttribute("frameborder", "0");

  frame.style.cssText = `
    position:absolute;
    inset:0;
    display:block;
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
