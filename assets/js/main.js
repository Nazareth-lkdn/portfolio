// Langue
const setLang = (l) => {
  document.documentElement.lang = l;
  document.querySelectorAll('.lang button').forEach(b => b.classList.toggle('on', b.dataset.lang === l));
  // CV en français, Resume en anglais
  document.querySelectorAll('a[data-cv]').forEach(a => a.href = l === 'en' ? 'docs/resume-nazareth-midzrato.pdf' : 'docs/cv-nazareth-midzrato.pdf');
  // Documents disponibles en deux langues
  document.querySelectorAll('a[data-href-en]').forEach(a => {
    if (!a.dataset.hrefFr) a.dataset.hrefFr = a.getAttribute('href');
    a.href = l === 'en' ? a.dataset.hrefEn : a.dataset.hrefFr;
  });
  try { localStorage.setItem('lang', l); } catch (e) {}
};
document.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));
try { const l = localStorage.getItem('lang'); if (l) setLang(l); } catch (e) {}

// Thème clair / sombre
const root = document.documentElement, themeBtn = document.getElementById('theme');
const isDark = () => root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
const paint = () => themeBtn.textContent = isDark() ? '☀' : '☾';
try { const t = localStorage.getItem('theme'); if (t) root.dataset.theme = t; } catch (e) {}
paint();
themeBtn.addEventListener('click', () => {
  root.dataset.theme = isDark() ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
  paint();
});

// Apparition au défilement
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// Formulaire : ouvre le logiciel de messagerie du visiteur (site statique, pas de serveur)
document.getElementById('form').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const body = `${f.get('message')}\n\n— ${f.get('name')} (${f.get('email')})`;
  location.href = `mailto:midznazareth@gmail.com?subject=${encodeURIComponent(f.get('subject') || 'Contact portfolio')}&body=${encodeURIComponent(body)}`;
});

// Galerie des projets CAO (visionneuse plein écran)
const lb = document.getElementById('lightbox');
if (lb && lb.showModal) {
  const lbImg = lb.querySelector('img'), lbCount = lb.querySelector('.lb-count');
  let pics = [], idx = 0, alt = '';
  const show = (i) => {
    idx = (i + pics.length) % pics.length;
    lbImg.src = pics[idx]; lbImg.alt = alt;
    lbCount.textContent = pics.length > 1 ? `${idx + 1} / ${pics.length}` : '';
    lb.querySelector('.lb-prev').hidden = lb.querySelector('.lb-next').hidden = pics.length < 2;
  };
  document.querySelectorAll('.work[data-gallery] .cover').forEach(btn => btn.addEventListener('click', () => {
    pics = btn.closest('.work').dataset.gallery.trim().split(/\s+/);
    alt = btn.querySelector('img').alt;
    show(0); lb.showModal();
  }));
  lb.querySelector('.lb-prev').addEventListener('click', () => show(idx - 1));
  lb.querySelector('.lb-next').addEventListener('click', () => show(idx + 1));
  lb.querySelector('.lb-close').addEventListener('click', () => lb.close());
  lb.addEventListener('click', (e) => { if (e.target === lb) lb.close(); });
  lb.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(idx - 1);
    if (e.key === 'ArrowRight') show(idx + 1);
  });
}

document.getElementById('yr').textContent = new Date().getFullYear();
