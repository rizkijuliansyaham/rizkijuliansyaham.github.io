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
  // 6. Contact Form (Bilingual Inline Validation + FormSubmit AJAX + Fallback)
  // ---------------------------------------------------------------------------
  var contactForm = document.getElementById("contact-form");
  var formStatus = document.getElementById("form-status");
  var submitBtn = document.getElementById("contact-submit");
  var nameInput = document.getElementById("contact-name");
  var emailInput = document.getElementById("contact-email");
  var subjectInput = document.getElementById("contact-subject");
  var messageInput = document.getElementById("contact-message");
  var errorName = document.getElementById("error-name");
  var errorEmail = document.getElementById("error-email");
  var errorMessage = document.getElementById("error-message");

  var emailRegex = /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]{2,}$/;

  function setFieldError(input, errorEl, msg) {
    if (!input || !errorEl) return;
    if (msg) {
      input.classList.add("is-invalid");
      input.setAttribute("aria-invalid", "true");
      errorEl.textContent = msg;
    } else {
      input.classList.remove("is-invalid");
      input.removeAttribute("aria-invalid");
      errorEl.textContent = "";
    }
  }

  function validateForm() {
    var valid = true;
    var nameVal = (nameInput.value || "").trim();
    var emailVal = (emailInput.value || "").trim();
    var msgVal = (messageInput.value || "").trim();

    if (!nameVal) {
      setFieldError(
        nameInput,
        errorName,
        currentLang === "en" ? "Please enter your name." : "Mohon masukkan nama Anda."
      );
      valid = false;
    } else {
      setFieldError(nameInput, errorName, "");
    }

    if (!emailVal) {
      setFieldError(
        emailInput,
        errorEmail,
        currentLang === "en" ? "Please enter your email address." : "Mohon masukkan alamat email Anda."
      );
      valid = false;
    } else if (!emailRegex.test(emailVal)) {
      setFieldError(
        emailInput,
        errorEmail,
        currentLang === "en"
          ? "Please enter a valid email address (e.g. name@domain.com)."
          : "Format email tidak valid (contoh: nama@domain.com)."
      );
      valid = false;
    } else {
      setFieldError(emailInput, errorEmail, "");
    }

    if (!msgVal) {
      setFieldError(
        messageInput,
        errorMessage,
        currentLang === "en" ? "Please write your message." : "Mohon tuliskan pesan Anda."
      );
      valid = false;
    } else {
      setFieldError(messageInput, errorMessage, "");
    }

    return valid;
  }

  if (nameInput) {
    nameInput.addEventListener("input", function () {
      setFieldError(nameInput, errorName, "");
    });
  }
  if (emailInput) {
    emailInput.addEventListener("input", function () {
      setFieldError(emailInput, errorEmail, "");
    });
  }
  if (messageInput) {
    messageInput.addEventListener("input", function () {
      setFieldError(messageInput, errorMessage, "");
    });
  }

  if (contactForm) {
    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (formStatus) {
        formStatus.classList.remove("is-error");
        formStatus.textContent = "";
      }

      if (!validateForm()) {
        var firstInvalid = contactForm.querySelector(".is-invalid");
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      var name = nameInput.value.trim();
      var email = emailInput.value.trim();
      var subject = (subjectInput.value || "").trim();
      var message = messageInput.value.trim();
      var honey = contactForm.querySelector('input[name="_honey"]');
      if (honey && honey.value) return;

      var mailSubject =
        "[devq.my.id] " +
        (subject || (currentLang === "en" ? "Project Inquiry" : "Pertanyaan / Kolaborasi")) +
        " — " +
        name;

      var bodyText =
        currentLang === "en"
          ? "Hi Rizki,\n\n" +
            message +
            "\n\n---\nSent via devq.my.id\nFrom: " +
            name +
            " (" +
            email +
            ")"
          : "Halo Rizki,\n\n" +
            message +
            "\n\n---\nDikirim melalui devq.my.id\nPengirim: " +
            name +
            " (" +
            email +
            ")";

      var gmailUrl =
        "https://mail.google.com/mail/?view=cm&fs=1&to=rizki.juliansyah.a.m@gmail.com&su=" +
        encodeURIComponent(mailSubject) +
        "&body=" +
        encodeURIComponent(bodyText);

      var mailtoUrl =
        "mailto:rizki.juliansyah.a.m@gmail.com?subject=" +
        encodeURIComponent(mailSubject) +
        "&body=" +
        encodeURIComponent(bodyText);

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = currentLang === "en" ? "Sending..." : "Mengirim...";
      }

      fetch("https://formsubmit.co/ajax/ac528d7f5646d7935dad9950ec126861", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify({
          Nama: name,
          Email: email,
          Subjek: subject || (currentLang === "en" ? "Project Inquiry" : "Pertanyaan / Kolaborasi"),
          Pesan: message,
          _replyto: email,
          _subject: mailSubject,
          _template: "table"
        })
      })
        .then(function (res) {
          if (!res.ok) throw new Error("HTTP " + res.status);
          return res.json();
        })
        .then(function (data) {
          if (data && (data.success === "true" || data.success === true)) {
            contactForm.reset();
            if (formStatus) {
              formStatus.classList.remove("is-error");
              formStatus.textContent =
                currentLang === "en"
                  ? "Thank you! Your message has been sent directly to Rizki."
                  : "Terima kasih! Pesan Anda berhasil dikirim ke Rizki.";
            }
          } else {
            throw new Error((data && data.message) || "Submit failed");
          }
        })
        .catch(function () {
          if (formStatus) {
            formStatus.classList.add("is-error");
            formStatus.innerHTML =
              currentLang === "en"
                ? 'Could not send directly right now. Send via <a href="' +
                  gmailUrl +
                  '" target="_blank" rel="noopener noreferrer">Gmail Web</a> &middot; <a href="' +
                  mailtoUrl +
                  '">Email App</a>.'
                : 'Belum bisa mengirim langsung saat ini. Kirim lewat <a href="' +
                  gmailUrl +
                  '" target="_blank" rel="noopener noreferrer">Gmail Web</a> &middot; <a href="' +
                  mailtoUrl +
                  '">Aplikasi Email</a>.';
          }
        })
        .finally(function () {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent =
              currentLang === "en" ? "Send Message" : "Kirim Pesan";
          }
        });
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
