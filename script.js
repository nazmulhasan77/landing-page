/* ===== Pure Potato Starch Powder ল্যান্ডিং পেজ — interaction ===== */
(function () {
  "use strict";

  /* ---- ইংরেজি সংখ্যা → বাংলা সংখ্যা ---- */
  var BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  function toBn(value) {
    return String(value).replace(/[0-9]/g, function (d) {
      return BN_DIGITS[+d];
    });
  }
  function pad(n) {
    return n < 10 ? "0" + n : "" + n;
  }
  function formatTaka(n) {
    return toBn(n.toLocaleString("en-US")) + "৳";
  }

  /* ---- কাউন্টডাউন টাইমার (প্রতি ভিজিটর অনুযায়ী স্থায়ী) ---- */
  var OFFER_DURATION = 2 * 24 * 60 * 60 * 1000; // ২ দিন
  var DEADLINE_KEY = "potato_starch_offer_deadline";

  function getDeadline() {
    var saved = 0;
    try { saved = parseInt(localStorage.getItem(DEADLINE_KEY), 10) || 0; } catch (e) {}
    if (!saved || saved < Date.now()) {
      saved = Date.now() + OFFER_DURATION;
      try { localStorage.setItem(DEADLINE_KEY, String(saved)); } catch (e) {}
    }
    return saved;
  }

  var deadline = getDeadline();
  var cd = document.getElementById("countdown");
  var cells = {
    days: cd.querySelector('[data-unit="days"]'),
    hours: cd.querySelector('[data-unit="hours"]'),
    minutes: cd.querySelector('[data-unit="minutes"]'),
    seconds: cd.querySelector('[data-unit="seconds"]')
  };

  function tick() {
    var diff = deadline - Date.now();
    if (diff < 0) diff = 0;
    var totalSec = Math.floor(diff / 1000);
    var days = Math.floor(totalSec / 86400);
    var hours = Math.floor((totalSec % 86400) / 3600);
    var minutes = Math.floor((totalSec % 3600) / 60);
    var seconds = totalSec % 60;

    cells.days.textContent = pad(days);
    cells.hours.textContent = pad(hours);
    cells.minutes.textContent = pad(minutes);
    cells.seconds.textContent = pad(seconds);

    if (diff <= 0) clearInterval(timer);
  }
  tick();
  var timer = setInterval(tick, 1000);

  /* ---- স্ক্রলে এলিমেন্ট রিভিল ---- */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---- ভিডিও প্লে (ডেমো) ---- */
  var playBtn = document.querySelector(".video__play");
  if (playBtn) {
    playBtn.addEventListener("click", function () {
      this.style.transform = "scale(.92)";
      setTimeout(function () { playBtn.style.transform = ""; }, 150);
      alert("ভিডিওটি শীঘ্রই যুক্ত করা হবে।");
    });
  }

  /* ---- অর্ডার ফর্ম ---- */
  var form = document.getElementById("orderForm");
  var qty = document.getElementById("qty");
  var sumSubtotal = document.getElementById("sumSubtotal");
  var sumDelivery = document.getElementById("sumDelivery");
  var sumTotal = document.getElementById("sumTotal");
  var status = document.getElementById("formStatus");

  function updateSummary() {
    var opt = qty.options[qty.selectedIndex];
    var sub = parseInt(opt.getAttribute("data-price"), 10) || 0;
    var del = parseInt(opt.getAttribute("data-delivery"), 10);
    if (isNaN(del)) del = 0;
    sumSubtotal.textContent = formatTaka(sub);
    sumDelivery.textContent = del > 0 ? formatTaka(del) : "ফ্রি";
    sumTotal.textContent = formatTaka(sub + del);
  }
  if (qty) {
    qty.addEventListener("change", updateSummary);
    updateSummary();
  }

  function markInvalid(el, bad) {
    el.classList.toggle("invalid", bad);
  }

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = document.getElementById("name");
      var phone = document.getElementById("phone");
      var address = document.getElementById("address");

      var nameBad = name.value.trim().length < 2;
      var phoneVal = phone.value.replace(/\D/g, "");
      var phoneBad = !/^01[3-9]\d{8}$/.test(phoneVal);
      var addrBad = address.value.trim().length < 8;

      markInvalid(name, nameBad);
      markInvalid(phone, phoneBad);
      markInvalid(address, addrBad);

      if (nameBad || phoneBad || addrBad) {
        status.className = "form__status err";
        status.textContent = "সঠিক তথ্য দিয়ে সব ঘর পূরণ করুন।";
        (nameBad ? name : phoneBad ? phone : address).focus();
        return;
      }

      var opt = qty.options[qty.selectedIndex];
      var total = parseInt(opt.getAttribute("data-price"), 10) || 0;

      status.className = "form__status ok";
      status.textContent =
        "ধন্যবাদ " + name.value.trim() + "! আপনার অর্ডার (" +
        opt.textContent.trim() + ") কনফার্ম হয়েছে। শীঘ্রই আমরা " +
        toBn(phoneVal) + " নাম্বারে কল করব।";

      form.reset();
      if (qty) { qty.selectedIndex = 0; updateSummary(); }
    });

    form.addEventListener("input", function (e) {
      if (e.target.classList.contains("invalid") && e.target.value.trim()) {
        e.target.classList.remove("invalid");
      }
    });
  }

  /* ---- স্টিকি মোবাইল বার স্ক্রলে দেখানো ---- */
  var sticky = document.getElementById("stickybar");
  var order = document.getElementById("order");
  function toggleSticky() {
    if (!sticky) return;
    var pastHero = window.scrollY > 320;
    var atForm = false;
    if (order) {
      var rect = order.getBoundingClientRect();
      atForm = rect.top < window.innerHeight * 0.9;
    }
    sticky.style.opacity = pastHero && !atForm ? "1" : "0";
    sticky.style.pointerEvents = pastHero && !atForm ? "auto" : "none";
  }
  toggleSticky();
  window.addEventListener("scroll", toggleSticky, { passive: true });

  /* ---- ফুটার সাল ---- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = toBn(new Date().getFullYear());
})();
