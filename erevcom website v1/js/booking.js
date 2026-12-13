/**
 * ============================================================================
 * Free Call Booking Pop-up Modal Component
 * eRevCom Design System — Clean Vanilla JS, Zero External Dependencies
 * ============================================================================
 */

(function () {
  'use strict';

  // --------------------------------------------------------------------------
  // Configuration Settings (easy to customize)
  // --------------------------------------------------------------------------
  const BOOKING_CONFIG = {
    slotDurationMinutes: 20,
    startHour: 10,        // 10:00 AM IST
    startMinute: 0,
    endHour: 18,          // 6:40 PM IST (last slot starts at 18:40)
    endMinute: 40,
    workingDays: [1, 2, 3, 4, 5, 6], // Monday (1) through Saturday (6); Sunday (0) is closed
    maxDaysAhead: 30,
    whatsappNumber: '919773694795',
    endpointUrl: '',                  // Add your booking service endpoint URL here when ready
    istOffsetMinutes: 330             // UTC +5:30
  };

  // State
  let currentStep = 1;
  let selectedDate = null;
  let selectedSlot = null;
  let viewYear = null;
  let viewMonth = null;
  let lastFocusedElement = null;
  let isSubmitting = false;

  // Helper: Get Current Date in IST
  function getNowIST() {
    const now = new Date();
    const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
    return new Date(utc + (BOOKING_CONFIG.istOffsetMinutes * 60000));
  }

  // Format date helper: YYYY-MM-DD
  function toDateKey(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  // Friendly date string: e.g. "Tuesday, 25 Nov"
  function formatFriendlyDate(date) {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${days[date.getDay()]}, ${date.getDate()} ${months[date.getMonth()]}`;
  }

  // Generate All Slots for a day
  function getAllSlots() {
    const slots = [];
    let curH = BOOKING_CONFIG.startHour;
    let curM = BOOKING_CONFIG.startMinute;
    const endH = BOOKING_CONFIG.endHour;
    const endM = BOOKING_CONFIG.endMinute;

    while (curH < endH || (curH === endH && curM <= endM)) {
      const h12 = curH % 12 === 0 ? 12 : curH % 12;
      const ampm = curH >= 12 ? 'PM' : 'AM';
      const timeStr = `${h12}:${String(curM).padStart(2, '0')} ${ampm}`;
      slots.push({
        label: timeStr,
        hour: curH,
        minute: curM
      });

      curM += BOOKING_CONFIG.slotDurationMinutes;
      if (curM >= 60) {
        curH += Math.floor(curM / 60);
        curM = curM % 60;
      }
    }
    return slots;
  }

  // DOM Elements cache
  let modalEl, backdropEl, dialogEl, closeBtnEl;
  let stepBadgeEl;
  let step1El, step2El, step3El;
  let monthLabelEl, prevMonthBtn, nextMonthBtn, daysGridEl;
  let slotsContainerEl, slotsHeaderEl;
  let step1NextBtn, step2BackBtn, step2SubmitBtn, step3CloseBtn, step3WaBtn;
  let summaryTextEl, changeDateBtn;
  let inputName, inputPhone, inputCraft;
  let errorName, errorPhone;
  let confirmMessageEl;

  function initElements() {
    modalEl = document.getElementById('booking-modal');
    if (!modalEl) return false;

    backdropEl = modalEl;
    dialogEl = modalEl.querySelector('.booking-modal-dialog');
    closeBtnEl = modalEl.querySelector('.booking-close-btn');
    stepBadgeEl = modalEl.querySelector('.booking-step-text');

    step1El = document.getElementById('booking-step-1');
    step2El = document.getElementById('booking-step-2');
    step3El = document.getElementById('booking-step-3');

    monthLabelEl = document.getElementById('booking-month-label');
    prevMonthBtn = document.getElementById('booking-prev-month');
    nextMonthBtn = document.getElementById('booking-next-month');
    daysGridEl = document.getElementById('booking-days-grid');

    slotsContainerEl = document.getElementById('booking-slots-container');
    slotsHeaderEl = document.getElementById('booking-slots-header');

    step1NextBtn = document.getElementById('booking-step1-next');
    step2BackBtn = document.getElementById('booking-step2-back');
    step2SubmitBtn = document.getElementById('booking-step2-submit');
    step3CloseBtn = document.getElementById('booking-step3-close');
    step3WaBtn = document.getElementById('booking-step3-wa');

    summaryTextEl = document.getElementById('booking-summary-time');
    changeDateBtn = document.getElementById('booking-change-date');

    inputName = document.getElementById('booking-name');
    inputPhone = document.getElementById('booking-phone');
    inputCraft = document.getElementById('booking-craft');

    errorName = document.getElementById('booking-error-name');
    errorPhone = document.getElementById('booking-error-phone');

    confirmMessageEl = document.getElementById('booking-confirm-message');

    return true;
  }

  // Open Modal
  function openModal(trigger) {
    if (!modalEl) {
      if (!initElements()) return;
    }

    lastFocusedElement = trigger || document.activeElement;
    currentStep = 1;
    selectedSlot = null;
    isSubmitting = false;

    const nowIST = getNowIST();
    viewYear = nowIST.getFullYear();
    viewMonth = nowIST.getMonth();

    // Default select date: either today if slots remain, or tomorrow
    const todaySlots = getAvailableSlotsForDate(nowIST);
    if (todaySlots.length > 0 && BOOKING_CONFIG.workingDays.includes(nowIST.getDay())) {
      selectedDate = new Date(nowIST.getFullYear(), nowIST.getMonth(), nowIST.getDate());
    } else {
      // Find next working day
      let nextDay = new Date(nowIST.getTime() + 86400000);
      while (!BOOKING_CONFIG.workingDays.includes(nextDay.getDay())) {
        nextDay = new Date(nextDay.getTime() + 86400000);
      }
      selectedDate = new Date(nextDay.getFullYear(), nextDay.getMonth(), nextDay.getDate());
      viewYear = selectedDate.getFullYear();
      viewMonth = selectedDate.getMonth();
    }

    renderStep(1);
    renderCalendar();
    renderSlots();

    backdropEl.classList.add('is-active');
    backdropEl.removeAttribute('hidden');
    document.body.style.overflow = 'hidden';

    // Focus close button initially
    setTimeout(() => {
      closeBtnEl.focus();
    }, 50);
  }

  // Close Modal
  function closeModal() {
    if (!backdropEl) return;
    backdropEl.classList.remove('is-active');
    backdropEl.setAttribute('hidden', '');
    document.body.style.overflow = '';

    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
    }
  }

  // Render Step Navigation
  function renderStep(step) {
    currentStep = step;
    stepBadgeEl.textContent = `Step ${step} of 3`;

    step1El.classList.toggle('is-visible', step === 1);
    step2El.classList.toggle('is-visible', step === 2);
    step3El.classList.toggle('is-visible', step === 3);

    // Toggle footer buttons
    if (step === 1) {
      step1NextBtn.style.display = 'inline-flex';
      step2BackBtn.style.display = 'none';
      step2SubmitBtn.style.display = 'none';
      step3CloseBtn.style.display = 'none';
      step3WaBtn.style.display = 'none';
      updateStep1NextButton();
    } else if (step === 2) {
      step1NextBtn.style.display = 'none';
      step2BackBtn.style.display = 'inline-flex';
      step2SubmitBtn.style.display = 'inline-flex';
      step3CloseBtn.style.display = 'none';
      step3WaBtn.style.display = 'none';

      const friendlyDate = formatFriendlyDate(selectedDate);
      summaryTextEl.textContent = `${friendlyDate} at ${selectedSlot} IST`;
      clearErrors();
      setTimeout(() => inputName.focus(), 100);
    } else if (step === 3) {
      step1NextBtn.style.display = 'none';
      step2BackBtn.style.display = 'none';
      step2SubmitBtn.style.display = 'none';
      step3CloseBtn.style.display = 'inline-flex';
      step3WaBtn.style.display = 'inline-flex';

      const friendlyDate = formatFriendlyDate(selectedDate);
      confirmMessageEl.textContent = `You're booked! We will call you on ${friendlyDate} at ${selectedSlot} IST.`;
      setTimeout(() => step3CloseBtn.focus(), 100);
    }

    // Scroll body to top on step change
    modalEl.querySelector('.booking-modal-body').scrollTop = 0;
  }

  // Render Calendar Grid
  function renderCalendar() {
    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    monthLabelEl.textContent = `${monthNames[viewMonth]} ${viewYear}`;

    const nowIST = getNowIST();
    const todayKey = toDateKey(nowIST);
    const maxDate = new Date(nowIST.getTime() + (BOOKING_CONFIG.maxDaysAhead * 86400000));

    // Disable prev month if viewing current month or earlier
    const isCurrentOrPastMonth = (viewYear < nowIST.getFullYear()) ||
      (viewYear === nowIST.getFullYear() && viewMonth <= nowIST.getMonth());
    prevMonthBtn.disabled = isCurrentOrPastMonth;

    // Disable next month if viewing beyond maxDaysAhead
    const isMaxMonth = (viewYear > maxDate.getFullYear()) ||
      (viewYear === maxDate.getFullYear() && viewMonth >= maxDate.getMonth());
    nextMonthBtn.disabled = isMaxMonth;

    daysGridEl.innerHTML = '';

    // First day of month (0 = Sun, 1 = Mon, ... 6 = Sat)
    const firstDayIndex = new Date(viewYear, viewMonth, 1).getDay();
    // In Mon-Sun grid: Mon=0, Tue=1 ... Sun=6
    const leadingBlanks = (firstDayIndex + 6) % 7;

    for (let i = 0; i < leadingBlanks; i++) {
      const blank = document.createElement('div');
      blank.className = 'calendar-day-blank';
      daysGridEl.appendChild(blank);
    }

    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    for (let day = 1; day <= daysInMonth; day++) {
      const cellDate = new Date(viewYear, viewMonth, day);
      const cellKey = toDateKey(cellDate);
      const dayOfWeek = cellDate.getDay();

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'calendar-day-cell';
      btn.textContent = day;
      btn.setAttribute('aria-label', `${day} ${monthNames[viewMonth]} ${viewYear}`);

      const isPast = cellKey < todayKey;
      const isBeyond = cellDate > maxDate;
      const isClosedDay = !BOOKING_CONFIG.workingDays.includes(dayOfWeek);

      // Check if day is today and all slots passed
      let noSlotsLeft = false;
      if (cellKey === todayKey) {
        btn.classList.add('is-today');
        const availableToday = getAvailableSlotsForDate(cellDate);
        if (availableToday.length === 0) noSlotsLeft = true;
      }

      if (isPast || isBeyond || isClosedDay || noSlotsLeft) {
        btn.disabled = true;
        btn.setAttribute('aria-disabled', 'true');
      } else {
        if (selectedDate && toDateKey(selectedDate) === cellKey) {
          btn.classList.add('is-selected');
          btn.setAttribute('aria-selected', 'true');
        }

        btn.addEventListener('click', () => {
          selectedDate = cellDate;
          selectedSlot = null; // reset slot on new date selection
          renderCalendar();
          renderSlots();
          updateStep1NextButton();
        });
      }

      daysGridEl.appendChild(btn);
    }
  }

  // Get available slots for a given date
  function getAvailableSlotsForDate(date) {
    const allSlots = getAllSlots();
    const nowIST = getNowIST();
    const isToday = toDateKey(date) === toDateKey(nowIST);

    if (!isToday) {
      return allSlots;
    }

    const currentHour = nowIST.getHours();
    const currentMinute = nowIST.getMinutes();

    return allSlots.filter(s => {
      if (s.hour > currentHour) return true;
      if (s.hour === currentHour && s.minute > currentMinute) return true;
      return false;
    });
  }

  // Render Slots in Column
  function renderSlots() {
    if (!selectedDate) {
      slotsContainerEl.innerHTML = '<div class="booking-empty-slots">Please select a date on the calendar</div>';
      slotsHeaderEl.textContent = 'Available times';
      updateStep1NextButton();
      return;
    }

    const friendlyDate = formatFriendlyDate(selectedDate);
    slotsHeaderEl.textContent = `Available times for ${friendlyDate}:`;

    const available = getAvailableSlotsForDate(selectedDate);
    slotsContainerEl.innerHTML = '';

    if (available.length === 0) {
      slotsContainerEl.innerHTML = '<div class="booking-empty-slots">No slots available for this day. Please choose another date.</div>';
      updateStep1NextButton();
      return;
    }

    const list = document.createElement('div');
    list.className = 'booking-slots-list';

    available.forEach(slot => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'booking-slot-btn';
      btn.textContent = slot.label;
      btn.setAttribute('aria-label', `${slot.label} Indian Standard Time`);

      if (selectedSlot === slot.label) {
        btn.classList.add('is-selected');
        btn.setAttribute('aria-pressed', 'true');
      } else {
        btn.setAttribute('aria-pressed', 'false');
      }

      btn.addEventListener('click', () => {
        selectedSlot = slot.label;
        list.querySelectorAll('.booking-slot-btn').forEach(b => {
          b.classList.remove('is-selected');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('is-selected');
        btn.setAttribute('aria-pressed', 'true');
        updateStep1NextButton();
      });

      list.appendChild(btn);
    });

    slotsContainerEl.appendChild(list);
    updateStep1NextButton();
  }

  function updateStep1NextButton() {
    step1NextBtn.disabled = !(selectedDate && selectedSlot);
  }

  function clearErrors() {
    inputName.classList.remove('has-error');
    inputPhone.classList.remove('has-error');
    errorName.classList.remove('is-visible');
    errorPhone.classList.remove('is-visible');
  }

  // Validate Step 2 Form
  function validateStep2() {
    clearErrors();
    let isValid = true;

    const nameVal = inputName.value.trim();
    if (!nameVal) {
      inputName.classList.add('has-error');
      errorName.textContent = 'Please enter your name.';
      errorName.classList.add('is-visible');
      isValid = false;
    }

    // Phone validation: Indian mobile 10-digit number
    let rawPhone = inputPhone.value.trim().replace(/[\s\-\(\)]/g, '');
    if (rawPhone.startsWith('+91')) rawPhone = rawPhone.substring(3);
    else if (rawPhone.startsWith('91') && rawPhone.length === 12) rawPhone = rawPhone.substring(2);
    else if (rawPhone.startsWith('0') && rawPhone.length === 11) rawPhone = rawPhone.substring(1);

    const isPhoneValid = /^[6-9]\d{9}$/.test(rawPhone);
    if (!isPhoneValid) {
      inputPhone.classList.add('has-error');
      errorPhone.textContent = 'Please enter a valid 10-digit WhatsApp phone number.';
      errorPhone.classList.add('is-visible');
      isValid = false;
    }

    return isValid ? { name: nameVal, phone: rawPhone, craft: inputCraft.value.trim() } : null;
  }

  // Submit Logic
  function submitBooking(data) {
    if (isSubmitting) return;
    isSubmitting = true;
    step2SubmitBtn.disabled = true;
    step2SubmitBtn.textContent = 'Booking...';

    const friendlyDate = formatFriendlyDate(selectedDate);
    const dateFormatted = `${friendlyDate}, ${selectedDate.getFullYear()}`;
    const timeFormatted = `${selectedSlot} IST`;

    // Construct WhatsApp message
    let waMessage = `Hi, I would like to book a free call on ${dateFormatted} at ${timeFormatted}. My name is ${data.name}.`;
    if (data.craft) {
      waMessage += ` I make/sell: ${data.craft}.`;
    }

    const waUrl = `https://wa.me/${BOOKING_CONFIG.whatsappNumber}?text=${encodeURIComponent(waMessage)}`;

    // Set secondary WA button on Step 3 confirmation
    step3WaBtn.setAttribute('href', waUrl);

    // If an endpoint URL is configured, send async POST; otherwise open WhatsApp directly
    if (BOOKING_CONFIG.endpointUrl && BOOKING_CONFIG.endpointUrl.trim() !== '') {
      fetch(BOOKING_CONFIG.endpointUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.name,
          phone: data.phone,
          craft: data.craft,
          date: dateFormatted,
          time: timeFormatted
        })
      }).catch(err => {
        console.warn('Booking endpoint request failed, proceeding to confirmation', err);
      }).finally(() => {
        finishBooking(waUrl);
      });
    } else {
      // Static site default: open WhatsApp and advance to confirmation
      setTimeout(() => {
        window.open(waUrl, '_blank', 'noopener,noreferrer');
        finishBooking(waUrl);
      }, 300);
    }
  }

  function finishBooking(waUrl) {
    isSubmitting = false;
    step2SubmitBtn.disabled = false;
    step2SubmitBtn.textContent = 'Book my call';
    renderStep(3);
  }

  // Focus trap
  function handleKeyDown(e) {
    if (!backdropEl || !backdropEl.classList.contains('is-active')) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      closeModal();
      return;
    }

    if (e.key === 'Tab') {
      const focusables = dialogEl.querySelectorAll(
        'button:not([disabled]), input:not([disabled]), a[href]:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }
  }

  // Setup Event Handlers
  function bindEvents() {
    closeBtnEl.addEventListener('click', closeModal);
    step3CloseBtn.addEventListener('click', closeModal);

    // Close on backdrop click outside dialog
    backdropEl.addEventListener('click', (e) => {
      if (e.target === backdropEl) {
        closeModal();
      }
    });

    prevMonthBtn.addEventListener('click', () => {
      viewMonth--;
      if (viewMonth < 0) {
        viewMonth = 11;
        viewYear--;
      }
      renderCalendar();
    });

    nextMonthBtn.addEventListener('click', () => {
      viewMonth++;
      if (viewMonth > 11) {
        viewMonth = 0;
        viewYear++;
      }
      renderCalendar();
    });

    step1NextBtn.addEventListener('click', () => {
      if (selectedDate && selectedSlot) {
        renderStep(2);
      }
    });

    changeDateBtn.addEventListener('click', () => {
      renderStep(1);
    });

    step2BackBtn.addEventListener('click', () => {
      renderStep(1);
    });

    step2SubmitBtn.addEventListener('click', (e) => {
      e.preventDefault();
      const validData = validateStep2();
      if (validData) {
        submitBooking(validData);
      }
    });

    // Clear input errors on user input
    inputName.addEventListener('input', () => {
      if (inputName.value.trim()) {
        inputName.classList.remove('has-error');
        errorName.classList.remove('is-visible');
      }
    });

    inputPhone.addEventListener('input', () => {
      inputPhone.classList.remove('has-error');
      errorPhone.classList.remove('is-visible');
    });

    document.addEventListener('keydown', handleKeyDown);

    // Universal Trigger Listener for all "Book a free call" booking modal triggers
    document.addEventListener('click', (e) => {
      const target = e.target.closest(
        '[data-modal-open="booking-modal"], .js-open-booking, button, a'
      );
      if (!target) return;

      const hasModalAttr = target.getAttribute('data-modal-open') === 'booking-modal';
      const hasClass = target.classList.contains('js-open-booking');
      const text = (target.textContent || '').trim().toLowerCase();
      const isBookCall = text.includes('book a free call');

      if (hasModalAttr || hasClass || (isBookCall && !target.closest('#booking-modal, .lead-form') && target.type !== 'submit')) {
        e.preventDefault();
        openModal(target);
      }
    });
  }

  // Initialize on DOM Ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      if (initElements()) bindEvents();
    });
  } else {
    if (initElements()) bindEvents();
  }

  // Export to window for external control if needed
  window.eRevBookingModal = {
    open: openModal,
    close: closeModal,
    config: BOOKING_CONFIG
  };
})();
