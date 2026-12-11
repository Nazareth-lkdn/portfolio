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

  // ---------- Formulaire de contact (FormSubmit, sans serveur) ----------
  var form = document.getElementById("form");
  if (form) {
    var status = form.querySelector(".form-status");
    var say = function (msg, ok) {
      status.hidden = false;
      status.className = "form-status " + (ok ? "ok" : "err");
      status.textContent = msg;
    };
    form.addEventListener("submit", function (e) {
      e.preventDefault();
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
      var sub = form.querySelector("button[type=submit]");
      sub.disabled = true;
      say(form.dataset.msgSending, true);
      var body = {};
      f.forEach(function (v, k) { if (k !== "_honey") body[k] = v; });
      body._replyto = body.email;
      if (body.subject) body._subject = body._subject + " — " + body.subject;
      fetch(form.dataset.ajax, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(body)
      }).then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (d) {
          if (!res.ok || String(d.success) !== "true") throw new Error(d.message || res.status);
          form.reset();
          say(form.dataset.msgOk, true);
        });
      }).catch(function () {
        say(form.dataset.msgErr, false);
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
