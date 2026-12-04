// Posts a waitlist entry straight to Supabase (public.waitlist accepts INSERT only, see migration 12).
(function () {
  var cfg = window.ARTHAI_WAITLIST || {};
  var form = document.getElementById("waitlist");
  var status = document.getElementById("status");
  if (!form) return;

  var params = new URLSearchParams(location.search);
  var source = [params.get("utm_source"), params.get("utm_campaign")].filter(Boolean).join(" / ").slice(0, 120) || null;

  function say(text, kind) {
    status.textContent = text;
    status.className = "status" + (kind ? " " + kind : "");
  }

  function clean(v) { v = (v || "").trim(); return v === "" ? null : v; }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var f = form.elements;
    if (f.website.value) return; // bots fill the hidden field

    var name = clean(f.name.value), email = clean(f.email.value);
    var phone = clean(f.phone.value);
    if (phone) phone = phone.replace(/[^\d+ ]/g, "");
    if (!name) return say("Please add your name.", "err"), f.name.focus();
    if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return say("Please check your email address.", "err"), f.email.focus();
    if (phone && !/^\+?[0-9 ]{10,16}$/.test(phone)) return say("Please check your WhatsApp number, or leave it empty.", "err"), f.phone.focus();
    if (!f.consent.checked) return say("Please tick the box so we can contact you.", "err"), f.consent.focus();

    var button = form.querySelector("button");
    button.disabled = true;
    say("Adding you…");

    fetch(cfg.url + "/rest/v1/waitlist", {
      method: "POST",
      headers: { apikey: cfg.key, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify({
        name: name, email: email, phone: phone, city: clean(f.city.value),
        portfolio: clean(f.portfolio.value), consent: true, source: source
      })
    }).then(function (res) {
      if (res.ok || res.status === 409) {
        var again = res.status === 409;
        form.parentNode.innerHTML =
          '<div class="done"><h2>' + (again ? "You're already on the list" : "You're on the list") + "</h2>" +
          "<p>Thank you. We will write to you before the beta starts in April 2027.</p></div>";
        return;
      }
      throw new Error("HTTP " + res.status);
    }).catch(function () {
      button.disabled = false;
      say("Something went wrong. Please try again, or email hello@arthai.in.", "err");
    });
  });
})();
