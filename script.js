
/* =================================
   RAJ MARKETING - WEBSITE SCRIPT
================================= */

// CURRENT YEAR
const yearElement = document.getElementById("year");

if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}


// SMOOTH NAVIGATION
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener("click", function (event) {
    const targetId = this.getAttribute("href");

    if (targetId.length > 1) {
      const target = document.querySelector(targetId);

      if (target) {
        event.preventDefault();

        target.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });
      }
    }
  });
});


// REVEAL ANIMATION
const revealElements = document.querySelectorAll(
  ".product-card, .benefit, .about-content, .intro-section, .recent-work-card"
);

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12
  });

  revealElements.forEach(element => {
    element.classList.add("reveal");
    observer.observe(element);
  });
}


// PRODUCT AND RECENT WORK SLIDER ARROWS
document.querySelectorAll(
  "[data-scroll-target][data-direction]"
).forEach(button => {

  button.addEventListener("click", () => {
    const target = document.getElementById(
      button.dataset.scrollTarget
    );

    const direction = Number(
      button.dataset.direction || 1
    );

    if (target) {
      const firstSlide = target.querySelector(
        ".product-card, .recent-gallery-slide"
      );

      const step = firstSlide
        ? firstSlide.getBoundingClientRect().width + 24
        : target.clientWidth * 0.9;

      target.scrollBy({
        left: direction * step,
        behavior: "smooth"
      });
    }
  });
});


// =================================
// ABOUT US - 10 VIDEO SLIDER
// PLAY COMPLETE VIDEO THEN NEXT
// =================================

const aboutSlider = document.getElementById(
  "aboutVideoSlider"
);

if (aboutSlider) {

  const slides = Array.from(
    aboutSlider.querySelectorAll(".about-video-slide")
  );

  const videos = slides.map(slide =>
    slide.querySelector("video")
  );

  const previousButton = document.getElementById(
    "aboutVideoPrev"
  );

  const nextButton = document.getElementById(
    "aboutVideoNext"
  );

  const positionText = document.getElementById(
    "aboutVideoPosition"
  );

  let currentAboutVideo = 0;


  // Disable looping so the ended event can work
  videos.forEach(video => {
    if (video) {
      video.loop = false;
      video.muted = false;
      video.playsInline = true;
      video.preload = "metadata";
    }
  });


  // SHOW SELECTED VIDEO
  function showAboutVideo(index, autoplay = true) {

    if (!slides.length) return;

    currentAboutVideo =
      (index + slides.length) % slides.length;

    slides.forEach((slide, i) => {

      const video = videos[i];

      if (i === currentAboutVideo) {

        slide.classList.add("is-active");
        slide.style.display = "block";

        if (video) {
          video.pause();
          video.currentTime = 0;

          if (autoplay) {
            const playPromise = video.play();

            if (playPromise !== undefined) {
              playPromise.catch(() => {
                // User can press the video play button
              });
            }
          }
        }

      } else {

        slide.classList.remove("is-active");
        slide.style.display = "none";

        if (video) {
          video.pause();
          video.currentTime = 0;
        }
      }
    });


    // UPDATE VIDEO NUMBER
    if (positionText) {
      positionText.textContent =
        String(currentAboutVideo + 1).padStart(2, "0") +
        " / " +
        String(slides.length).padStart(2, "0");
    }
  }


  // AUTOMATICALLY PLAY NEXT WHEN VIDEO ENDS
  videos.forEach((video, index) => {

    if (!video) return;

    video.addEventListener("ended", () => {

      if (index === currentAboutVideo) {
        showAboutVideo(currentAboutVideo + 1);
      }

    });

  });


  // NEXT ARROW
  if (nextButton) {
    nextButton.addEventListener("click", () => {
      showAboutVideo(currentAboutVideo + 1);
    });
  }


  // PREVIOUS ARROW
  if (previousButton) {
    previousButton.addEventListener("click", () => {
      showAboutVideo(currentAboutVideo - 1);
    });
  }


  // START FIRST VIDEO
  showAboutVideo(0);

}


// WEBSITE LOADED
console.log("Raj Marketing Website Loaded Successfully");
