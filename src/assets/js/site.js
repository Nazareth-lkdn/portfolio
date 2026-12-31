// Scripts du site — tout le contenu reste lisible sans JavaScript.
(function () {
  // ---------- Menu mobile ----------
  var btn = document.querySelector(".menu");
  var nav = document.getElementById("nav");
  if (btn && nav) {
    btn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.textContent = open ? btn.dataset.close : btn.dataset.open;
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("open")) { btn.click(); btn.focus(); }
    });
  }

  // ---------- Formulaire de contact (Web3Forms, avec secours par messagerie) ----------
  var form = document.getElementById("form");
  if (form) {
    var status = form.querySelector(".form-status");
    var say = function (msg, ok) {
      status.hidden = false;
      status.className = "form-status " + (ok ? "ok" : "err");
      status.textContent = msg;
    };
    var alt = form.querySelector(".form-alt");
    // Secours : ouvre la messagerie du visiteur avec son message déjà rédigé
    var fallback = function (b) {
      var head = b.name + (b.company ? " — " + b.company : "") + "\n" + b.email + "\n\n";
      var link = function (msg) {
        return "mailto:" + form.dataset.mail + "?subject=" + encodeURIComponent(b.subject) + "&body=" + encodeURIComponent((head + msg).replace(/\r?\n/g, "\r\n"));
      };
      var chars = Array.from(b.message), url = link(b.message);
      while (url.length > 1900 && chars.length) {
        chars.length = Math.max(0, chars.length - 40);
        url = link(chars.join("") + "\n" + form.dataset.msgCut);
      }
      alt.querySelector("a").href = url;
      alt.hidden = false;
      say(form.dataset.key ? form.dataset.msgErr : form.dataset.msgReady, !form.dataset.key);
    };
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      alt.hidden = true;
      var fields = form.querySelectorAll("input[required], textarea[required]");
      for (var i = 0; i < fields.length; i++) {
        if (!fields[i].checkValidity()) {
          fields[i].focus();
          say(fields[i].type === "email" && fields[i].value ? form.dataset.msgEmail : form.dataset.msgMissing, false);
          return;
        }
      }
      var f = new FormData(form);
      if (f.get("_honey")) return;
      var body = {};
      f.forEach(function (v, k) { if (k.charAt(0) !== "_") body[k] = v; });
      body.replyto = body.email;
      body.subject = f.get("_prefix") + (body.subject ? " — " + body.subject : "");
      if (!form.dataset.key) { fallback(body); return; }
      var sub = form.querySelector("button[type=submit]");
      sub.disabled = true;
      say(form.dataset.msgSending, true);
      fetch(form.action, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(body)
      }).then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (d) {
          if (!res.ok || String(d.success) !== "true") throw new Error(res.status);
          form.reset();
          say(form.dataset.msgOk, true);
        });
      }).catch(function () {
        fallback(body);
      }).then(function () { sub.disabled = false; });
    });
  }

  // ---------- Filtres (réalisations, galerie) ----------
  var filters = document.querySelectorAll("[data-filter]");
  if (filters.length) {
    var items = document.querySelectorAll("[data-tags]");
    var count = document.querySelector("[data-count]");
    filters.forEach(function (b) {
      b.addEventListener("click", function () {
        var tag = b.dataset.filter, n = 0;
        filters.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        items.forEach(function (it) {
          var show = tag === "all" || it.dataset.tags.split(" ").indexOf(tag) > -1;
          it.hidden = !show; if (show) n++;
        });
        if (count) count.textContent = n;
      });
    });
  }

  // ---------- Visionneuse plein écran (images et vidéos) ----------
  var lb = document.getElementById("lightbox");
  if (lb && lb.showModal) {
    var lbImg = lb.querySelector("img"), lbVid = lb.querySelector("video"), lbCap = lb.querySelector(".lb-cap"), lbCount = lb.querySelector(".lb-count");
    var pics = [], caps = [], idx = 0, opener = null;
    var show = function (i) {
      idx = (i + pics.length) % pics.length;
      var isVid = /\.mp4$/i.test(pics[idx]);
      lbVid.pause();
      lbImg.hidden = isVid; lbVid.hidden = !isVid;
      if (isVid) { lbVid.src = pics[idx]; }
      else { lbVid.removeAttribute("src"); lbImg.src = pics[idx]; lbImg.alt = caps[idx] || ""; }
      lbCap.textContent = caps[idx] || "";
      lbCount.textContent = pics.length > 1 ? (idx + 1) + " / " + pics.length : "";
      lb.querySelector(".lb-prev").hidden = lb.querySelector(".lb-next").hidden = pics.length < 2;
    };
    document.querySelectorAll("[data-gallery]").forEach(function (g) {
      g.querySelectorAll("a[data-i]").forEach(function (a) {
        a.addEventListener("click", function (e) {
          e.preventDefault();
          pics = []; caps = [];
          g.querySelectorAll("a[data-i]").forEach(function (l) { pics.push(l.getAttribute("href")); caps.push(l.dataset.cap || ""); });
          opener = a;
          show(+a.dataset.i);
          lb.showModal();
        });
      });
    });
    lb.addEventListener("close", function () { lbVid.pause(); if (opener) opener.focus(); });
    lb.querySelector(".lb-prev").addEventListener("click", function () { show(idx - 1); });
    lb.querySelector(".lb-next").addEventListener("click", function () { show(idx + 1); });
    lb.querySelector(".lb-close").addEventListener("click", function () { lb.close(); });
    lb.addEventListener("click", function (e) { if (e.target === lb) lb.close(); });
    lb.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") show(idx - 1);
      if (e.key === "ArrowRight") show(idx + 1);
    });
  }
})();

/* Thème clair / sombre (repris de l'ancien site) */
(function () {
  var root = document.documentElement, btn = document.getElementById("theme");
  if (!btn) return;
  var mq = window.matchMedia("(prefers-color-scheme: dark)");
  function isDark() { return root.dataset.theme ? root.dataset.theme === "dark" : mq.matches; }
  function paint() { var d = isDark(); btn.textContent = d ? "☀" : "☾"; btn.setAttribute("aria-pressed", d ? "true" : "false"); }
  btn.addEventListener("click", function () {
    root.dataset.theme = isDark() ? "light" : "dark";
    try { localStorage.setItem("theme", root.dataset.theme); } catch (e) {}
    paint();
  });
  if (mq.addEventListener) mq.addEventListener("change", paint);
  paint();
})();

/* Carrousels : défilement natif, le script ajoute boutons et lecture automatique */
(function () {
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  document.querySelectorAll("[data-carousel]").forEach(function (c) {
    var track = c.querySelector(".car-track"), items = Array.prototype.slice.call(track.children), ui = c.querySelector(".car-ui");
    var pauseBtn = c.querySelector(".car-pause"), auto = c.dataset.carousel === "auto";
    var playing = auto && !calm.matches, held = false, visible = false, timer = null, cur = 0;
    ui.hidden = false;
    function left(i) { return items[i].offsetLeft - items[0].offsetLeft; }
    function nearest() {
      var best = 0;
      items.forEach(function (it, i) { if (Math.abs(left(i) - track.scrollLeft) < Math.abs(left(best) - track.scrollLeft)) best = i; });
      return best;
    }
    function go(d) {
      var end = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4, i = nearest() + d;
      if (d > 0 && end) i = 0;
      if (i < 0) i = items.length - 1;
      if (i >= items.length) i = 0;
      track.scrollTo({ left: left(i), behavior: calm.matches ? "auto" : "smooth" });
    }
    function sync() {
      clearTimeout(timer);
      items.forEach(function (it, i) {
        var v = it.querySelector("video");
        if (!v) return;
        if (i === cur && playing && visible) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause();
      });
      if (playing && visible && !held) timer = setTimeout(function () { go(1); sync(); }, items[cur].querySelector("video") ? 9000 : 5000);
    }
    var t;
    track.addEventListener("scroll", function () { clearTimeout(t); t = setTimeout(function () { cur = nearest(); sync(); }, 120); }, { passive: true });
    c.querySelector(".car-prev").addEventListener("click", function () { go(-1); });
    c.querySelector(".car-next").addEventListener("click", function () { go(1); });
    if (!auto) return;
    function paint() { pauseBtn.classList.toggle("off", !playing); pauseBtn.setAttribute("aria-label", playing ? pauseBtn.dataset.pause : pauseBtn.dataset.play); }
    pauseBtn.addEventListener("click", function () { playing = !playing; paint(); sync(); });
    c.addEventListener("mouseenter", function () { held = true; sync(); });
    c.addEventListener("mouseleave", function () { held = false; sync(); });
    track.addEventListener("focus", function () { held = true; sync(); });
    track.addEventListener("blur", function () { held = false; sync(); });
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; sync(); }, { threshold: 0.4 }).observe(c);
    paint();
  });
})();

/* Bandeau défilant : bouton pause */
(function () {
  document.querySelectorAll(".band").forEach(function (b) {
    var btn = b.querySelector(".band-btn");
    btn.hidden = false;
    btn.addEventListener("click", function () {
      var off = b.classList.toggle("off");
      btn.classList.toggle("off", off);
      btn.setAttribute("aria-label", off ? btn.dataset.play : btn.dataset.pause);
    });
  });
})();
