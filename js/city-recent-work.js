/* City Recent Work slider. Loads only files listed in images/city-recent-work.json
   so missing uploads do not create 404 requests. */
(function () {
  var section = document.getElementById("recent-work");
  if (!section) return;

  var town = section.getAttribute("data-town") || "this town";
  var city = section.getAttribute("data-city") || "";
  var track = section.querySelector("[data-recent-track]");
  var controls = section.querySelector("[data-recent-controls]");
  var dotsWrap = section.querySelector("[data-recent-dots]");
  var emptyNote = section.querySelector("[data-recent-empty]");
  var prevBtn = section.querySelector("[data-recent-prev]");
  var nextBtn = section.querySelector("[data-recent-next]");

  function hideEmpty() {
    if (track) track.innerHTML = "";
    if (controls) controls.hidden = true;
    if (dotsWrap) {
      dotsWrap.hidden = true;
      dotsWrap.innerHTML = "";
    }
    if (emptyNote) emptyNote.hidden = false;
  }

  function slideStep() {
    var slide = track.querySelector(".city-photo");
    return slide ? slide.getBoundingClientRect().width + 20 : track.clientWidth * 0.85;
  }

  function currentIndex() {
    var slides = track.querySelectorAll(".city-photo");
    if (!slides.length) return 0;
    var left = track.scrollLeft;
    var best = 0;
    var bestDist = Infinity;
    slides.forEach(function (slide, index) {
      var dist = Math.abs(slide.offsetLeft - left);
      if (dist < bestDist) {
        bestDist = dist;
        best = index;
      }
    });
    return best;
  }

  function updateDots() {
    if (!dotsWrap) return;
    var active = currentIndex();
    dotsWrap.querySelectorAll("button").forEach(function (dot, index) {
      dot.classList.toggle("is-active", index === active);
      dot.setAttribute("aria-current", index === active ? "true" : "false");
    });
  }

  function goTo(index) {
    var slides = track.querySelectorAll(".city-photo");
    if (!slides.length) return;
    var next = (index + slides.length) % slides.length;
    track.scrollTo({ left: slides[next].offsetLeft - track.offsetLeft, behavior: "smooth" });
  }

  function build(media) {
    var photos = (media && media.photos) || [];
    var videos = (media && media.videos) || [];
    if (!photos.length && !videos.length) {
      hideEmpty();
      return;
    }

    if (emptyNote) emptyNote.hidden = true;
    track.innerHTML = "";

    photos.forEach(function (src, index) {
      var card = document.createElement("div");
      card.className = "city-photo";
      var img = document.createElement("img");
      img.src = src;
      img.alt = "Recent mosquito net installation in " + town;
      img.loading = "lazy";
      img.decoding = "async";
      card.appendChild(img);
      track.appendChild(card);
    });

    videos.forEach(function (item) {
      var src = typeof item === "string" ? item : item.src;
      var poster = typeof item === "string" ? "" : item.poster || "";
      if (!src) return;
      var card = document.createElement("div");
      card.className = "city-photo city-recent-video";
      var video = document.createElement("video");
      video.controls = true;
      video.muted = true;
      video.defaultMuted = true;
      video.playsInline = true;
      video.setAttribute("playsinline", "");
      video.setAttribute("preload", "none");
      video.setAttribute("aria-label", "Recent mosquito net installation video in " + town);
      if (poster) video.poster = poster;
      var source = document.createElement("source");
      source.src = src;
      source.type = "video/mp4";
      video.appendChild(source);
      card.appendChild(video);
      track.appendChild(card);
    });

    var slides = track.querySelectorAll(".city-photo");
    if (!slides.length) {
      hideEmpty();
      return;
    }

    if (controls) controls.hidden = slides.length < 2;
    if (dotsWrap) {
      dotsWrap.innerHTML = "";
      dotsWrap.hidden = slides.length < 2;
      slides.forEach(function (_, index) {
        var dot = document.createElement("button");
        dot.type = "button";
        dot.setAttribute("aria-label", "Show recent work item " + (index + 1));
        dot.addEventListener("click", function () { goTo(index); });
        dotsWrap.appendChild(dot);
      });
    }

    track.querySelectorAll("video").forEach(function (video) {
      video.addEventListener("play", function () {
        track.querySelectorAll("video").forEach(function (other) {
          if (other !== video) other.pause();
        });
      });
    });

    track.addEventListener("scroll", updateDots, { passive: true });
    updateDots();
  }

  if (prevBtn) prevBtn.addEventListener("click", function () { goTo(currentIndex() - 1); });
  if (nextBtn) nextBtn.addEventListener("click", function () { goTo(currentIndex() + 1); });

  fetch("../images/city-recent-work.json")
    .then(function (response) {
      if (!response.ok) throw new Error("manifest missing");
      return response.json();
    })
    .then(function (manifest) { build(manifest[city] || {}); })
    .catch(hideEmpty);
})();
