/**
 * Common Logic Controller
 * Online Course Creator & EdTech SaaS Platform (EduForge / CourseFlow)
 */

document.addEventListener("DOMContentLoaded", () => {
  // Inject SVG Favicon dynamically
  let favicon = document.querySelector("link[rel*='icon']");
  if (!favicon) {
    favicon = document.createElement("link");
    favicon.rel = "icon";
    favicon.type = "image/svg+xml";
    favicon.href = "assets/img/favicon.svg";
    document.head.appendChild(favicon);
  }

  // Pre-load layout direction icon preference
  document.querySelectorAll(".rtl-toggle [data-lucide='languages'], #rtlToggle [data-lucide='languages']").forEach(el => {
    el.setAttribute("data-lucide", "arrow-left-right");
  });

  // Initialize Lucide Icons
  if (typeof lucide !== "undefined") {
    lucide.createIcons();
  }

  // --- Sticky Header Scroll Handler ---
  const header = document.querySelector(".header");
  if (header) {
    window.addEventListener("scroll", () => {
      if (window.scrollY > 50) {
        header.classList.add("scrolled");
      } else {
        header.classList.remove("scrolled");
      }
    });
  }

  // --- Mobile Navigation Menu & Backdrop ---
  const mobileToggle = document.getElementById("mobileToggle");
  const navMenu = document.getElementById("navMenu");
  const navActions = document.getElementById("navActions");

  if (mobileToggle && navMenu) {
    // Replace the default Lucide icon with animated bars for custom morphing hamburger button
    mobileToggle.innerHTML = `
      <span class="hamburger-line"></span>
      <span class="hamburger-line"></span>
      <span class="hamburger-line"></span>
    `;

    // Create mobile menu backdrop dynamically
    let backdrop = document.querySelector(".mobile-menu-backdrop");
    if (!backdrop) {
      backdrop = document.createElement("div");
      backdrop.className = "mobile-menu-backdrop";
      document.body.appendChild(backdrop);
    }

    const closeMobileMenu = () => {
      navMenu.classList.remove("active");
      backdrop.classList.remove("active");
      document.body.classList.remove("mobile-menu-open");
      mobileToggle.classList.remove("active");
    };

    const openMobileMenu = () => {
      navMenu.classList.add("active");
      backdrop.classList.add("active");
      document.body.classList.add("mobile-menu-open");
      mobileToggle.classList.add("active");
    };

    mobileToggle.addEventListener("click", () => {
      if (navMenu.classList.contains("active")) {
        closeMobileMenu();
      } else {
        openMobileMenu();
      }
    });

    // Close menu when backdrop is clicked
    backdrop.addEventListener("click", closeMobileMenu);

    // Close mobile menu when clicking nav links or dropdown items that are not mobile triggers
    const links = navMenu.querySelectorAll(".nav-link, .dropdown-item");
    links.forEach(link => {
      link.addEventListener("click", () => {
        const isDropdown = link.closest(".dropdown");
        const isDropdownTrigger = link.classList.contains("nav-link") && isDropdown;
        if (!isDropdownTrigger || window.innerWidth >= 1024) {
          closeMobileMenu();
        }
      });
    });
  }

  // Toggle dropdowns on mobile click (screens below 1024px width)
  const dropdowns = document.querySelectorAll(".dropdown");
  dropdowns.forEach(dropdown => {
    const trigger = dropdown.querySelector(".nav-link");
    if (trigger) {
      trigger.addEventListener("click", (e) => {
        if (window.innerWidth < 1024) {
          e.preventDefault();
          const isActive = dropdown.classList.contains("active");
          
          // Close all other dropdowns so only the clicked one is open
          dropdowns.forEach(d => {
            if (d !== dropdown) {
              d.classList.remove("active");
            }
          });
          
          if (isActive) {
            dropdown.classList.remove("active");
          } else {
            dropdown.classList.add("active");
          }
        }
      });
    }
  });



  // Helper to dynamically update Lucide icons, handling both original <i> tags and replacement <svg> tags
  function updateIcon(button, iconName) {
    const existingIcon = button.querySelector("i") || button.querySelector("svg");
    if (existingIcon) {
      const newIcon = document.createElement("i");
      newIcon.setAttribute("data-lucide", iconName);
      existingIcon.replaceWith(newIcon);
    }
  }

  // --- Dark Mode Switcher ---
  const darkModeToggles = document.querySelectorAll("#darkModeToggle, .dark-mode-toggle");
  
  // Apply saved theme or system theme
  const savedTheme = localStorage.getItem("theme");
  const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  
  if (savedTheme === "dark" || (!savedTheme && systemPrefersDark)) {
    document.documentElement.classList.add("dark");
    updateThemeIcon("dark");
  } else {
    document.documentElement.classList.remove("dark");
    updateThemeIcon("light");
  }

  darkModeToggles.forEach(toggle => {
    toggle.addEventListener("click", () => {
      const isDark = document.documentElement.classList.toggle("dark");
      localStorage.setItem("theme", isDark ? "dark" : "light");
      updateThemeIcon(isDark ? "dark" : "light");
    });
  });

  function updateThemeIcon(theme) {
    darkModeToggles.forEach(toggle => {
      const iconName = theme === "dark" ? "sun" : "moon";
      updateIcon(toggle, iconName);
      
      const label = toggle.querySelector(".toggle-text") || toggle.querySelector("span");
      if (label) {
        label.textContent = theme === "dark" ? "Light Mode" : "Dark Mode";
      }
    });
    if (typeof lucide !== "undefined") {
      lucide.createIcons();
    }
  }

  // --- RTL / LTR Language Switcher ---
  const rtlToggles = document.querySelectorAll("#rtlToggle, .rtl-toggle");
  
  // Apply saved layout direction
  const savedDir = localStorage.getItem("dir") || "ltr";
  document.documentElement.setAttribute("dir", savedDir);
  updateRtlButtonText(savedDir);

  rtlToggles.forEach(toggle => {
    toggle.addEventListener("click", () => {
      const currentDir = document.documentElement.getAttribute("dir");
      const newDir = currentDir === "rtl" ? "ltr" : "rtl";
      document.documentElement.setAttribute("dir", newDir);
      localStorage.setItem("dir", newDir);
      updateRtlButtonText(newDir);
    });
  });

  function updateRtlButtonText(direction) {
    rtlToggles.forEach(toggle => {
      updateIcon(toggle, "arrow-left-right");
      
      const label = toggle.querySelector(".toggle-text") || toggle.querySelector("span");
      if (label) {
        label.textContent = direction === "rtl" ? "LTR" : "RTL";
      } else if (!toggle.querySelector("i") && !toggle.querySelector("svg")) {
        toggle.textContent = direction === "rtl" ? "LTR" : "RTL";
      }
    });
    if (typeof lucide !== "undefined") {
      lucide.createIcons();
    }
  }

  // --- Highlight Active Nav Link ---
  const currentPath = window.location.pathname.split("/").pop();
  const navLinks = document.querySelectorAll(".nav-link, .dropdown-item");
  
  navLinks.forEach(link => {
    const href = link.getAttribute("href");
    if (href === currentPath) {
      link.classList.add("active");
      // If inside dropdown, parent trigger is active
      const parentDropdown = link.closest(".dropdown");
      if (parentDropdown) {
        const trigger = parentDropdown.querySelector(".nav-link");
        if (trigger) trigger.classList.add("active");
      }
    }
  });

  // --- Auto Scrolling Marquee Helpers ---
  // If we have any marquees, duplicate their children to ensure seamless infinite looping
  const marquees = document.querySelectorAll(".marquee-content");
  marquees.forEach(marquee => {
    const children = Array.from(marquee.children);
    // Duplicate twice for safety
    children.forEach(child => {
      const clone = child.cloneNode(true);
      marquee.appendChild(clone);
    });
  });

  // --- General Animated Counter Helper ---
  const counterElements = document.querySelectorAll("[data-counter-target]");
  if (counterElements.length > 0) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const targetValue = parseInt(el.getAttribute("data-counter-target"), 10);
          animateCounter(el, targetValue);
          observer.unobserve(el);
        }
      });
    }, { threshold: 0.5 });

    counterElements.forEach(el => observer.observe(el));
  }

  function animateCounter(element, target) {
    let start = 0;
    const duration = 2000; // 2 seconds
    const startTime = performance.now();

    function update(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Easing out function
      const easeProgress = 1 - Math.pow(1 - progress, 3);
      const currentValue = Math.floor(easeProgress * target);
      
      // Keep suffixes if any
      const suffix = element.getAttribute("data-counter-suffix") || "";
      element.textContent = currentValue.toLocaleString() + suffix;

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        element.textContent = target.toLocaleString() + suffix;
      }
    }

    requestAnimationFrame(update);
  }

  // --- Premium Timeline Scroll Animation & Progress Line ---
  const timelineSection = document.querySelector(".timeline-vertical");
  if (timelineSection) {
    const timelineItems = timelineSection.querySelectorAll(".timeline-item");
    const progressLine = timelineSection.querySelector(".timeline-line-progress");

    // 1. Intersection Observer for fade/slide-in animations
    const timelineObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
        }
      });
    }, {
      threshold: 0.15,
      rootMargin: "0px 0px -50px 0px"
    });

    timelineItems.forEach(item => timelineObserver.observe(item));

    // 2. Scroll-linked timeline progress line update
    function updateTimelineProgress() {
      const rect = timelineSection.getBoundingClientRect();
      const sectionHeight = rect.height;
      const viewportHeight = window.innerHeight;

      // Start filling line when top of timeline reaches middle of the screen
      const startTrigger = viewportHeight / 2;
      const relativeScroll = startTrigger - rect.top;

      let progressPercent = 0;
      if (relativeScroll > 0) {
        progressPercent = Math.min((relativeScroll / sectionHeight) * 100, 100);
      }

      if (progressLine) {
        progressLine.style.height = `${progressPercent}%`;
      }
    }

    window.addEventListener("scroll", updateTimelineProgress);
    window.addEventListener("resize", updateTimelineProgress);
    updateTimelineProgress();
  }

  // --- Testimonials Carousel Slider ---
  const sliderTrack = document.getElementById("testimonialTrack");
  const prevBtn = document.getElementById("sliderPrev");
  const nextBtn = document.getElementById("sliderNext");
  const dotsContainer = document.getElementById("sliderDots");

  if (sliderTrack) {
    const items = sliderTrack.querySelectorAll(".slider-item");
    const totalItems = items.length;
    let currentIndex = 0;
    let itemsPerView = getItemsPerView();

    function getItemsPerView() {
      const width = window.innerWidth;
      if (width <= 768) return 1;
      if (width <= 1024) return 2;
      return 3;
    }

    function createDots() {
      if (!dotsContainer) return;
      dotsContainer.innerHTML = "";
      const dotCount = Math.max(1, totalItems - itemsPerView + 1);
      for (let i = 0; i < dotCount; i++) {
        const dot = document.createElement("div");
        dot.classList.add("slider-dot");
        if (i === currentIndex) dot.classList.add("active");
        dot.addEventListener("click", () => {
          goToSlide(i);
        });
        dotsContainer.appendChild(dot);
      }
    }

    function goToSlide(index) {
      const maxIndex = Math.max(0, totalItems - itemsPerView);
      currentIndex = Math.min(Math.max(0, index), maxIndex);
      
      const itemWidth = items[0].getBoundingClientRect().width;
      sliderTrack.style.transform = `translateX(-${currentIndex * itemWidth}px)`;

      // Update dots active class
      const dots = dotsContainer ? dotsContainer.querySelectorAll(".slider-dot") : [];
      dots.forEach((dot, i) => {
        if (i === currentIndex) {
          dot.classList.add("active");
        } else {
          dot.classList.remove("active");
        }
      });

      // Update buttons disabled state if necessary
      if (prevBtn) {
        prevBtn.style.opacity = currentIndex === 0 ? "0.4" : "1";
        prevBtn.style.pointerEvents = currentIndex === 0 ? "none" : "auto";
      }
      if (nextBtn) {
        nextBtn.style.opacity = currentIndex === maxIndex ? "0.4" : "1";
        nextBtn.style.pointerEvents = currentIndex === maxIndex ? "none" : "auto";
      }
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        goToSlide(currentIndex - 1);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        goToSlide(currentIndex + 1);
      });
    }

    window.addEventListener("resize", () => {
      const newItemsPerView = getItemsPerView();
      if (newItemsPerView !== itemsPerView) {
        itemsPerView = newItemsPerView;
        createDots();
        goToSlide(0);
      } else {
        goToSlide(currentIndex);
      }
    });

    createDots();
    goToSlide(0);
  }
});
