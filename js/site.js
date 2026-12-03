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

  var tables = { prayer: "prayer_requests", visit: "visit_requests" };

  function payload(kind, f) {
    if (kind === "prayer") {
      return { name: f.name.value.trim() || null, request: f.request.value.trim() };
    }
    var svc = f.querySelector('input[name="service"]:checked');
    return { name: f.name.value.trim(), contact: f.contact.value.trim(), service: svc ? svc.value : null };
  }

  function valid(kind, data) {
    return kind === "prayer" ? !!data.request : !!(data.name && data.contact);
  }

  function mailto(kind, data) {
    var subject = kind === "prayer" ? "Prayer request" : "Plan my visit";
    var body = kind === "prayer"
      ? "Name: " + (data.name || "(not given)") + "\n\n" + data.request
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
        status.textContent = kind === "prayer" ? "Please share your request." : "Please add your name and a phone or email.";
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
