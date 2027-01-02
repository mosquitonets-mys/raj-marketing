/* City Recent Work slider. Uses the same one-photo gallery fit as product pages.
   Loads only files listed in images/city-recent-work.json. */
(function () {
  var section = document.getElementById("recent-work");
  if (!section) return;

  var town = section.getAttribute("data-town") || "this town";
  var city = section.getAttribute("data-city") || "";
  var stage = section.querySelector("[data-recent-track]");
  var controls = section.querySelector("[data-recent-controls]");
  var dotsWrap = section.querySelector("[data-recent-dots]");
  var emptyNote = section.querySelector("[data-recent-empty]");
  var prevBtn = section.querySelector("[data-recent-prev]");
  var nextBtn = section.querySelector("[data-recent-next]");
  var currentIndex = 0;
  var touchStartX = 0;

  function hideEmpty() {
    if (stage) stage.innerHTML = "";
    if (controls) controls.hidden = true;
    if (dotsWrap) {
      dotsWrap.hidden = true;
      dotsWrap.innerHTML = "";
    }
    if (emptyNote) emptyNote.hidden = false;
  }

  function slides() {
    return stage ? stage.querySelectorAll(".pd-slide") : [];
  }

  function showSlide(index) {
    var items = slides();
    if (!items.length) return;
    currentIndex = (index + items.length) % items.length;
    items.forEach(function (slide, i) {
      var video = slide.querySelector("video");
      if (video && i !== currentIndex) video.pause();
      slide.classList.toggle("active", i === currentIndex);
    });
    if (dotsWrap) {
      dotsWrap.querySelectorAll(".pd-dot").forEach(function (dot, i) {
        dot.classList.toggle("active", i === currentIndex);
      });
    }
  }

  function build(media) {
    var photos = (media && media.photos) || [];
    var videos = (media && media.videos) || [];
    if (!photos.length && !videos.length) {
      hideEmpty();
      return;
    }

    if (emptyNote) emptyNote.hidden = true;
    stage.innerHTML = "";

    photos.forEach(function (src) {
      var slide = document.createElement("div");
      slide.className = "pd-slide";
      var img = document.createElement("img");
      img.src = src;
      img.alt = "Recent mosquito net installation in " + town;
      img.loading = "lazy";
      img.decoding = "async";
      img.fetchPriority = "low";
      var webp = src.replace(/\.(jpe?g|png)$/i, ".webp");
      if (webp !== src) {
        var picture = document.createElement("picture");
        var source = document.createElement("source");
        source.srcset = webp;
        source.type = "image/webp";
        picture.appendChild(source);
        picture.appendChild(img);
        slide.appendChild(picture);
      } else {
        slide.appendChild(img);
      }
      stage.appendChild(slide);
    });

    videos.forEach(function (item) {
      var src = typeof item === "string" ? item : item.src;
      var poster = typeof item === "string" ? "" : item.poster || "";
      if (!src) return;
      var slide = document.createElement("div");
      slide.className = "pd-slide";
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
      slide.appendChild(video);
      stage.appendChild(slide);
    });

    var items = slides();
    if (!items.length) {
      hideEmpty();
      return;
    }

    if (controls) controls.hidden = items.length < 2;
    if (dotsWrap) {
      dotsWrap.innerHTML = "";
      dotsWrap.hidden = items.length < 2;
      items.forEach(function (_, index) {
        var dot = document.createElement("button");
        dot.type = "button";
        dot.className = "pd-dot";
        dot.style.minWidth = "24px";
        dot.style.minHeight = "24px";
        dot.setAttribute("aria-label", "Show recent work item " + (index + 1));
        dot.addEventListener("click", function () { showSlide(index); });
        dotsWrap.appendChild(dot);
      });
    }

    showSlide(0);
  }

  if (prevBtn) prevBtn.addEventListener("click", function () { showSlide(currentIndex - 1); });
  if (nextBtn) nextBtn.addEventListener("click", function () { showSlide(currentIndex + 1); });

  if (stage) {
    stage.addEventListener("touchstart", function (event) {
      touchStartX = event.changedTouches[0].clientX;
    }, { passive: true });
    stage.addEventListener("touchend", function (event) {
      var delta = event.changedTouches[0].clientX - touchStartX;
      if (Math.abs(delta) < 40) return;
      showSlide(currentIndex + (delta < 0 ? 1 : -1));
    }, { passive: true });
  }

  fetch("../images/city-recent-work.json")
    .then(function (response) {
      if (!response.ok) throw new Error("manifest missing");
      return response.json();
    })
    .then(function (manifest) { build(manifest[city] || {}); })
    .catch(hideEmpty);
})();
