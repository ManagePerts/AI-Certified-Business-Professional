// ===== 1. Load the photo: assets/me.png, me.jpg, me.jpeg, me.webp, me.gif or me.heic =====
// Put ONE image called "me" in the assets folder. Any of these types works.
const PHOTO_NAMES = ["me.png", "me.jpg", "me.jpeg", "me.webp", "me.gif", "me.avif",
                     "me.PNG", "me.JPG", "me.JPEG", "me.heic", "me.HEIC", "me.heif"];
const img = document.getElementById("me");
const msg = document.getElementById("photo-msg");

function tryLoad(src) {
  return new Promise((resolve) => {
    const test = new Image();
    test.onload = () => resolve(true);
    test.onerror = () => resolve(false);
    test.src = src;
  });
}

// HEIC (iPhone photos) shows only in Safari. In other browsers we convert it
// with the free heic2any library. This works on GitHub Pages or a local server,
// not when you double-click index.html. Easiest fix: save the photo as PNG or JPG.
async function convertHeic(src) {
  try {
    await new Promise((ok, fail) => {
      const s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/heic2any@0.0.4/dist/heic2any.min.js";
      s.onload = ok; s.onerror = fail;
      document.head.appendChild(s);
    });
    const file = await (await fetch(src)).blob();
    const jpg = await heic2any({ blob: file, toType: "image/jpeg", quality: 0.9 });
    return URL.createObjectURL(jpg);
  } catch (e) {
    return null;
  }
}

async function loadPhoto() {
  for (const name of PHOTO_NAMES) {
    const src = "assets/" + name;
    if (await tryLoad(src)) { img.src = src; return; }
  }
  // Nothing displayed yet: maybe a HEIC file that this browser cannot show
  for (const name of ["me.heic", "me.HEIC", "me.heif"]) {
    const url = await convertHeic("assets/" + name);
    if (url) { img.src = url; return; }
  }
  img.style.visibility = "hidden";
  msg.hidden = false;
  msg.textContent = "Add your photo as assets/me.png (or .jpg). HEIC photos: save as JPG first.";
}
loadPhoto();

// ===== 2. Typing effect for your roles =====
const ROLES = ["Your Role", "Second strength", "Third strength"];
const typed = document.getElementById("typed");
let r = 0, c = 0, deleting = false;
function type() {
  const word = ROLES[r];
  typed.textContent = word.slice(0, c);
  if (!deleting && c < word.length) c++;
  else if (deleting && c > 0) c--;
  else if (!deleting) { deleting = true; return setTimeout(type, 1500); }
  else { deleting = false; r = (r + 1) % ROLES.length; }
  setTimeout(type, deleting ? 45 : 90);
}
type();

// ===== 3. Reveal sections when they scroll into view =====
const observer = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("show");
    const n = e.target.querySelector("[data-count]");
    if (n) countUp(n);
    observer.unobserve(e.target);
  });
}, { threshold: 0.15 });
document.querySelectorAll(".reveal").forEach((el, i) => {
  el.style.transitionDelay = (i % 4) * 0.1 + "s";
  observer.observe(el);
});

// Numbers count up from 0
function countUp(el) {
  const target = +el.dataset.count;
  let now = 0;
  const step = Math.max(1, Math.ceil(target / 40));
  const timer = setInterval(() => {
    now = Math.min(target, now + step);
    el.textContent = now + "+";
    if (now === target) clearInterval(timer);
  }, 30);
}

// ===== 4. Scroll effects: progress bar, sticky nav, moving blobs, active link =====
const bar = document.getElementById("progress");
const nav = document.querySelector(".nav");
const blobs = document.querySelectorAll(".blob");
const links = document.querySelectorAll(".nav nav a");
window.addEventListener("scroll", () => {
  const y = window.scrollY;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  bar.style.width = (y / max) * 100 + "%";
  nav.classList.toggle("scrolled", y > 40);
  blobs.forEach((b, i) => (b.style.transform = `translateY(${y * (i ? -0.2 : 0.3)}px)`));
  document.querySelectorAll("section[id]").forEach((s) => {
    if (y >= s.offsetTop - 200) {
      links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + s.id));
    }
  });
});

document.getElementById("year").textContent = new Date().getFullYear();
