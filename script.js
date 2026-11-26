/* =====================================================================
   SCRIPT.JS – how the page MOVES
   ---------------------------------------------------------------------
   1. SETTINGS  ← the only part you normally need to edit
   2. Small helpers
   3. Headline animation
   4. Scroll effects
   5. Cursor + parallax (laptop)
   6. Mandala drawings
   7. Sai singing + song
   8. "Me as a…" rows
   9. Full-screen picture viewer
   ===================================================================== */


/* ---------- 1. SETTINGS ---------- */

// The song that plays when someone taps Sai.
// Put your mp3 inside the "audio" folder and keep this name (or change it here).
const SONG_FILE = "audio/alaipayuthey.mp3";

// Optional: link each "Me as a…" row to a separate page.
// Leave "" to keep the built-in gallery (Photographer, Illustrator)
// or the "coming soon" message (Designer, Artist).
// Example:  designer: "https://yourname.com/designer"
const WORK_PAGES = {
  designer: "",
  artist: "",
  photographer: "",
  illustrator: ""
};


/* ---------- 2. SMALL HELPERS ---------- */

// $(".thing") → list of all matching elements
const $ = (selector, parent = document) => Array.from(parent.querySelectorAll(selector));

// Shows a small message at the bottom of the screen
function toast(message) {
  const box = document.getElementById("toast");
  box.textContent = message;
  box.classList.add("on");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => box.classList.remove("on"), 2600);
}


/* ---------- 3. HEADLINE ANIMATION ---------- */
// Splits "Hello, I'm Sushmieta" into letters so each one can rise in.

const headline = document.getElementById("hi");
let letterNumber = 0;
headline.innerHTML = headline.textContent
  .split(" ")
  .map(word =>
    '<span class="w" aria-hidden="true">' +
    word.split("").map(letter => `<span class="c" style="--i:${letterNumber++}">${letter}</span>`).join("") +
    "</span>"
  )
  .join(" ");


/* ---------- 4. SCROLL EFFECTS ---------- */

// Fade things in when they scroll into view (anything with class "rv")
const revealer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("in");
      revealer.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });
$(".rv").forEach(el => revealer.observe(el));

// Thin progress line at the top of the page
const progressBar = document.getElementById("bar");
addEventListener("scroll", () => {
  const scrollable = document.documentElement.scrollHeight - innerHeight;
  progressBar.style.transform = `scaleX(${scrollable > 0 ? scrollY / scrollable : 0})`;
}, { passive: true });


/* ---------- 5. CURSOR + PARALLAX (laptop only) ---------- */

const cursor = document.getElementById("cur");
let mouseX = 0, mouseY = 0, cursorX = 0, cursorY = 0;

addEventListener("pointermove", e => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  // Things with data-d="number" drift slightly as the mouse moves
  const dx = e.clientX / innerWidth - 0.5;
  const dy = e.clientY / innerHeight - 0.5;
  $("[data-d]").forEach(el => {
    const strength = Number(el.dataset.d);
    el.style.translate = `${dx * strength}px ${dy * strength}px`;
  });
});

// The soft circle glides after the mouse
(function followMouse() {
  cursorX += (mouseX - cursorX) * 0.18;
  cursorY += (mouseY - cursorY) * 0.18;
  cursor.style.transform = `translate(${cursorX}px, ${cursorY}px)`;
  requestAnimationFrame(followMouse);
})();

// It grows over links and buttons
$("a, .girl, .tags span").forEach(el => {
  el.addEventListener("pointerenter", () => cursor.classList.add("big"));
  el.addEventListener("pointerleave", () => cursor.classList.remove("big"));
});


/* ---------- 6. MANDALA DRAWINGS ---------- */
// Draws the spinning mandalas (every element with class "mandala").

const MANDALA_COLOURS = ["#e0457b", "#12898c", "#f08a24", "#fff6d6", "#2f7a3d"];

function drawMandala() {
  let svg = '<svg viewBox="-100 -100 200 200" width="100%" height="100%" aria-hidden="true">';
  svg += '<circle r="96" fill="none" stroke="#8e1b2b" stroke-width="2" stroke-dasharray="2 6"/>';
  for (let i = 0; i < 16; i++) {   // outer petals
    const colour = MANDALA_COLOURS[i % 2 ? 1 : 0];
    svg += `<ellipse cy="-74" rx="8" ry="20" fill="${colour}" stroke="#3a1f14" stroke-width="1.5" transform="rotate(${i * 22.5})"/>`;
    svg += `<circle cy="-94" r="3" fill="#f08a24" transform="rotate(${i * 22.5})"/>`;
  }
  for (let i = 0; i < 8; i++) {    // inner petals
    const colour = MANDALA_COLOURS[i % 2 ? 2 : 3];
    svg += `<path d="M0-52C14-40 14-24 0-14C-14-24-14-40 0-52Z" fill="${colour}" stroke="#3a1f14" stroke-width="1.5" transform="rotate(${i * 45})"/>`;
  }
  return svg + '<circle r="12" fill="#8e1b2b"/><circle r="5" fill="#f08a24"/></svg>';
}
$(".mandala").forEach(el => { el.innerHTML = drawMandala(); });


/* ---------- 7. SAI SINGING + SONG ---------- */

const stage = document.querySelector(".stage");
const girl = document.getElementById("girl");
const NOTE_SYMBOLS = ["♪", "♫", "♬", "♩"];

// One musical note floats away from the microphone
function floatNote() {
  const note = document.createElement("span");
  note.className = "note";
  note.textContent = NOTE_SYMBOLS[Math.floor(Math.random() * NOTE_SYMBOLS.length)];
  note.style.setProperty("--dx", (-20 - Math.random() * 150) + "px");
  note.style.setProperty("--dy", (-(40 + Math.random() * 190)) + "px");
  note.style.setProperty("--r", (Math.random() * 50 - 25) + "deg");
  note.style.color = Math.random() > 0.5 ? "var(--accent)" : "var(--ink)";
  stage.appendChild(note);
  note.addEventListener("animationend", () => note.remove());
}

// A note every second, all the time
setInterval(() => { if (!document.hidden) floatNote(); }, 900);

// "Louder" burst (used when there is no song file): fast mouth + a flurry of notes
function louderBurst() {
  girl.classList.add("loud");
  for (let i = 0; i < 8; i++) setTimeout(floatNote, i * 90);
  clearTimeout(louderBurst.timer);
  louderBurst.timer = setTimeout(() => girl.classList.remove("loud"), 2600);
}

// The song
const song = SONG_FILE ? new Audio(SONG_FILE) : null;
if (song) {
  song.addEventListener("pause", () => girl.classList.remove("loud"));
  song.addEventListener("ended", () => girl.classList.remove("loud"));
  // extra notes while the song plays
  setInterval(() => { if (!song.paused) floatNote(); }, 350);
}

// Tap (or press Enter/Space on) Sai: play or pause the song
function toggleSong() {
  const hint = document.querySelector(".hint");
  if (hint) hint.remove();

  if (!song) { louderBurst(); return; }
  if (!song.paused) { song.pause(); return; }

  song.play()
    .then(() => girl.classList.add("loud"))
    .catch(() => {
      louderBurst();
      toast("Song not found. Put your mp3 in the audio folder as alaipayuthey.mp3");
    });
}
girl.addEventListener("click", toggleSong);
girl.addEventListener("keydown", e => {
  if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggleSong(); }
});


/* ---------- 8. "ME AS A…" ROWS ---------- */

$("[data-k]").forEach(link => {
  const row = link.parentNode;
  const pageUrl = WORK_PAGES[link.dataset.k];

  if (pageUrl) { link.href = pageUrl; return; }          // you added a link → go there

  link.addEventListener("click", e => {
    e.preventDefault();
    if (row.querySelector(".gal")) {                      // has a gallery → open/close it
      link.setAttribute("aria-expanded", row.classList.toggle("open"));
    } else {
      toast("This works page is coming soon");
    }
  });
});


/* ---------- 9. FULL-SCREEN PICTURE VIEWER ---------- */

const viewer = document.getElementById("lb");
const viewerImage = viewer.querySelector("img");
const viewerCaption = viewer.querySelector("p");
let currentSet = [], currentIndex = 0;

function showPicture(index) {
  currentIndex = (index + currentSet.length) % currentSet.length;
  const button = currentSet[currentIndex];
  viewerImage.src = button.querySelector("img").src;
  viewerImage.alt = button.dataset.cap;
  viewerCaption.textContent = button.dataset.cap;
}
function closeViewer() { viewer.classList.remove("on"); }

$(".th").forEach(button => {
  button.addEventListener("click", () => {
    currentSet = $(".th", button.closest(".grid"));       // pictures in the same gallery
    showPicture(currentSet.indexOf(button));
    viewer.classList.add("on");
  });
});

viewer.querySelector(".x").onclick = closeViewer;
viewer.querySelector(".pv").onclick = () => showPicture(currentIndex - 1);
viewer.querySelector(".nx").onclick = () => showPicture(currentIndex + 1);
viewer.addEventListener("click", e => { if (e.target === viewer) closeViewer(); });

// Keyboard: Esc closes, arrow keys move
addEventListener("keydown", e => {
  if (!viewer.classList.contains("on")) return;
  if (e.key === "Escape") closeViewer();
  if (e.key === "ArrowLeft") showPicture(currentIndex - 1);
  if (e.key === "ArrowRight") showPicture(currentIndex + 1);
});

// Swipe on a phone
let touchStartX = 0;
viewer.addEventListener("touchstart", e => { touchStartX = e.touches[0].clientX; }, { passive: true });
viewer.addEventListener("touchend", e => {
  const moved = e.changedTouches[0].clientX - touchStartX;
  if (Math.abs(moved) > 50) showPicture(currentIndex + (moved < 0 ? 1 : -1));
});
