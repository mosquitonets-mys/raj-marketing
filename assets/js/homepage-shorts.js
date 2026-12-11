(() => {
  "use strict";

  const VIDEO_IDS = [
    "3ZGEsB89OL8", "EtxbjFQEamY", "QX4Z5Wpo_LM", "gJO7YtmTutQ",
    "lmEX5Cyu-zg", "HD6yKDJFx2Y", "Qyi7DzDfT_g", "p_DeeQe2fWc",
    "qZrX8zE0Rlk", "honISXUeb3M"
  ];
  const API_URL = "https://www.youtube.com/iframe_api";
  const $ = (id) => document.getElementById(id);

  let activeIndex = 0;
  let player = null;
  let apiReady = Boolean(window.YT && window.YT.Player);
  let initStarted = false;

  const videoUrl = (id) => `https://www.youtube.com/shorts/${encodeURIComponent(id)}`;

  function setLoading(loading, message = "Loading video…") {
    const node = $("rmShortsLoading");
    if (!node) return;
    node.textContent = message;
    node.hidden = !loading;
    node.style.display = loading ? "grid" : "none";
  }

  function updateInterface() {
    const counter = $("rmShortCounter"), title = $("rmShortTitle"), link = $("rmShortYoutubeLink");
    if (counter) counter.textContent = `Video ${activeIndex + 1} of ${VIDEO_IDS.length}`;
    if (title) title.textContent = `Raj Marketing Mysore · Short ${activeIndex + 1}`;
    if (link) link.href = videoUrl(VIDEO_IDS[activeIndex]);
    document.querySelectorAll("#rmShortDots button").forEach((button, index) => {
      const selected = index === activeIndex;
      button.setAttribute("aria-current", String(selected));
      button.setAttribute("aria-selected", String(selected));
      button.tabIndex = selected ? 0 : -1;
    });
  }

  function showFallback(message) {
    setLoading(false);
    const host = $("rmShortsPlayer");
    if (!host) return;
    host.querySelector(".rm-shorts-fallback")?.remove();
    const link = document.createElement("a");
    link.className = "rm-shorts-fallback";
    link.href = videoUrl(VIDEO_IDS[activeIndex]);
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = `${message || "This video is unavailable in the embedded player."} Open this Short on YouTube ↗`;
    host.appendChild(link);
  }

  function goTo(index) {
    activeIndex = (index + VIDEO_IDS.length) % VIDEO_IDS.length;
    updateInterface();
    $("rmShortsPlayer")?.querySelector(".rm-shorts-fallback")?.remove();
    if (!player || !apiReady) {
      setLoading(true);
      if (apiReady) createPlayer();
      return;
    }
    setLoading(true);
    try {
      player.loadVideoById(VIDEO_IDS[activeIndex]);
    } catch (error) {
      console.error("[Raj Marketing Shorts] Could not load video:", error);
      showFallback("The embedded player could not load this video.");
    }
  }

  function buildDots() {
    const container = $("rmShortDots");
    if (!container) return;
    container.replaceChildren();
    VIDEO_IDS.forEach((_, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.setAttribute("role", "tab");
      button.setAttribute("aria-label", `Play video ${index + 1}`);
      button.textContent = String(index + 1);
      button.addEventListener("click", () => goTo(index));
      container.appendChild(button);
    });
  }

  function createPlayer() {
    if (!window.YT?.Player || player) return;
    try {
      player = new window.YT.Player("rmYouTubePlayer", {
        width: "100%", height: "100%", videoId: VIDEO_IDS[activeIndex],
        playerVars: { autoplay: 0, controls: 1, playsinline: 1, rel: 0, enablejsapi: 1, origin: window.location.origin },
        events: {
          onReady: () => {
            setLoading(false);
            const frame = $("rmYouTubePlayer");
            if (frame) frame.style.visibility = "visible";
          },
          onStateChange: (event) => {
            if (event.data === window.YT.PlayerState.PLAYING) setLoading(false);
            if (event.data === window.YT.PlayerState.BUFFERING) setLoading(true, "Buffering…");
            if (event.data === window.YT.PlayerState.PAUSED) setLoading(false);
          },
          onError: (event) => {
            console.warn("[Raj Marketing Shorts] YouTube player error:", event.data);
            showFallback("This Short cannot be played here.");
          }
        }
      });
    } catch (error) {
      console.error("[Raj Marketing Shorts] Player initialisation failed:", error);
      showFallback("The video player could not start.");
    }
  }

  function loadYouTubeAPI() {
    if (window.YT?.Player) {
      apiReady = true;
      createPlayer();
      return;
    }
    const previousCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function () {
      if (typeof previousCallback === "function") {
        try { previousCallback(); } catch (error) { console.warn(error); }
      }
      apiReady = true;
      createPlayer();
    };
    if (!document.querySelector(`script[src="${API_URL}"]`)) {
      const script = document.createElement("script");
      script.src = API_URL;
      script.async = true;
      script.onerror = () => showFallback("YouTube could not be reached.");
      document.head.appendChild(script);
    }
    window.setTimeout(() => {
      if (!apiReady) showFallback("The video is taking too long to load.");
    }, 15000);
  }

  function init() {
    if (initStarted || !$("rmYouTubePlayer")) return;
    initStarted = true;
    buildDots();
    updateInterface();
    setLoading(true);
    $("rmShortPrev")?.addEventListener("click", () => goTo(activeIndex - 1));
    $("rmShortNext")?.addEventListener("click", () => goTo(activeIndex + 1));
    $("customer-videos")?.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") { event.preventDefault(); goTo(activeIndex - 1); }
      else if (event.key === "ArrowRight") { event.preventDefault(); goTo(activeIndex + 1); }
    });
    loadYouTubeAPI();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
