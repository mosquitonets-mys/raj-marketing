(() => {
  "use strict";

  const ids = [
    "3ZGEsB89OL8", "EtxbjFQEamY", "QX4Z5Wpo_LM", "gJO7YtmTutQ",
    "lmEX5Cyu-zg", "HD6yKDJFx2Y", "Qyi7DzDfT_g", "p_DeeQe2fWc",
    "qZrX8zE0Rlk", "honISXUeb3M"
  ];

  let current = 0;
  let player = null;
  let ready = false;
  let apiReady = false;
  let errors = 0;

  const el = (id) => document.getElementById(id);
  const url = (id) => `https://www.youtube.com/shorts/${id}`;
  const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  function setLoading(on) {
    const box = el("rmShortsLoading");
    if (box) box.style.display = on ? "grid" : "none";
  }

  function update() {
    el("rmShortCounter").textContent = `Video ${current + 1} of ${ids.length}`;
    el("rmShortTitle").textContent = `Raj Marketing Mysore Short ${current + 1}`;
    el("rmShortYoutubeLink").href = url(ids[current]);
    document.querySelectorAll("#rmShortDots button").forEach((b, i) => {
      b.setAttribute("aria-current", String(i === current));
    });
  }

  function fallback() {
    setLoading(false);
    const box = el("rmYouTubePlayer");
    if (!box) return;
    box.innerHTML = `<a class="rm-shorts-fallback" href="${url(ids[current])}" target="_blank" rel="noopener">
      Open this YouTube Short ↗</a>`;
  }

  function go(n) {
    current = (n + ids.length) % ids.length;
    update();
    setLoading(true);
    if (player && ready) {
      try {
        player.loadVideoById(ids[current]);
        if (!reducedMotion) player.mute();
      } catch (e) {
        console.warn(e);
        fallback();
      }
    }
  }

  function buildDots() {
    const box = el("rmShortDots");
    if (!box) return;
    box.innerHTML = ids
      .map((_, i) => `<button type="button" role="tab" data-i="${i}" aria-label="Play video ${i + 1}" aria-current="${i === current}">${i + 1}</button>`)
      .join("");
    box.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-i]");
      if (b) go(Number(b.dataset.i));
    });
  }

  function createPlayer() {
    if (!window.YT || !window.YT.Player || player) return;
    try {
      player = new window.YT.Player("rmYouTubePlayer", {
        width: "100%",
        height: "100%",
        videoId: ids[current],
        playerVars: {
          autoplay: reducedMotion ? 0 : 1,
          controls: 1,
          playsinline: 1,
          rel: 0,
          modestbranding: 1
        },
        events: {
          onReady: (e) => {
            ready = true;
            errors = 0;
            setLoading(false);
            if (!reducedMotion) {
              e.target.mute();
              e.target.playVideo();
            }
          },
          onStateChange: (e) => {
            if (e.data === window.YT.PlayerState.PLAYING) setLoading(false);
            if (e.data === window.YT.PlayerState.ENDED) go(current + 1);
          },
          onError: () => {
            errors += 1;
            setLoading(false);
            if (errors >= 2) {
              el("rmShortTitle").textContent = "This Short cannot be embedded. Open it on YouTube.";
            }
            // Try the next video once; if that also fails, show fallback.
            if (errors === 1) go(current + 1);
            else fallback();
          }
        }
      });
    } catch (e) {
      console.error(e);
      fallback();
    }
  }

  function init() {
    if (!el("rmYouTubePlayer")) return;
    buildDots();
    update();
    el("rmShortPrev").addEventListener("click", () => go(current - 1));
    el("rmShortNext").addEventListener("click", () => go(current + 1));

    // Keyboard arrows when the player section is focused
    const section = el("customer-videos");
    section?.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") { e.preventDefault(); go(current - 1); }
      if (e.key === "ArrowRight") { e.preventDefault(); go(current + 1); }
    });

    if (window.YT && window.YT.Player) {
      apiReady = true;
      createPlayer();
      return;
    }

    const s = document.createElement("script");
    s.src = "https://www.youtube.com/iframe_api";
    s.async = true;
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prev === "function") prev();
      apiReady = true;
      createPlayer();
    };
    document.head.appendChild(s);

    window.setTimeout(() => {
      if (!apiReady && !player) fallback();
    }, 12000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
