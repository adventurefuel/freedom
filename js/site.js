(function () {
  var header = document.querySelector(".site-header");
  var btn = header && header.querySelector(".menu-btn");
  if (!btn) return;
  function set(open) {
    header.classList.toggle("open", open);
    document.body.classList.toggle("menu-open", open);
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  btn.addEventListener("click", function () { set(!header.classList.contains("open")); });
  header.querySelectorAll(".nav a").forEach(function (a) { a.addEventListener("click", function () { set(false); }); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && header.classList.contains("open")) { set(false); btn.focus(); } });
  window.matchMedia("(min-width: 761px)").addEventListener("change", function (m) { if (m.matches) set(false); });
})();

(function () {
  var cfg = window.FM_CONFIG || {};
  var useDb = !!(cfg.supabaseUrl && cfg.supabaseKey);

  var tables = { prayer: "prayer_requests", visit: "visit_requests", contact: "contact_messages" };

  // Give page: show the online giving button once a link is set in config.js
  var giveBtn = document.querySelector("[data-give-link]");
  if (giveBtn && cfg.giveUrl) {
    giveBtn.href = cfg.giveUrl; giveBtn.hidden = false;
    var soon = document.querySelector("[data-give-soon]"); if (soon) soon.hidden = true;
  }

  // Contact page: prefill from ?topic= (links on the Groups page)
  var topic = new URLSearchParams(location.search).get("topic");
  var names = { children: "Children’s Ministry", outreach: "Community Outreach", marriage: "Marriage Ministry", singles: "Singles Ministry", youth: "Youth Ministry" };
  var msg = document.querySelector('form[data-form="contact"] textarea[name="message"]');
  if (msg && topic && names[topic]) msg.value = "Hi! I'd like to learn more about the " + names[topic] + ".";

  function payload(kind, f) {
    if (kind === "prayer") {
      return { name: f.name.value.trim() || null, request: f.request.value.trim() };
    }
    if (kind === "contact") {
      return { name: f.name.value.trim(), contact: f.contact.value.trim(), message: f.message.value.trim() };
    }
    var svc = f.querySelector('input[name="service"]:checked');
    return { name: f.name.value.trim(), contact: f.contact.value.trim(), service: svc ? svc.value : null };
  }

  function valid(kind, data) {
    if (kind === "prayer") return !!data.request;
    if (kind === "contact") return !!(data.name && data.contact && data.message);
    return !!(data.name && data.contact);
  }

  function mailto(kind, data) {
    var subject = { prayer: "Prayer request", visit: "Plan my visit", contact: "Message from the website" }[kind];
    var body = kind === "prayer"
      ? "Name: " + (data.name || "(not given)") + "\n\n" + data.request
      : kind === "contact"
      ? "Name: " + data.name + "\nContact: " + data.contact + "\n\n" + data.message
      : "Name: " + data.name + "\nContact: " + data.contact + "\nPlanning to come to: " + data.service;
    window.location.href = "mailto:" + cfg.fallbackEmail + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
  }

  function done(form) {
    form.hidden = true;
    var t = form.parentNode.querySelector("[data-thanks]");
    if (t) { t.hidden = false; t.setAttribute("tabindex", "-1"); t.focus(); }
  }

  document.querySelectorAll("form[data-form]").forEach(function (form) {
    var kind = form.getAttribute("data-form");
    var status = form.querySelector("[data-status]");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (form.website && form.website.value) return; // bot trap
      var data = payload(kind, form);
      if (!valid(kind, data)) {
        status.textContent = kind === "prayer" ? "Please share your request." : kind === "contact" ? "Please add your name, a way to reach you and a message." : "Please add your name and a phone or email.";
        return;
      }
      if (!useDb) { mailto(kind, data); done(form); return; }
      var btn = form.querySelector('button[type="submit"]');
      btn.disabled = true; status.textContent = "Sending…";
      fetch(cfg.supabaseUrl + "/rest/v1/" + tables[kind], {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: cfg.supabaseKey,
          Authorization: "Bearer " + cfg.supabaseKey,
          Prefer: "return=minimal"
        },
        body: JSON.stringify(data)
      }).then(function (r) {
        if (!r.ok) throw new Error(r.status);
        status.textContent = ""; done(form);
      }).catch(function () {
        btn.disabled = false;
        status.textContent = "Something went wrong. Opening email instead…";
        setTimeout(function () { mailto(kind, data); }, 800);
      });
    });
  });

  // Resources directory
  var dir = document.getElementById("directory");
  if (!dir) return;
  var search = document.getElementById("res-q");
  var chips = Array.prototype.slice.call(document.querySelectorAll(".chip"));
  var groups = Array.prototype.slice.call(dir.querySelectorAll(".group"));
  var empty = document.getElementById("res-empty");
  var cat = "all";

  function apply() {
    var q = (search.value || "").trim().toLowerCase();
    var shown = 0;
    groups.forEach(function (g) {
      var inCat = cat === "all" || g.getAttribute("data-cat") === cat;
      var title = g.querySelector("h3").textContent.toLowerCase();
      var n = 0;
      g.querySelectorAll("li").forEach(function (li) {
        var hit = inCat && (!q || (li.textContent + " " + title).toLowerCase().indexOf(q) !== -1);
        li.hidden = !hit; if (hit) n++;
      });
      g.hidden = n === 0;
      g.querySelector("[data-count]").textContent = n + (n === 1 ? " resource" : " resources");
      shown += n;
    });
    empty.hidden = shown !== 0;
  }
  chips.forEach(function (c) {
    c.addEventListener("click", function () {
      cat = c.getAttribute("data-cat");
      chips.forEach(function (o) { o.setAttribute("aria-pressed", o === c ? "true" : "false"); });
      apply();
    });
  });
  search.addEventListener("input", apply);
  apply();
})();
