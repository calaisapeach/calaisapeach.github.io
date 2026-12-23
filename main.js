(() => {
  const homeView = document.getElementById("homeView");
  const worksView = document.getElementById("worksView");
  const navLinks = document.querySelectorAll("nav a");

  function route() {
    const hash = window.location.hash.slice(1);
    const showingWorks = hash === "works";

    homeView.hidden = showingWorks;
    worksView.hidden = !showingWorks;

    navLinks.forEach((link) => link.removeAttribute("aria-current"));
    const currentTarget = showingWorks
      ? "works"
      : hash === "about"
        ? "about"
        : "home";
    const currentLink = document.querySelector(`nav a[href="#${currentTarget}"]`);

    if (currentLink) currentLink.setAttribute("aria-current", "page");

    const target = !showingWorks && hash
      ? document.getElementById(hash)
      : null;

    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  }

  window.addEventListener("hashchange", route);
  route();

  // One shared audio element prevents overlapping playback instances.
  const backgroundAudio = new Audio("assets/audio/background.mp3");
  backgroundAudio.loop = true;
  backgroundAudio.preload = "none";

  const musicButton = document.getElementById("music");

  function syncMusicButton(isPlaying) {
    musicButton.setAttribute("aria-pressed", String(isPlaying));
    musicButton.classList.toggle("is-playing", isPlaying);
  }

  backgroundAudio.addEventListener("play", () => syncMusicButton(true));
  backgroundAudio.addEventListener("pause", () => syncMusicButton(false));
  backgroundAudio.addEventListener("ended", () => syncMusicButton(false));

  musicButton.addEventListener("click", async () => {
    if (!backgroundAudio.paused) {
      backgroundAudio.pause();
      return;
    }

    try {
      await backgroundAudio.play();
    } catch (error) {
      syncMusicButton(false);
      console.error("Background music could not be played:", error);
    }
  });

  // Portfolio image lightbox.
  const lightbox = document.getElementById("lb");
  const lightboxImage = lightbox.querySelector("img");

  worksView.addEventListener("click", (event) => {
    const image = event.target.closest("img.pg");
    if (!image) return;

    lightboxImage.src = image.src;
    lightbox.hidden = false;
    lightbox.scrollTop = 0;
  });

  function closeLightbox() {
    lightbox.hidden = true;
    lightboxImage.removeAttribute("src");
  }

  lightbox.addEventListener("click", closeLightbox);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !lightbox.hidden) closeLightbox();
  });
})();
