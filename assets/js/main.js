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

// Formulaire : envoi direct par email via FormSubmit (site statique, pas de serveur)
const form = document.getElementById('form');
const formStatus = form.querySelector('.form-status');
const say = (fr, en, ok) => {
  formStatus.hidden = false;
  formStatus.className = 'form-status ' + (ok ? 'ok' : 'err');
  formStatus.textContent = document.documentElement.lang === 'en' ? en : fr;
};
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  // Champs manquants ou email invalide : message clair au lieu d'une bulle discrète du navigateur
  const bad = [...form.querySelectorAll('input[name]:not(.hp), textarea')].find(el => !el.checkValidity());
  if (bad) {
    bad.focus();
    say(bad.type === 'email' && bad.value ? 'Adresse email invalide.' : 'Merci de remplir votre nom, votre email et votre message.',
        bad.type === 'email' && bad.value ? 'Invalid email address.' : 'Please fill in your name, email and message.', false);
    return;
  }
  const f = new FormData(form);
  if (f.get('_honey')) return; // robot
  const btn = form.querySelector('button[type=submit]');
  btn.disabled = true;
  say('Envoi en cours…', 'Sending…', true);
  try {
    const res = await fetch('https://formsubmit.co/ajax/midznazareth@gmail.com', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({
        name: f.get('name'),
        email: f.get('email'),
        _replyto: f.get('email'),
        _subject: 'Portfolio — ' + (f.get('subject') || 'Nouveau message'),
        subject: f.get('subject'),
        message: f.get('message'),
        _template: 'table'
      })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || String(data.success) !== 'true') throw new Error(data.message || res.status);
    form.reset();
    say('Merci, votre message a bien été envoyé. Je vous répondrai rapidement.', 'Thank you, your message has been sent. I will get back to you shortly.', true);
  } catch (err) {
    say('L\'envoi a échoué. Écrivez-moi directement à midznazareth@gmail.com.', 'Sending failed. Please email me directly at midznazareth@gmail.com.', false);
  } finally {
    btn.disabled = false;
  }
});

// Galerie des projets CAO (visionneuse plein écran)
const lb = document.getElementById('lightbox');
if (lb && lb.showModal) {
  const lbImg = lb.querySelector('img'), lbVid = lb.querySelector('video'), lbCount = lb.querySelector('.lb-count');
  let pics = [], idx = 0, alt = '';
  const show = (i) => {
    idx = (i + pics.length) % pics.length;
    const isVid = /\.mp4$/i.test(pics[idx]);
    lbVid.pause();
    lbImg.hidden = isVid; lbVid.hidden = !isVid;
    if (isVid) { lbVid.src = pics[idx]; lbVid.play().catch(() => {}); }
    else { lbVid.removeAttribute('src'); lbImg.src = pics[idx]; lbImg.alt = alt; }
    lbCount.textContent = pics.length > 1 ? `${idx + 1} / ${pics.length}` : '';
    lb.querySelector('.lb-prev').hidden = lb.querySelector('.lb-next').hidden = pics.length < 2;
  };
  const open = (work, start) => {
    pics = work.dataset.gallery.trim().split(/\s+/);
    alt = work.querySelector('.cover img').alt;
    show(start); lb.showModal();
  };
  document.querySelectorAll('.work[data-gallery] .cover').forEach(btn => btn.addEventListener('click', () => open(btn.closest('.work'), 0)));
  // Liens « ▶ Simulation » : ouvrent directement la vidéo dans la visionneuse
  document.querySelectorAll('.work[data-gallery] a[data-open]').forEach(a => a.addEventListener('click', (e) => {
    e.preventDefault(); open(a.closest('.work'), +a.dataset.open);
  }));
  lb.addEventListener('close', () => lbVid.pause());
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
