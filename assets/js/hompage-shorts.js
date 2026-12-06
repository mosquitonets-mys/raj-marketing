(() => {
  "use strict";

  /* ---- CONFIG ---- */
  const ids = [
    "3ZGEsB89OL8", "EtxbjFQEamY", "QX4Z5Wpo_LM", "gJO7YtmTutQ",
    "lmEX5Cyu-zg", "HD6yKDJFx2Y", "Qyi7DzDfT_g", "p_DeeQe2fWc",
    "qZrX8zE0Rlk", "honISXUeb3M"
  ];
  const API_SRC = "https://www.youtube.com/iframe_api";

  /* ---- STATE ---- */
  let current = 0;
  let player = null;
  let playerReady = false;
  let apiLoaded = false;
  let consecutiveErrors = 0;
  let userInteracted = false;
  const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  /* ---- DOM HELPERS ---- */
  const $ = (id) => document.getElementById(id);
  const shortsUrl = (id) => `https://www.youtube.com/shorts/${id}`;

  function setLoading(on) {
    const box = $("rmShortsLoading");
    if (box) box.style.display = on ? "grid" : "none";
  }

  function setPlayerVisible(on) {
    const box = $("rmYouTubePlayer");
    if (box) box.style.visibility = on ? "visible" : "hidden";
  }

  /* ---- UI UPDATE ---- */
  function updateUI() {
    const counter = $("rmShortCounter");
    if (counter) counter.textContent = `Video ${current + 1} of ${ids.length}`;

    const title = $("rmShortTitle");
    if (title) title.textContent = `Raj Marketing Mysore Short ${current + 1}`;

    const link = $("rmShortYoutubeLink");
    if (link) link.href = shortsUrl(ids[current]);

    document.querySelectorAll("#rmShortDots button").forEach((b, i) => {
      b.setAttribute("aria-current", String(i === current));
    });
  }

  /* ---- FALLBACK (manual open on YouTube) ---- */
  function showFallback(reason) {
    setLoading(false);
    setPlayerVisible(false);
    const host = $("rmShortsPlayer");
    if (!host) return;

    // Remove existing fallback if any
    host.querySelector(".rm-shorts-fallback")?.remove();

    const a = document.createElement("a");
    a.className = "rm-shorts-fallback";
    a.href = shortsUrl(ids[current]);
    a.target = "_blank";
    a.rel = "noopener";
    a.style.zIndex = "5"; // above the loading overlay
    a.innerHTML = `
      <span style="display:block;font-size:12px;opacity:.8;margin-bottom:8px">
        ${reason || "Video unavailable in player"}
      </span>
      Open this Short on YouTube ↗`;
    host.appendChild(a);
  }

  /* ---- LOAD A VIDEO BY INDEX ---- */
  function go(n, opts = {}) {
    current = (n + ids.length) % ids.length;
    updateUI();
    setLoading(true);
    setPlayerVisible(true);

    // Remove any previous fallback link
    $("rmShortsPlayer")?.querySelector(".rm-shorts-fallback")?.remove();

    if (player && playerReady) {
      try {
        player.loadVideoById(ids[current]);
        player.mute();
        player.playVideo();
      } catch (err) {
        console.warn("[Shorts] loadVideoById failed:", err);
        // Try to recover by recreating the player
        player = null;
        playerReady = false;
        createPlayer();
      }
    } else if (apiLoaded) {
      createPlayer();
    }
  }

  /* ---- BUILD PAGINATION DOTS ---- */
  function buildDots() {
    const box = $("rmShortDots");
    if (!box) return;
    box.innerHTML = ids
      .map(
        (_, i) =>
          `<button type="button" role="tab" data-i="${i}" ` +
          `aria-label="Play video ${i + 1}" aria-current="${i === current}">${i + 1}</button>`
      )
      .join("");
    box.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-i]");
      if (b) {
        userInteracted = true;
        go(Number(b.dataset.i));
      }
    });
  }

  /* ---- CREATE THE YT PLAYER ---- */
  function createPlayer() {
    if (!window.YT || !window.YT.Player) {
      console.warn("[Shorts] YT API not ready yet");
      return;
    }
    if (player) return; // already exists

    try {
      player = new window.YT.Player("rmYouTubePlayer", {
        width: "100%",
        height: "100%",
        videoId: ids[current],
        host: "https://www.youtube-nocookie.com", // privacy-friendly, also fixes some embed errors
        playerVars: {
          autoplay: reducedMotion ? 0 : 1,
          controls: 1,
          playsinline: 1,
          rel: 0,
          modestbranding: 1,
          origin: window.location.origin,
          enablejsapi: 1
        },
        events: {
          onReady: (e) => {
            playerReady = true;
            consecutiveErrors = 0;
            setLoading(false);
            setPlayerVisible(true);
            try {
              e.target.mute();
              // Autoplay may reject (mobile data-saver etc.) — catch it
              const p = e.target.playVideo();
              if (p && typeof p.catch === "function") {
                p.catch(() => {
                  console.info("[Shorts] Autoplay blocked — tap the video to play");
                  setLoading(false);
                  // Show a tap-to-play hint over the player
                  const host = $("rmShortsPlayer");
                  if (host && !host.querySelector(".rm-shorts-tap")) {
                    const tap = document.createElement("button");
                    tap.className = "rm-shorts-tap";
                    tap.textContent = "▶ Tap to play";
                    tap.style.cssText =
                      "position:absolute;inset:0;z-index:4;background:#0006;color:#fff;" +
                      "border:0;font:700 14px Poppins;cursor:pointer;";
                    tap.onclick = () => {
                      tap.remove();
                      e.target.playVideo();
                    };
                    host.appendChild(tap);
                  }
                });
              }
            } catch (err) {
              console.warn("[Shorts] play/mute error:", err);
            }
          },

          onStateChange: (e) => {
            if (e.data === window.YT.PlayerState.PLAYING) {
              setLoading(false);
              consecutiveErrors = 0;
              // Remove tap-to-play overlay if it exists
              $("rmShortsPlayer")?.querySelector(".rm-shorts-tap")?.remove();
            }
            if (e.data === window.YT.PlayerState.ENDED) {
              go(current + 1);
            }
          },

          onError: (e) => {
            // Codes: 2 = bad param, 5 = HTML5 error,
            // 100 = video not found, 101/150 = embedding disabled
            console.warn("[Shorts] Player error code:", e.data, "for id:", ids[current]);
            consecutiveErrors++;
            setLoading(false);

            if (consecutiveErrors >= 2) {
              // Two fails in a row → stop trying, show manual link
              showFallback("This video can't be embedded here.");
              return;
            }

            // Try the next video once
            setTimeout(() => go(current + 1), 300);
          }
        }
      });
    } catch (err) {
      console.error("[Shorts] Player creation failed:", err);
      showFallback("Player failed to start.");
    }
  }

  /* ---- LOAD THE YT IFRAME API (idempotent) ---- */
  function loadYouTubeAPI(cb) {
    if (window.YT && window.YT.Player) {
      apiLoaded = true;
      return cb();
    }
    if (window.__rmShortsApiLoading) {
      // Another call is already loading it — chain our callback
      window.__rmShortsApiCallbacks =
        window.__rmShortsApiCallbacks || [];
      window.__rmShortsApiCallbacks.push(cb);
      return;
    }
    window.__rmShortsApiLoading = true;
    window.__rmShortsApiCallbacks = [cb];

    // Preserve any existing onYouTubeIframeAPIReady
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function () {
      if (typeof prev === "function") {
        try { prev(); } catch (_) {}
      }
      apiLoaded = true;
      (window.__rmShortsApiCallbacks || []).forEach((fn) => {
        try { fn(); } catch (e) { console.error(e); }
      });
      window.__rmShortsApiCallbacks = [];
    };

    // Inject the script tag (only once)
    if (!document.querySelector(`script[src="${API_SRC}"]`)) {
      const s = document.createElement("script");
      s.src = API_SRC;
      s.async = true;
      s.onerror = () => {
        console.error("[Shorts] Failed to load YouTube iframe API");
        showFallback("YouTube API could not load.");
      };
      document.head.appendChild(s);
    }

    // Safety timeout — if API never loads, fall back
    setTimeout(() => {
      if (!apiLoaded) {
        console.warn("[Shorts] API load timed out");
        showFallback("YouTube took too long to load.");
      }
    }, 12000);
  }

  /* ---- INIT ---- */
  function init() {
    if (!$("rmYouTubePlayer")) return; // section not on page

    buildDots();
    updateUI();
    setPlayerVisible(false);
    setLoading(true);

    $("rmShortPrev")?.addEventListener("click", () => {
      userInteracted = true;
      go(current - 1);
    });
    $("rmShortNext")?.addEventListener("click", () => {
      userInteracted = true;
      go(current + 1);
    });

    // Keyboard arrows when section is focused
    $("customer-videos")?.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") { e.preventDefault(); go(current - 1); }
      if (e.key === "ArrowRight") { e.preventDefault(); go(current + 1); }
    });

    // Load API then create the player
    loadYouTubeAPI(() => {
      createPlayer();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
