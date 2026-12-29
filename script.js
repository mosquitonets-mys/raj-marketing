/* RAJ MARKETING - COMPONENT LOADER + SITE INTERACTIONS */
(async function () {
  function siteBase() {
    const path = window.location.pathname;
    if (path.includes("/products/") || path.includes("/areas/")) return "../";
    return "";
  }

  async function loadComponent(id, file) {
    const el = document.getElementById(id);
    if (!el) return;
    try {
      const response = await fetch(file);
      if (!response.ok) throw new Error(`${file}: ${response.status}`);
      el.innerHTML = await response.text();
    } catch (error) {
      console.error("Component loading error:", error);
    }
  }
  const base = siteBase();
  await Promise.all([
    loadComponent("site-header", base + "header.html"),
    loadComponent("site-footer", base + "footer.html")
  ]);

  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  document.addEventListener("click", event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    const target = document.querySelector(link.getAttribute("href"));
    if (target) { event.preventDefault(); target.scrollIntoView({behavior:"smooth", block:"start"}); }
  });

  document.querySelectorAll("[data-scroll-target][data-direction]").forEach(button => {
    button.addEventListener("click", () => {
      const target = document.getElementById(button.dataset.scrollTarget);
      if (!target) return;
      const slide = target.querySelector(".product-card, .recent-gallery-slide");
      const gap = 24;
      const step = slide ? slide.getBoundingClientRect().width + gap : target.clientWidth * .9;
      target.scrollBy({left:Number(button.dataset.direction || 1)*step, behavior:"smooth"});
    });
  });

  const track = document.getElementById("aboutVideoTrack");
  const count = document.getElementById("aboutVideoCount");
  if (track) {
    const slides = [...track.querySelectorAll(".about-video-slide")];
    const videos = slides.map(s => s.querySelector("video"));
    let active = 0;
    function showVideo(next, autoplay=false) {
      active = (next + slides.length) % slides.length;
      track.scrollTo({left:slides[active].offsetLeft-track.offsetLeft, behavior:"smooth"});
      videos.forEach((v,i) => { if (i !== active) { v.pause(); v.currentTime = 0; } });
      if (count) count.textContent = `${String(active+1).padStart(2,"0")} / ${String(slides.length).padStart(2,"0")}`;
      if (autoplay && videos[active]) videos[active].play().catch(()=>{});
    }
    document.getElementById("aboutVideoPrev")?.addEventListener("click",()=>showVideo(active-1));
    document.getElementById("aboutVideoNext")?.addEventListener("click",()=>showVideo(active+1));
    videos.forEach((video,i)=>video.addEventListener("ended",()=>{if(i===active) showVideo(active+1,true);}));
    showVideo(0);
  }

  const reveal = document.querySelectorAll(".product-card, .benefit, .about-content, .intro-section, .recent-work-card");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if(entry.isIntersecting){entry.target.classList.add("visible");observer.unobserve(entry.target);}
    }), {threshold:.12});
    reveal.forEach(el=>{el.classList.add("reveal");observer.observe(el);});
  }
  document.querySelectorAll(".product-photo").forEach(img => {
    const hide=()=>{const p=img.parentElement.querySelector(".product-placeholder");if(p)p.style.display="none";};
    if(img.complete && img.naturalWidth>0)hide(); else img.addEventListener("load",hide,{once:true});
  });
  console.log("Raj Marketing website ready");
})();
