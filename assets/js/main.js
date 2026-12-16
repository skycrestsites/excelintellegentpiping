/* Excel Loading — Intelligent Piping Division */
(function () {
  "use strict";

  /* ------------------------------------------------------------------
     Form delivery
     Set FORM_ENDPOINT to a form backend URL (Formspree, Basin, Getform,
     your own API, …) that accepts a POST of form fields and returns 2xx.
     While it is empty, submissions open the visitor's mail app with the
     message pre-filled to info@excelloading.com instead.
     ------------------------------------------------------------------ */
  var FORM_ENDPOINT = "";
  var FALLBACK_EMAIL = "info@excelloading.com";

  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- Mobile menu ---------------- */
  var burger = document.querySelector(".burger");
  var menu = document.getElementById("mobile-menu");
  var burgerLabel = document.querySelector(".js-burger-label");

  function setMenu(open) {
    document.body.classList.toggle("menu-open", open);
    burger.setAttribute("aria-expanded", String(open));
    if (burgerLabel) burgerLabel.textContent = open ? "Close Menu" : "Open Menu";
    if (menu) menu.inert = !open;
  }

  if (burger && menu) {
    menu.inert = true;
    burger.addEventListener("click", function () {
      setMenu(!document.body.classList.contains("menu-open"));
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && document.body.classList.contains("menu-open")) {
        setMenu(false);
        burger.focus();
      }
    });
    window.matchMedia("(min-width: 992px)").addEventListener("change", function (mq) {
      if (mq.matches) setMenu(false);
    });
  }

  /* ---------------- Fit-to-width hero lines ----------------
     Every hero line is scaled so it spans exactly the width of its
     column, as on the original site. CSS gives a close first guess. */
  var fitEls = Array.prototype.slice.call(document.querySelectorAll(".hero-title .fit"));

  function textWidth(el) {
    var range = document.createRange();
    range.selectNodeContents(el);
    return range.getBoundingClientRect().width;
  }

  function fitAll() {
    fitEls.forEach(function (el) {
      var box = el.closest(".hero-copy");
      if (!box) return;
      var target = box.clientWidth;
      el.style.fontSize = "100px";
      var w = textWidth(el);
      if (w > 0) el.style.fontSize = (100 * target / w).toFixed(2) + "px";
    });
  }

  if (fitEls.length) {
    var fitTimer;
    var refit = function () {
      clearTimeout(fitTimer);
      fitTimer = setTimeout(fitAll, 60);
    };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitAll);
    else window.addEventListener("load", fitAll);
    fitAll();
    window.addEventListener("resize", refit);
  }

  /* ---------------- Hero background video ----------------
     Desktop only (mobile shows the still image, like the original). */
  var video = document.querySelector(".hero-media video");
  if (video && !reduceMotion && window.matchMedia("(min-width: 768px)").matches) {
    video.src = video.getAttribute("data-src");
    video.addEventListener("playing", function () { video.classList.add("is-playing"); }, { once: true });
    var p = video.play();
    if (p && p.catch) p.catch(function () { /* autoplay blocked: keep the still image */ });
  }

  /* ---------------- Forms ---------------- */
  var LABELS = {
    first_name: "First Name",
    last_name: "Last Name",
    company: "Company",
    phone: "Phone",
    email: "Email",
    message: "Message"
  };

  function clearErrors(form) {
    form.querySelectorAll(".field-error").forEach(function (n) { n.remove(); });
    form.querySelectorAll(".is-invalid").forEach(function (n) {
      n.classList.remove("is-invalid");
      n.removeAttribute("aria-invalid");
    });
  }

  function showError(input, msg) {
    input.classList.add("is-invalid");
    input.setAttribute("aria-invalid", "true");
    var err = document.createElement("span");
    err.className = "field-error";
    err.textContent = msg;
    input.insertAdjacentElement("afterend", err);
  }

  function validate(form) {
    clearErrors(form);
    var firstBad = null;
    form.querySelectorAll("input[required], textarea[required], input[type=email]").forEach(function (input) {
      var name = LABELS[input.name] || "This field";
      var val = input.value.trim();
      var msg = "";
      if (input.required && !val) msg = name + " is required.";
      else if (input.type === "email" && val && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) msg = "Email is not valid. Email addresses should follow the format user@domain.com.";
      if (msg) {
        showError(input, msg);
        firstBad = firstBad || input;
      }
    });
    if (firstBad) firstBad.focus();
    return !firstBad;
  }

  function toMailto(data) {
    var name = [data.first_name, data.last_name].filter(Boolean).join(" ");
    var lines = [];
    Object.keys(LABELS).forEach(function (k) {
      if (data[k]) lines.push(LABELS[k] + ": " + data[k]);
    });
    return "mailto:" + FALLBACK_EMAIL +
      "?subject=" + encodeURIComponent("Website inquiry" + (name ? " from " + name : "")) +
      "&body=" + encodeURIComponent(lines.join("\n"));
  }

  document.querySelectorAll("form[data-form]").forEach(function (form) {
    var status = form.querySelector(".form-status");
    var btn = form.querySelector("button[type=submit]");

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validate(form)) return;

      var fd = new FormData(form);
      if (fd.get("_gotcha")) return; // bot
      fd.delete("_gotcha");
      fd.append("form", form.getAttribute("data-form"));
      fd.append("page", location.pathname);

      var data = {};
      fd.forEach(function (v, k) { data[k] = String(v).trim(); });

      if (!FORM_ENDPOINT) {
        window.location.href = toMailto(data);
        status.textContent = "Your email app should open with your message ready to send.";
        return;
      }

      btn.disabled = true;
      status.textContent = "Sending…";

      fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: fd
      }).then(function (res) {
        if (!res.ok) throw new Error(res.status);
        form.reset();
        form.querySelectorAll(".field, fieldset, button").forEach(function (n) { n.hidden = true; });
        status.classList.add("form-success");
        status.textContent = "Thank you! We’ll be in touch shortly.";
      }).catch(function () {
        btn.disabled = false;
        status.innerHTML = "";
        status.append("Something went wrong. Please email ");
        var a = document.createElement("a");
        a.href = toMailto(data);
        a.textContent = FALLBACK_EMAIL;
        status.append(a, " or call (877) 277-7287.");
      });
    });
  });

  root.classList.add("js");
})();
