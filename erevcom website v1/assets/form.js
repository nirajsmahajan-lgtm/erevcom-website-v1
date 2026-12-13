/**
 * Shared Lead Form Controller
 * Single source of truth for validation, busy state, and submission feedback
 * across all pages with .lead-form.
 */
(function () {
  'use strict';

  // Set this endpoint URL when a delivery backend is ready.
  var FORM_ENDPOINT = '';
  var DEFAULT_BTN_LABEL = 'Book a free call \u2192';
  var BUSY_BTN_LABEL = 'Booking...';

  function isValidPhone(val) {
    var digits = val.replace(/\D/g, '');
    return digits.length >= 10 && digits.length <= 15;
  }

  function setError(input, errorEl, message) {
    if (errorEl) {
      if (message) errorEl.textContent = message;
      errorEl.classList.add('is-visible');
    }
    if (input) {
      input.classList.add('has-error');
      input.setAttribute('aria-invalid', 'true');
    }
  }

  function clearError(input, errorEl) {
    if (errorEl) {
      errorEl.classList.remove('is-visible');
    }
    if (input) {
      input.classList.remove('has-error');
      input.removeAttribute('aria-invalid');
    }
  }

  function initLeadForm(card) {
    var form = card.querySelector('.lead-form__form');
    var thanksBox = card.querySelector('.lead-form__thanks');
    if (!form) return;

    var nameInput = form.querySelector('[name="name"]');
    var phoneInput = form.querySelector('[name="phone"]');
    var nameError = form.querySelector('[data-error-for="name"]');
    var phoneError = form.querySelector('[data-error-for="phone"]');
    var submitBtn = form.querySelector('.lead-form__submit');
    var submitLabel = submitBtn ? submitBtn.querySelector('span') : null;
    var isSubmitting = false;

    function finishSubmit() {
      isSubmitting = false;
      if (submitBtn) submitBtn.disabled = false;
      if (submitLabel) submitLabel.textContent = DEFAULT_BTN_LABEL;
      form.style.display = 'none';
      if (thanksBox) {
        thanksBox.classList.add('is-active');
      }
    }

    if (nameInput) {
      nameInput.addEventListener('input', function () {
        if (nameInput.value.trim()) {
          clearError(nameInput, nameError);
        }
      });
    }

    if (phoneInput) {
      phoneInput.addEventListener('input', function () {
        if (isValidPhone(phoneInput.value.trim())) {
          clearError(phoneInput, phoneError);
        }
      });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (isSubmitting) return;

      var valid = true;
      clearError(nameInput, nameError);
      clearError(phoneInput, phoneError);

      var nameVal = nameInput ? nameInput.value.trim() : '';
      if (!nameVal) {
        setError(nameInput, nameError, 'Please enter your name.');
        valid = false;
      }

      var phoneVal = phoneInput ? phoneInput.value.trim() : '';
      if (!phoneVal) {
        setError(phoneInput, phoneError, 'Please enter your phone or WhatsApp number.');
        valid = false;
      } else if (!isValidPhone(phoneVal)) {
        setError(phoneInput, phoneError, 'Please enter a valid phone or WhatsApp number.');
        valid = false;
      }

      if (!valid) return;

      isSubmitting = true;
      if (submitBtn) submitBtn.disabled = true;
      if (submitLabel) submitLabel.textContent = BUSY_BTN_LABEL;

      if (FORM_ENDPOINT) {
        var payload = new FormData(form);
        fetch(FORM_ENDPOINT, {
          method: 'POST',
          body: payload
        })
          .then(function () { finishSubmit(); })
          .catch(function () { finishSubmit(); });
      } else {
        finishSubmit();
      }
    });
  }

  function initAll() {
    var cards = document.querySelectorAll('.lead-form');
    for (var i = 0; i < cards.length; i++) {
      initLeadForm(cards[i]);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }
})();
