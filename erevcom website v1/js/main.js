/**
 * eRevCom Website - Main JavaScript
 * Plain vanilla JS, zero frameworks
 */

(function () {
  'use strict';

  // --------------------------------------------------------------------------
  // 1. Mobile Navigation & Drawer
  // --------------------------------------------------------------------------
  const header = document.querySelector('.site-header');
  const toggleBtn = document.querySelector('.nav-toggle-btn');
  const mobileDrawer = document.querySelector('.mobile-nav-drawer');
  const backdrop = document.querySelector('.mobile-nav-backdrop');
  const drawerCloseBtn = document.querySelector('.mobile-drawer-close');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link, .btn-whatsapp-mobile-drawer');

  function openMobileNav() {
    if (!mobileDrawer) return;
    mobileDrawer.classList.add('is-active');
    if (backdrop) backdrop.classList.add('is-active');
    if (toggleBtn) {
      toggleBtn.setAttribute('aria-expanded', 'true');
      toggleBtn.setAttribute('aria-label', 'Close navigation menu');
    }
    document.body.style.overflow = 'hidden';
  }

  function closeMobileNav() {
    if (!mobileDrawer) return;
    mobileDrawer.classList.remove('is-active');
    if (backdrop) backdrop.classList.remove('is-active');
    if (toggleBtn) {
      toggleBtn.setAttribute('aria-expanded', 'false');
      toggleBtn.setAttribute('aria-label', 'Open navigation menu');
    }
    document.body.style.overflow = '';
  }

  if (toggleBtn) {
    toggleBtn.addEventListener('click', function () {
      const isExpanded = toggleBtn.getAttribute('aria-expanded') === 'true';
      if (isExpanded) {
        closeMobileNav();
      } else {
        openMobileNav();
      }
    });
  }

  if (drawerCloseBtn) {
    drawerCloseBtn.addEventListener('click', closeMobileNav);
  }

  if (backdrop) {
    backdrop.addEventListener('click', closeMobileNav);
  }

  mobileNavLinks.forEach(function (link) {
    link.addEventListener('click', closeMobileNav);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && mobileDrawer && mobileDrawer.classList.contains('is-active')) {
      closeMobileNav();
    }
  });

  window.addEventListener('scroll', function () {
    if (!header) return;
    if (window.scrollY > 20) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }, { passive: true });


  // --------------------------------------------------------------------------
  // 2. Call booking form handler
  // --------------------------------------------------------------------------
  const bookingForm = document.getElementById('call-booking-form');
  const bookingSuccess = document.getElementById('booking-success-box');
  if (bookingForm && bookingSuccess) {
    bookingForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const nameInput = bookingForm.querySelector('[name="name"]');
      const name = nameInput ? nameInput.value.trim() : 'Maker';
      const slotInput = bookingForm.querySelector('input[name="slot"]:checked');
      const slot = slotInput ? slotInput.value : 'Morning slot';

      bookingForm.style.display = 'none';
      bookingSuccess.classList.add('is-active');
      const nameSpan = bookingSuccess.querySelector('.booking-user-name');
      const slotSpan = bookingSuccess.querySelector('.booking-user-slot');
      if (nameSpan && name) nameSpan.textContent = name;
      if (slotSpan && slot) slotSpan.textContent = slot;
    });
  }

  // --------------------------------------------------------------------------
  // 4. Earlier Distribution Chain Scroll Animation
  // --------------------------------------------------------------------------
  const chainCard = document.querySelector('.chain-flow-horizontal');
  if (chainCard) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      chainCard.classList.add('chain-animated');
    } else {
      chainCard.classList.add('js-ready');
      if ('IntersectionObserver' in window) {
        const chainObserver = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              chainCard.classList.add('chain-animated');
              chainObserver.unobserve(entry.target);
            }
          });
        }, { threshold: 0.2 });
        chainObserver.observe(chainCard);
      } else {
        chainCard.classList.add('chain-animated');
      }
    }
  }

  // --------------------------------------------------------------------------
  // 5. Sticky Mobile WhatsApp Button Visibility Toggle (Homepage Only)
  // Hide sticky button while homepage hero is on screen; show when scrolled out
  // --------------------------------------------------------------------------
  const homeHero = document.getElementById('hero');
  const stickyWaBtn = document.querySelector('.btn-sticky-mobile-whatsapp, .sticky-whatsapp-mobile');
  const isHomePage = document.body.classList.contains('page-home') || !!document.getElementById('which-one');

  if (isHomePage && homeHero && stickyWaBtn) {
    if ('IntersectionObserver' in window) {
      const heroObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            stickyWaBtn.classList.remove('is-visible');
          } else {
            stickyWaBtn.classList.add('is-visible');
          }
        });
      }, {
        root: null,
        threshold: 0
      });
      heroObserver.observe(homeHero);
    } else {
      window.addEventListener('scroll', function () {
        const rect = homeHero.getBoundingClientRect();
        if (rect.bottom > 0) {
          stickyWaBtn.classList.remove('is-visible');
        } else {
          stickyWaBtn.classList.add('is-visible');
        }
      }, { passive: true });
    }
  }

})();
