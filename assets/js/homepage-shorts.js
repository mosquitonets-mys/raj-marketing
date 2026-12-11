(() => {
  "use strict";
  const videoIds = [
    "3ZGEsB89OL8", "EtxbjFQEamY", "QX4Z5Wpo_LM", "gJO7YtmTutQ",
    "lmEX5Cyu-zg", "HD6yKDJFx2Y", "Qyi7DzDfT_g", "p_DeeQe2fWc",
    "qZrX8zE0Rlk", "honISXUeb3M"
  ];
  const API_SRC = "https://www.youtube.com/iframe_api";
  const $ = (id) => document.getElementById(id);
  let currentIndex = 0, player = null, playerReady = false, apiReady = false;
  const videoURL = (id) => `https://www.youtube.com/shorts/${id}`;

  function setLoading(active, message) {
    const node = $("rmShortsLoading");
    if (!node) return;
    node.hidden = !active;
    node.textContent = message || "Loading YouTube Shorts…";
    node.style.display = active ? "grid" : "none";
  }
  function updateUI() {
    if ($("rmShortCounter")) $("rmShortCounter").textContent = `Video ${currentIndex + 1} of ${videoIds.length}`;
    if ($("rmShortTitle")) $("rmShortTitle").textContent = `Raj Marketing Mysore — Product Short ${currentIndex + 1}`;
    if ($("rmShortYoutubeLink")) $("rmShortYoutubeLink").href = videoURL(videoIds[currentIndex]);
    document.querySelectorAll("#rmShortDots button").forEach((button, index) => {
      const active = index === currentIndex;
      button.setAttribute("aria-current", String(active));
      button.setAttribute("aria-selected", String(active));
    });
  }
  function fallback(message) {
    setLoading(false);
    const host = $("rmShortsPlayer");
    if (!host) return;
    host.querySelector(".rm-shorts-fallback")?.remove();
    const link = document.createElement("a");
    link.className = "rm-shorts-fallback";
    link.href = videoURL(videoIds[currentIndex]);
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = `${message || "This video cannot be played here."} Open this Short on YouTube ↗`;
    host.appendChild(link);
  }
  function buildDots() {
    const box = $("rmShortDots");
    if (!box) return;
    box.replaceChildren();
    videoIds.forEach((id, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.setAttribute("role", "tab");
      button.setAttribute("aria-label", `Select video ${index + 1}`);
      button.dataset.index = String(index);
      button.textContent = String(index + 1);
      button.addEventListener("click", () => loadVideo(index, true));
      box.appendChild(button);
    });
  }
  function loadVideo(index, play) {
    currentIndex = (index + videoIds.length) % videoIds.length;
    updateUI();
    $("rmShortsPlayer")?.querySelector(".rm-shorts-fallback")?.remove();
    if (!player || !playerReady) {
      setLoading(true, "Connecting to YouTube…");
      return;
    }
    setLoading(true, "Loading video…");
    if (play) player.loadVideoById(videoIds[currentIndex]);
    else player.cueVideoById(videoIds[currentIndex]);
  }
  function createPlayer() {
    if (!window.YT?.Player || player) return;
    try {
      player = new window.YT.Player("rmYouTubePlayer", {
        width: "100%", height: "100%", videoId: videoIds[currentIndex],
        host: "https://www.youtube-nocookie.com",
        playerVars: { autoplay: 0, controls: 1, playsinline: 1, rel: 0, enablejsapi: 1, origin: window.location.origin },
        events: {
          onReady: (event) => {
            playerReady = true;
            setLoading(false);
            try { event.target.cueVideoById(videoIds[currentIndex]); } catch (_) {}
          },
          onStateChange: (event) => {
            if (event.data === window.YT.PlayerState.PLAYING) setLoading(false);
            if (event.data === window.YT.PlayerState.ENDED) loadVideo(currentIndex + 1, true);
          },
          onError: () => fallback("This video is unavailable for embedded playback.")
        }
      });
    } catch (error) {
      console.error("[Raj Marketing Shorts] Player could not be created.", error);
      fallback("The video player could not start.");
    }
  }
  function loadAPI() {
    if (window.YT?.Player) { apiReady = true; createPlayer(); return; }
    const existing = document.querySelector(`script[src="${API_SRC}"]`);
    if (!window.__rmShortsCallbackInstalled) {
      window.__rmShortsCallbackInstalled = true;
      const previous = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = function () {
        if (typeof previous === "function") { try { previous(); } catch (error) { console.warn(error); } }
        apiReady = true;
        createPlayer();
      };
    }
    if (!existing) {
      const script = document.createElement("script");
      script.src = API_SRC;
      script.async = true;
      script.onerror = () => fallback("YouTube could not be loaded.");
      document.head.appendChild(script);
    }
    window.setTimeout(() => { if (!apiReady) fallback("YouTube took too long to load."); }, 15000);
  }
  function init() {
    if (!$("rmYouTubePlayer")) return;
    buildDots();
    updateUI();
    setLoading(true, "Loading YouTube Shorts…");
    $("rmShortPrev")?.addEventListener("click", () => loadVideo(currentIndex - 1, true));
    $("rmShortNext")?.addEventListener("click", () => loadVideo(currentIndex + 1, true));
    $("customer-videos")?.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") loadVideo(currentIndex - 1, true);
      if (event.key === "ArrowRight") loadVideo(currentIndex + 1, true);
    });
    loadAPI();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();