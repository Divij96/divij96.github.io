const stage = document.querySelector("#ace-player");
const poster = stage.querySelector(".video-poster");
const posterImage = poster.querySelector("img");
const title = document.querySelector("#video-title");
const description = document.querySelector("#video-description");
const source = document.querySelector(".video-source");
const clips = [...document.querySelectorAll(".clip")];

let selected = clips[0];

function selectClip(clip) {
  selected.removeAttribute("aria-current");
  selected = clip;
  selected.setAttribute("aria-current", "true");

  const name = selected.querySelector(".clip-title").textContent;
  title.textContent = name;
  description.textContent = selected.dataset.description;
  source.href = selected.href;
  poster.href = selected.href;
  posterImage.src = selected.querySelector("img").src;
  poster.setAttribute("aria-label", "Play " + name);
  const previousVideo = stage.querySelector("video");
  if (previousVideo) {
    previousVideo.pause();
    previousVideo.removeAttribute("src");
    previousVideo.load();
  }
  stage.replaceChildren(poster);
  poster.focus({ preventScroll: true });
  stage.scrollIntoView({ block: "nearest" });
}

for (const clip of clips) {
  clip.addEventListener("click", event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (clip !== selected) selectClip(clip);
  });
}

poster.addEventListener("click", event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const name = title.textContent;
  let player;

  if (selected.dataset.src) {
    player = document.createElement("video");
    player.controls = true;
    player.playsInline = true;
    player.poster = posterImage.src;
    player.setAttribute("aria-label", name);
    player.src = selected.dataset.src;
    player.addEventListener("error", () => {
      if (!player.isConnected) return;
      const fallback = document.createElement("a");
      fallback.className = "button button-light";
      fallback.href = source.href;
      fallback.textContent = "Watch on YouTube";
      stage.replaceChildren(fallback);
      fallback.focus({ preventScroll: true });
    }, { once: true });
  } else {
    player = document.createElement("iframe");
    player.title = name;
    player.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    player.allowFullscreen = true;
    player.referrerPolicy = "strict-origin-when-cross-origin";
    player.src = selected.dataset.embed + "?autoplay=1&playsinline=1";
  }

  stage.replaceChildren(player);
  player.focus({ preventScroll: true });
  if (player instanceof HTMLVideoElement) player.play().catch(() => {});
});
