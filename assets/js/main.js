const body = document.body;
const header = document.getElementById("siteHeader");
const navToggle = document.getElementById("navToggle");
const primaryNav = document.getElementById("primaryNav");
const themeToggle = document.getElementById("themeToggle");
const rtlToggle = document.getElementById("rtlToggle");
const dropdownToggles = document.querySelectorAll(".dropdown-toggle");

const setHeaderState = () => {
  if (!header) return;
  header.classList.toggle("scrolled", window.scrollY > 8);
};

const closeDropdowns = (except = null) => {
  dropdownToggles.forEach((toggle) => {
    const item = toggle.closest(".has-dropdown");
    if (!item || item === except) return;
    item.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  });
};

const setTheme = (mode) => {
  if (!themeToggle) return;
  const icon = themeToggle.querySelector("i");
  if (mode === "dark") {
    body.classList.add("dark-mode");
    icon.classList.remove("fa-moon");
    icon.classList.add("fa-sun");
    themeToggle.setAttribute("aria-pressed", "true");
  } else {
    body.classList.remove("dark-mode");
    icon.classList.remove("fa-sun");
    icon.classList.add("fa-moon");
    themeToggle.setAttribute("aria-pressed", "false");
  }
};

const setRtl = (enabled) => {
  if (!rtlToggle) return;
  body.classList.toggle("rtl", enabled);
  rtlToggle.setAttribute("aria-pressed", enabled ? "true" : "false");
};

setHeaderState();
window.addEventListener("scroll", setHeaderState, { passive: true });

if (navToggle && primaryNav) {
  navToggle.addEventListener("click", () => {
    const isOpen = body.classList.toggle("nav-open");
    navToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    if (!isOpen) {
      closeDropdowns();
    }
  });
}

dropdownToggles.forEach((toggle) => {
  toggle.addEventListener("click", (event) => {
    event.preventDefault();
    const item = toggle.closest(".has-dropdown");
    if (!item) return;
    const willOpen = !item.classList.contains("open");
    closeDropdowns(item);
    item.classList.toggle("open", willOpen);
    toggle.setAttribute("aria-expanded", willOpen ? "true" : "false");
  });
});

document.addEventListener("click", (event) => {
  const clickedInsideNav = event.target.closest(".nav");
  const clickedHamburger = event.target.closest(".hamburger");
  if (!clickedInsideNav && !clickedHamburger) {
    closeDropdowns();
    body.classList.remove("nav-open");
    if (navToggle) {
      navToggle.setAttribute("aria-expanded", "false");
    }
  }
});

const storedTheme = localStorage.getItem("theme");
const prefersDark = window.matchMedia("(prefers-color-scheme: dark)");

if (storedTheme) {
  setTheme(storedTheme);
} else {
  setTheme(prefersDark.matches ? "dark" : "light");
}

prefersDark.addEventListener("change", (event) => {
  if (!localStorage.getItem("theme")) {
    setTheme(event.matches ? "dark" : "light");
  }
});

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const nextTheme = body.classList.contains("dark-mode") ? "light" : "dark";
    setTheme(nextTheme);
    localStorage.setItem("theme", nextTheme);
  });
}

const storedRtl = localStorage.getItem("rtl") === "true";
setRtl(storedRtl);

if (rtlToggle) {
  rtlToggle.addEventListener("click", () => {
    const nextRtl = !body.classList.contains("rtl");
    setRtl(nextRtl);
    localStorage.setItem("rtl", nextRtl ? "true" : "false");
  });
}

const markActiveNav = () => {
  const path = window.location.pathname.split("/").pop() || "index.html";
  const navLinks = document.querySelectorAll(".nav a");
  navLinks.forEach((link) => {
    const href = link.getAttribute("href");
    if (!href) return;
    const cleanHref = href.split("#")[0].split("?")[0];
    if (cleanHref === path) {
      link.classList.add("active");
      const parentDropdown = link.closest(".has-dropdown");
      if (parentDropdown) {
        const toggle = parentDropdown.querySelector(".dropdown-toggle");
        if (toggle) {
          toggle.classList.add("active");
        }
      }
    }
  });
};

markActiveNav();

const heroMedia = document.querySelector(".hero-media");
const ctaMedia = document.querySelector(".cta-media");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let parallaxTicking = false;

const updateParallax = () => {
  if (prefersReducedMotion.matches) return;
  if (heroMedia) {
    const offset = window.scrollY * 0.18;
    heroMedia.style.transform = `translate3d(0, ${offset}px, 0) scale(1.08)`;
  }
  if (ctaMedia) {
    const offset = window.scrollY * 0.12;
    ctaMedia.style.transform = `translate3d(0, ${offset}px, 0) scale(1.07)`;
  }
};

const onParallaxScroll = () => {
  if (parallaxTicking) return;
  parallaxTicking = true;
  window.requestAnimationFrame(() => {
    updateParallax();
    parallaxTicking = false;
  });
};

updateParallax();
window.addEventListener("scroll", onParallaxScroll, { passive: true });

const backToTop = document.querySelector(".back-to-top");

const toggleBackToTop = () => {
  if (!backToTop) return;
  backToTop.classList.toggle("show", window.scrollY > 520);
};

toggleBackToTop();
window.addEventListener("scroll", toggleBackToTop, { passive: true });

if (backToTop) {
  backToTop.addEventListener("click", () => {
    const behavior = prefersReducedMotion.matches ? "auto" : "smooth";
    window.scrollTo({ top: 0, behavior });
  });
}

const revealElements = document.querySelectorAll("[data-reveal], .reveal");
if (revealElements.length > 0) {
  body.classList.add("has-reveal");
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.2 }
  );

  revealElements.forEach((element) => revealObserver.observe(element));
}

const filterButtons = document.querySelectorAll(".filter-btn");
const portfolioCards = document.querySelectorAll(".portfolio-card");

if (filterButtons.length > 0 && portfolioCards.length > 0) {
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      filterButtons.forEach((btn) => btn.classList.remove("active"));
      button.classList.add("active");
      const filter = button.dataset.filter;

      portfolioCards.forEach((card) => {
        const categories = card.dataset.category ? card.dataset.category.split(" ") : [];
        const matches = filter === "all" || categories.includes(filter);

        if (matches) {
          card.classList.remove("is-removed");
          requestAnimationFrame(() => {
            card.classList.remove("is-hidden");
          });
        } else {
          card.classList.add("is-hidden");
          window.setTimeout(() => {
            card.classList.add("is-removed");
          }, 280);
        }
      });
    });
  });
}

const testimonialSlides = document.querySelectorAll(".testimonial-slide");
const testimonialDots = document.querySelectorAll(".testimonial-dots .dot");
const testimonialPrev = document.querySelector(".testimonial-nav.prev");
const testimonialNext = document.querySelector(".testimonial-nav.next");
let testimonialIndex = 0;
let testimonialTimer = null;

const setTestimonial = (index) => {
  if (testimonialSlides.length === 0) return;
  testimonialSlides.forEach((slide, idx) => {
    slide.classList.toggle("is-active", idx === index);
  });
  testimonialDots.forEach((dot, idx) => {
    dot.classList.toggle("active", idx === index);
  });
  testimonialIndex = index;
};

const nextTestimonial = () => {
  const nextIndex = (testimonialIndex + 1) % testimonialSlides.length;
  setTestimonial(nextIndex);
};

const prevTestimonial = () => {
  const prevIndex = (testimonialIndex - 1 + testimonialSlides.length) % testimonialSlides.length;
  setTestimonial(prevIndex);
};

const startTestimonialAuto = () => {
  if (testimonialSlides.length < 2) return;
  testimonialTimer = window.setInterval(nextTestimonial, 7000);
};

const resetTestimonialAuto = () => {
  if (testimonialTimer) {
    window.clearInterval(testimonialTimer);
  }
  startTestimonialAuto();
};

if (testimonialSlides.length > 0) {
  setTestimonial(0);
  startTestimonialAuto();
}

if (testimonialPrev && testimonialNext) {
  testimonialPrev.addEventListener("click", () => {
    prevTestimonial();
    resetTestimonialAuto();
  });
  testimonialNext.addEventListener("click", () => {
    nextTestimonial();
    resetTestimonialAuto();
  });
}

testimonialDots.forEach((dot, idx) => {
  dot.addEventListener("click", () => {
    setTestimonial(idx);
    resetTestimonialAuto();
  });
});
const moodboardSaveButtons = document.querySelectorAll(".moodboard-save");

if (moodboardSaveButtons.length > 0) {
  moodboardSaveButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const nextPressed = button.getAttribute("aria-pressed") !== "true";
      const icon = button.querySelector("i");

      button.setAttribute("aria-pressed", nextPressed ? "true" : "false");
      button.classList.toggle("is-active", nextPressed);

      if (icon) {
        icon.classList.toggle("fa-regular", !nextPressed);
        icon.classList.toggle("fa-solid", nextPressed);
      }
    });
  });
}
// reveal + progress animation
const bindRevealOnScroll = (selector) => {
  const element = document.querySelector(selector);
  if (!element) return null;

  const revealElement = () => {
    const rect = element.getBoundingClientRect();
    if (rect.top < window.innerHeight - 100) {
      element.classList.add("show");
    }
  };

  revealElement();
  window.addEventListener("scroll", revealElement, { passive: true });

  return element;
};

const bindScaleOnLoad = (selector, transformValue = "scale(1.1)") => {
  const element = document.querySelector(selector);
  if (!element) return;

  window.addEventListener("load", () => {
    element.style.transform = transformValue;
  });
};

bindRevealOnScroll(".workflow");

// step highlight animation
const steps = document.querySelectorAll(".step");

let current = 0;

function activateStep(){
  if(current < steps.length){
    steps[current].classList.add("active");
    current++;
  }
}

if (steps.length > 0) {
  setInterval(activateStep, 1200);
}

bindRevealOnScroll(".why-choose");
bindRevealOnScroll(".about-hero");
bindScaleOnLoad(".about-hero-bg");
bindRevealOnScroll(".brand-story");
bindRevealOnScroll(".journey");
// counter animation
const counters = document.querySelectorAll(".counter");

const runCounter = () => {
  counters.forEach(counter => {
    const target = +counter.getAttribute("data-target");
    let count = 0;
    const increment = target / 100;
    const suffix = counter.querySelector(".stat-plus");

    const setValue = (value) => {
      const textValue = Math.ceil(value).toString();
      if (suffix) {
        const textNode = Array.from(counter.childNodes).find(
          (node) => node.nodeType === Node.TEXT_NODE
        );
        if (textNode) {
          textNode.nodeValue = textValue;
        } else {
          counter.insertBefore(document.createTextNode(textValue), counter.firstChild);
        }
      } else {
        counter.textContent = textValue;
      }
    };

    const update = () => {
      count += increment;
      if(count < target){
        setValue(count);
        requestAnimationFrame(update);
      } else {
        setValue(target);
      }
    };

    update();
  });
};

// trigger on scroll
const statsSection = document.querySelector(".stats");

if (statsSection && counters.length > 0) {
  let hasRunCounter = false;
  const handleStatsReveal = () => {
    const rect = statsSection.getBoundingClientRect();
    if (!hasRunCounter && rect.top < window.innerHeight - 100) {
      hasRunCounter = true;
      runCounter();
    }
  };

  handleStatsReveal();
  window.addEventListener("scroll", handleStatsReveal, { passive: true });
}
bindRevealOnScroll(".services-hero");
bindScaleOnLoad(".services-hero-bg");
bindRevealOnScroll(".service-detail");
bindRevealOnScroll(".process");
bindRevealOnScroll(".cta-service");
bindScaleOnLoad(".cta-service-bg");
bindRevealOnScroll(".pricing-hero");
bindRevealOnScroll(".cta-final");
bindRevealOnScroll(".contact-hero");

// validation
const contactForm = document.querySelector(".contact-form");

if (contactForm) {
  contactForm.addEventListener("submit", function(e){
    e.preventDefault();

    let valid = true;

    this.querySelectorAll("input, textarea, select").forEach(field=>{
      const error = field.parentElement.querySelector(".error");

      if(!field.value){
        if (error) {
          error.style.display="block";
        }
        valid=false;
      }else if (error) {
        error.style.display="none";
      }
    });

    if(valid){
      alert("Form submitted successfully!");
      this.reset();
    }
  });
}

bindRevealOnScroll(".contact-cta");
