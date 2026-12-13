// Year in the footer
document.getElementById('year').textContent = new Date().getFullYear();

// Show initials when assets/me.jpg is missing
const photo = document.getElementById('photo');
const initials = document.getElementById('initials');
function showInitials() { photo.hidden = true; initials.hidden = false; }
photo.addEventListener('error', showInitials);
if (photo.complete && photo.naturalWidth === 0) showInitials();

// Hide the CV button when assets/cv.pdf is not uploaded yet
const cvBtn = document.getElementById('cv-btn');
fetch(cvBtn.getAttribute('href'), { method: 'HEAD' })
  .then(r => { if (!r.ok) cvBtn.hidden = true; })
  .catch(() => { cvBtn.hidden = true; });

// Mobile menu
const menuBtn = document.querySelector('.menu-btn');
const links = document.querySelector('.links');
menuBtn.addEventListener('click', () => {
  const open = links.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', open);
});
links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => links.classList.remove('open')));

// Fade sections in while scrolling
const io = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('show'); io.unobserve(e.target); } }), { threshold: 0.12 });
document.querySelectorAll('.section').forEach(s => { s.classList.add('reveal'); io.observe(s); });
