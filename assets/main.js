(function () {
  "use strict";

  // ---------------------------------------------------------------------------
  // 1. Bilingual ID / EN Switcher (compatible with existing cv-lang storage)
  // ---------------------------------------------------------------------------
  var i18nEls = document.querySelectorAll("[data-en]");
  i18nEls.forEach(function (el) {
    el.setAttribute("data-id", el.innerHTML);
  });

  var placeholderEls = document.querySelectorAll("[data-en-placeholder]");
  placeholderEls.forEach(function (el) {
    el.setAttribute("data-id-placeholder", el.getAttribute("placeholder") || "");
  });

  var langButtons = document.querySelectorAll(".lang-switch button");
  var currentLang = "id";

  function setLang(lang) {
    currentLang = lang === "en" ? "en" : "id";
    i18nEls.forEach(function (el) {
      el.innerHTML =
        currentLang === "en"
          ? el.getAttribute("data-en")
          : el.getAttribute("data-id");
    });

    placeholderEls.forEach(function (el) {
      el.setAttribute(
        "placeholder",
        currentLang === "en"
          ? el.getAttribute("data-en-placeholder")
          : el.getAttribute("data-id-placeholder")
      );
    });

    document.documentElement.lang = currentLang;
    document.title =
      currentLang === "en"
        ? "Rizki Juliansyah — Mobile App Developer (Flutter) & Senior Technical Lead"
        : "Rizki Juliansyah — Mobile App Developer (Flutter) & Senior Technical Lead";

    langButtons.forEach(function (btn) {
      btn.setAttribute(
        "aria-pressed",
        String(btn.getAttribute("data-lang") === currentLang)
      );
    });

    try {
      localStorage.setItem("cv-lang", currentLang);
    } catch (e) {}
  }

  langButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      setLang(btn.getAttribute("data-lang"));
    });
  });

  var savedLang = null;
  try {
    savedLang = localStorage.getItem("cv-lang");
  } catch (e) {}
  if (savedLang === "en") {
    setLang("en");
  }

  // ---------------------------------------------------------------------------
  // 2. Alias Sticky Navbar (.scrolled, .sleep, .awake) + ScrollSpy
  // ---------------------------------------------------------------------------
  var navbar = document.getElementById("site-navbar");
  var navLinks = document.querySelectorAll(".nav-link[href^='#']");
  var sections = Array.prototype.slice
    .call(navLinks)
    .map(function (link) {
      var id = link.getAttribute("href").slice(1);
      return document.getElementById(id);
    })
    .filter(Boolean);

  function updateNavbarAndSpy() {
    var scrollY = window.scrollY || window.pageYOffset;

    if (navbar) {
      if (scrollY > 150) {
        navbar.classList.add("scrolled");
      } else {
        navbar.classList.remove("scrolled", "sleep", "awake");
      }

      if (scrollY > 320) {
        navbar.classList.remove("sleep");
        navbar.classList.add("awake");
      } else if (scrollY > 150) {
        navbar.classList.remove("awake");
        navbar.classList.add("sleep");
      }
    }

    var currentId = sections.length ? sections[0].id : "";
    var offset = scrollY + 140;
    sections.forEach(function (sec) {
      if (sec.offsetTop <= offset) {
        currentId = sec.id;
      }
    });

    navLinks.forEach(function (link) {
      var targetId = link.getAttribute("href").slice(1);
      link.classList.toggle("active", targetId === currentId);
    });
  }

  window.addEventListener("scroll", updateNavbarAndSpy, { passive: true });
  updateNavbarAndSpy();

  // ---------------------------------------------------------------------------
  // 3. Mobile Hamburger Menu
  // ---------------------------------------------------------------------------
  var toggler = document.getElementById("navbar-toggler");
  var navCollapse = document.getElementById("nav-collapse");

  if (toggler && navCollapse) {
    toggler.addEventListener("click", function () {
      var isOpen = navCollapse.classList.toggle("open");
      toggler.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.forEach(function (link) {
      link.addEventListener("click", function () {
        if (navCollapse.classList.contains("open")) {
          navCollapse.classList.remove("open");
          toggler.setAttribute("aria-expanded", "false");
        }
      });
    });
  }

  // ---------------------------------------------------------------------------
  // 4. Tech Stack Filter Tabs (Alias Portfolio Filter Pattern)
  // ---------------------------------------------------------------------------
  var filterButtons = document.querySelectorAll(".kit-filter-btn");
  var stackCards = document.querySelectorAll(".stack-card");

  filterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var filter = btn.getAttribute("data-filter");

      filterButtons.forEach(function (b) {
        var active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-pressed", String(active));
      });

      stackCards.forEach(function (card) {
        var cat = card.getAttribute("data-category");
        var show = filter === "all" || cat === filter;
        card.classList.toggle("is-hidden", !show);
      });
    });
  });

  // ---------------------------------------------------------------------------
  // 5. Scroll Reveal Animation
  // ---------------------------------------------------------------------------
  var revealEls = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  // ---------------------------------------------------------------------------
  // 6. Contact Form (Static-Friendly mailto + Inline Feedback) & Copy Email
  // ---------------------------------------------------------------------------
  var contactForm = document.getElementById("contact-form");
  var formStatus = document.getElementById("form-status");

  if (contactForm) {
    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = (document.getElementById("contact-name").value || "").trim();
      var email = (document.getElementById("contact-email").value || "").trim();
      var subject = (document.getElementById("contact-subject").value || "").trim();
      var message = (document.getElementById("contact-message").value || "").trim();

      var mailSubject = subject || (currentLang === "en" ? "Mobile Project Collaboration" : "Kolaborasi Proyek Mobile");
      var bodyLines = [
        (currentLang === "en" ? "Name: " : "Nama: ") + name,
        "Email: " + email,
        "",
        message
      ];

      var mailtoUrl =
        "mailto:rizki.juliansyah.a.m@gmail.com?subject=" +
        encodeURIComponent(mailSubject) +
        "&body=" +
        encodeURIComponent(bodyLines.join("\n"));

      window.location.href = mailtoUrl;

      if (formStatus) {
        formStatus.textContent =
          currentLang === "en"
            ? "Opening your email client to send the message to rizki.juliansyah.a.m@gmail.com."
            : "Membuka aplikasi email Anda untuk mengirim pesan ke rizki.juliansyah.a.m@gmail.com.";
      }
    });
  }

  var copyEmailBtn = document.getElementById("copy-email-btn");
  if (copyEmailBtn && navigator.clipboard) {
    copyEmailBtn.addEventListener("click", function () {
      navigator.clipboard.writeText("rizki.juliansyah.a.m@gmail.com").then(function () {
        var orig = copyEmailBtn.textContent;
        copyEmailBtn.textContent = currentLang === "en" ? "Copied!" : "Tersalin!";
        setTimeout(function () {
          copyEmailBtn.textContent = orig;
        }, 1800);
      });
    });
  }
})();
