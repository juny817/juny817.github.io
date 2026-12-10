/**
 * @fileoverview Core interactive behaviors for the static portfolio site.
 * Handles responsive navigation, deterministic image fallbacks, clipboard
 * email copy with mailto fallback, project category filtering, and year sync.
 */

(function () {
  "use strict";

  /**
   * Initializes accessible mobile drawer navigation with Escape-key dismissal.
   */
  function initMobileNavigation() {
    const toggleBtn = document.getElementById("navToggle");
    const navMenu = document.getElementById("primaryNav");
    if (!toggleBtn || !navMenu) return;

    const setMenuState = (isOpen) => {
      navMenu.classList.toggle("is-open", isOpen);
      toggleBtn.setAttribute("aria-expanded", String(isOpen));
    };

    toggleBtn.addEventListener("click", () => {
      const currentlyOpen = navMenu.classList.contains("is-open");
      setMenuState(!currentlyOpen);
    });

    // Close the drawer after selecting any navigation link on mobile
    navMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenuState(false));
    });

    // Support Escape key for keyboard accessibility
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && navMenu.classList.contains("is-open")) {
        setMenuState(false);
        toggleBtn.focus();
      }
    });
  }

  /**
   * Binds resilient fallback UI for all images marked with [data-fallback-img].
   * Explicitly checks complete/naturalWidth to handle failures that occurred
   * prior to script execution (e.g., cached 404 responses).
   */
  function initImageFallbacks() {
    const images = document.querySelectorAll("img[data-fallback-img]");

    images.forEach((img) => {
      const container = img.parentElement;
      const fallback = container ? container.querySelector(".media-fallback") : null;
      if (!fallback) return;

      const activateFallback = () => {
        img.style.display = "none";
        fallback.classList.add("is-visible");
      };

      const rawSrc = (img.getAttribute("src") || "").trim();
      const alreadyBroken = img.complete && img.naturalWidth === 0;

      if (!rawSrc || rawSrc.startsWith("REPLACE_WITH_") || alreadyBroken) {
        activateFallback();
        return;
      }

      img.addEventListener("error", activateFallback, { once: true });
    });
  }

  /**
   * Enables one-click email copying with graceful fallback to the user's
   * default mail client when the Clipboard API is restricted.
   */
  function initCopyEmailButton() {
    const btn = document.getElementById("copyEmailBtn");
    if (!btn) return;

    const email = btn.getAttribute("data-email");
    const defaultLabel = btn.textContent;
    let resetTimerId = null;

    btn.addEventListener("click", async () => {
      if (!email) return;

      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(email);
          btn.textContent = "Copied!";

          if (resetTimerId) window.clearTimeout(resetTimerId);
          resetTimerId = window.setTimeout(() => {
            btn.textContent = defaultLabel;
          }, 1800);
          return;
        }
        throw new Error("Secure Clipboard API unavailable");
      } catch (_err) {
        window.location.href = `mailto:${email}`;
      }
    });
  }

  /**
   * Initializes category filtering on projects.html.
   * Ensures deep-linked project anchors (e.g., projects.html#fyp-weathering)
   * remain visible on initial load.
   */
  function initProjectFilters() {
    const filterButtons = document.querySelectorAll(".filter-btn[data-filter]");
    const projectCards = document.querySelectorAll(".project-detail[data-categories]");
    if (!filterButtons.length || !projectCards.length) return;

    const applyFilter = (selectedCategory) => {
      filterButtons.forEach((btn) => {
        const isMatch = btn.getAttribute("data-filter") === selectedCategory;
        btn.classList.toggle("is-active", isMatch);
        btn.setAttribute("aria-pressed", String(isMatch));
      });

      projectCards.forEach((card) => {
        const categories = (card.getAttribute("data-categories") || "")
          .split(/\s+/)
          .filter(Boolean);
        const shouldShow =
          selectedCategory === "all" || categories.includes(selectedCategory);

        card.classList.toggle("is-hidden", !shouldShow);
      });
    };

    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const category = btn.getAttribute("data-filter") || "all";
        applyFilter(category);
      });
    });

    // Keep the "All" badge count synchronized with actual DOM card count
    const allCountBadge = document.querySelector('[data-filter-count="all"]');
    if (allCountBadge) {
      allCountBadge.textContent = String(projectCards.length);
    }
  }

  /**
   * Synchronizes footer copyright year with the client clock.
   */
  function initDynamicYear() {
    const yearNodes = document.querySelectorAll("[data-current-year]");
    const currentYear = String(new Date().getFullYear());
    yearNodes.forEach((node) => {
      node.textContent = currentYear;
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initMobileNavigation();
    initImageFallbacks();
    initCopyEmailButton();
    initProjectFilters();
    initDynamicYear();
  });
})();