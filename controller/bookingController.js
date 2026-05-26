/*
  =========================================================
  CONTROLLER — bookingController.js
  
  ROLE IN MVC:
  The Controller is the coordinator between Model and View.
  It:
    1. Listens for user actions (button clicks, form submit)
    2. Reads/validates input from the View (form fields)
    3. Calls Model methods to store or retrieve data
    4. Updates the View to reflect the new state
  
  The Controller never stores data directly — that's the
  Model's job. It never builds complex UI structures from
  scratch — that's handled by render helper functions that
  belong to the View layer (included here for simplicity
  in a beginner project; in a larger app they'd be split
  into a separate view/renderer.js file).
  =========================================================
*/

'use strict';

/* ────────────────────────────────────────────────────────
   SECTION 1: INITIALIZATION
   Runs once when the DOM is fully loaded.
──────────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {

  /* ── 1A: Set the minimum bookable date to today ──────── */
  // Prevents users from picking past dates
  const dateInput = document.getElementById('apptDate');
  if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.setAttribute('min', today);
  }

  /* ── 1B: Render time slot chips ─────────────────────── */
  // Builds the time slot buttons from the Model's TIME_SLOTS array
  renderTimeChips();

  /* ── 1C: Render initial booking list ────────────────── */
  // Displays seed data from AppointmentStore
  renderBookingList();

  /* ── 1D: Update the appointment counter badge ────────── */
  updateCountBadge();

  /* ── 1E: Attach form submit listener ─────────────────── */
  const form = document.getElementById('bookingForm');
  if (form) {
    form.addEventListener('submit', handleFormSubmit);
  }

  /* ── 1F: Real-time validation on blur ────────────────── */
  // Validate each field as the user tabs away from it
  document.getElementById('guestName')?.addEventListener('blur', () => {
    validateField('guestName');
  });
  document.getElementById('guestEmail')?.addEventListener('blur', () => {
    validateField('guestEmail');
  });
  document.getElementById('apptDate')?.addEventListener('blur', () => {
    validateField('apptDate');
  });
  document.getElementById('apptService')?.addEventListener('blur', () => {
    validateField('apptService');
  });

  // Clear errors as the user starts re-typing
  ['guestName', 'guestEmail', 'apptDate', 'apptService'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', () => clearError(id));
  });

}); // End DOMContentLoaded


/* ────────────────────────────────────────────────────────
   SECTION 2: TIME CHIP RENDERING & SELECTION
──────────────────────────────────────────────────────── */

/** Tracks the currently selected time slot */
let selectedTime = null;

/**
 * Builds time slot chip buttons from TIME_SLOTS array (Model).
 * Inserts them into the #timeChips container in the View.
 */
function renderTimeChips() {
  const container = document.getElementById('timeChips');
  if (!container) return;

  container.innerHTML = ''; // Clear before rendering

  TIME_SLOTS.forEach(slot => {
    const btn = document.createElement('button');
    btn.type = 'button';                // Prevent form submit on click
    btn.className = 'time-chip';
    btn.textContent = formatTime(slot); // e.g. "10:00" → "10:00 AM"
    btn.dataset.value = slot;           // Store raw value as data attribute

    btn.addEventListener('click', () => selectTimeChip(btn, slot));

    container.appendChild(btn);
  });
}

/**
 * Handles clicking a time chip.
 * Deselects the old chip, selects the new one, saves the value.
 * @param {HTMLElement} chipEl - the button that was clicked
 * @param {string} timeValue   - the time string (e.g. "10:00")
 */
function selectTimeChip(chipEl, timeValue) {
  // Remove selected class from all chips
  document.querySelectorAll('.time-chip').forEach(c => c.classList.remove('selected'));

  // Add selected class to clicked chip
  chipEl.classList.add('selected');

  // Store the selected time
  selectedTime = timeValue;

  // Clear any time validation error
  const timeError = document.getElementById('timeError');
  const chipsContainer = document.getElementById('timeChips');
  if (timeError) timeError.classList.remove('visible');
  if (chipsContainer) chipsContainer.classList.remove('chips-invalid');
}


/* ────────────────────────────────────────────────────────
   SECTION 3: FORM SUBMISSION HANDLER
   Main controller function — orchestrates the whole flow.
──────────────────────────────────────────────────────── */

/**
 * Called when the booking form is submitted.
 * Validates all fields, then (if valid) creates a new
 * appointment in the Model and updates the View.
 * @param {Event} event - the form submit event
 */
function handleFormSubmit(event) {
  event.preventDefault(); // Stop browser page refresh

  /* ── Step 1: Collect field values from the View ─────── */
  const formData = {
    name:    document.getElementById('guestName')?.value.trim(),
    email:   document.getElementById('guestEmail')?.value.trim(),
    date:    document.getElementById('apptDate')?.value,
    time:    selectedTime,
    service: document.getElementById('apptService')?.value,
  };

  /* ── Step 2: Validate all fields ─────────────────────── */
  const nameValid    = validateField('guestName');
  const emailValid   = validateField('guestEmail');
  const dateValid    = validateField('apptDate');
  const serviceValid = validateField('apptService');
  const timeValid    = validateTimeSelection();

  // Stop if any validation failed
  if (!nameValid || !emailValid || !dateValid || !serviceValid || !timeValid) {
    // Scroll to first error
    document.querySelector('.has-error, .time-error.visible')?.scrollIntoView({
      behavior: 'smooth', block: 'center'
    });
    return;
  }

  /* ── Step 3: Simulate loading state on button ─────────── */
  const submitBtn = document.getElementById('submitBtn');
  submitBtn.disabled = true;
  submitBtn.textContent = 'Booking…';

  /* ── Step 4: Simulate async API delay ────────────────── */
  // In a real system: fetch('/api/appointments', { method: 'POST', body: ... })
  // Console log what would be sent, for learning purposes:
  console.log('📅 Appointment data to send to CRM API:', formData);

  setTimeout(() => {

    /* ── Step 5: Save to Model ───────────────────────── */
    const newAppt = AppointmentStore.add(formData);

    /* ── Step 6: Update the View ─────────────────────── */
    showToast(formData.name, formData.date, formData.time, formData.service);
    prependBookingItem(newAppt);    // Add to top of list
    updateCountBadge();             // Update header badge
    resetForm();                    // Clear form fields

    // Re-enable button
    submitBtn.disabled = false;
    submitBtn.innerHTML = '&#x2713; Book Appointment';

    // Reset button text after 3 seconds
    setTimeout(() => {
      submitBtn.innerHTML = 'Book Appointment &rarr;';
    }, 3000);

  }, 900); // 900ms simulated network delay
}


/* ────────────────────────────────────────────────────────
   SECTION 4: VALIDATION FUNCTIONS
──────────────────────────────────────────────────────── */

/**
 * Validates a single named form field.
 * Adds/removes .has-error class and shows error text.
 * @param {string} fieldId - the id of the input to validate
 * @returns {boolean} true if valid, false if not
 */
function validateField(fieldId) {
  const input = document.getElementById(fieldId);
  if (!input) return true;

  const value = input.value.trim();
  let errorMessage = null;

  switch (fieldId) {

    case 'guestName':
      if (!value)           errorMessage = 'Your name is required.';
      else if (value.length < 2) errorMessage = 'Please enter a full name.';
      break;

    case 'guestEmail':
      if (!value)           errorMessage = 'Email address is required.';
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
                            errorMessage = 'Please enter a valid email.';
      break;

    case 'apptDate':
      if (!value)           errorMessage = 'Please select a date.';
      else {
        const selected = new Date(value);
        const today    = new Date(); today.setHours(0,0,0,0);
        if (selected < today) errorMessage = 'Please select a future date.';
      }
      break;

    case 'apptService':
      if (!value)           errorMessage = 'Please select a service.';
      break;
  }

  // Update the View for this field
  showFieldError(fieldId, errorMessage);
  return errorMessage === null; // true = valid
}

/**
 * Validates the time chip selection.
 * @returns {boolean} true if a time is selected
 */
function validateTimeSelection() {
  const timeError    = document.getElementById('timeError');
  const chipsContainer = document.getElementById('timeChips');

  if (!selectedTime) {
    if (timeError) timeError.classList.add('visible');
    if (chipsContainer) chipsContainer.classList.add('chips-invalid');
    return false;
  }
  return true;
}

/**
 * Shows or clears the error state for a field.
 * @param {string} fieldId     - input element id
 * @param {string|null} message - error text, or null to clear
 */
function showFieldError(fieldId, message) {
  const input    = document.getElementById(fieldId);
  const fieldDiv = input?.closest('.field');
  const errorEl  = fieldDiv?.querySelector('.field-error');

  if (!input || !fieldDiv) return;

  if (message) {
    input.classList.add('invalid');
    fieldDiv.classList.add('has-error');
    if (errorEl) errorEl.textContent = message;
  } else {
    input.classList.remove('invalid');
    fieldDiv.classList.remove('has-error');
    if (errorEl) errorEl.textContent = '';
  }
}

/**
 * Clears the error state for a field (called on input events).
 */
function clearError(fieldId) {
  const input    = document.getElementById(fieldId);
  const fieldDiv = input?.closest('.field');
  const errorEl  = fieldDiv?.querySelector('.field-error');

  input?.classList.remove('invalid');
  fieldDiv?.classList.remove('has-error');
  if (errorEl) errorEl.textContent = '';
}


/* ────────────────────────────────────────────────────────
   SECTION 5: VIEW RENDERING FUNCTIONS
   These functions build HTML and inject it into the DOM.
──────────────────────────────────────────────────────── */

/**
 * Renders the full booking list from AppointmentStore.
 * Called once on page load.
 */
function renderBookingList() {
  const list = document.getElementById('bookingList');
  if (!list) return;

  const appointments = AppointmentStore.getAll();

  if (appointments.length === 0) {
    showEmptyState();
    return;
  }

  list.innerHTML = ''; // Clear
  appointments.forEach(appt => {
    const item = buildBookingItem(appt, false);
    list.appendChild(item);
  });
}

/**
 * Adds one new appointment item to the TOP of the list.
 * More efficient than re-rendering the whole list.
 * @param {object} appt - the appointment object from Model
 */
function prependBookingItem(appt) {
  const list = document.getElementById('bookingList');
  if (!list) return;

  // Remove empty state if present
  const emptyState = list.querySelector('.empty-state');
  if (emptyState) emptyState.remove();

  // Build and prepend the new item
  const item = buildBookingItem(appt, true); // true = "new" highlight
  list.prepend(item);

  // Remove the "new" highlight after 3 seconds
  setTimeout(() => item.classList.remove('new'), 3000);
}

/**
 * Builds a single <li> booking item element.
 * @param {object}  appt  - appointment data from Model
 * @param {boolean} isNew - add the green "new" highlight?
 * @returns {HTMLElement}
 */
function buildBookingItem(appt, isNew) {
  const li = document.createElement('li');
  li.className = `booking-item${isNew ? ' new' : ''}`;

  // Format the date nicely
  const displayDate = formatDate(appt.appointment.date);
  const displayTime = formatTime(appt.appointment.time);

  li.innerHTML = `
    <div>
      <div class="booking-name">${escapeHtml(appt.contact.name)}</div>
      <div class="booking-email">${escapeHtml(appt.contact.email)}</div>
    </div>
    <span class="status-badge ${appt.status}">${appt.status}</span>
    <div class="booking-details">
      <span class="detail-pill">📅 ${displayDate}</span>
      <span class="detail-pill">🕐 ${displayTime}</span>
      <span class="detail-pill">🔖 ${escapeHtml(appt.appointment.service)}</span>
    </div>
  `;

  return li;
}

/**
 * Shows the empty-state placeholder in the booking list.
 */
function showEmptyState() {
  const list = document.getElementById('bookingList');
  if (!list) return;

  list.innerHTML = `
    <li>
      <div class="empty-state">
        <div class="empty-icon">📋</div>
        <p>No appointments yet.<br>Book your first one using the form.</p>
      </div>
    </li>
  `;
}

/**
 * Shows the success toast notification after booking.
 */
function showToast(name, date, time, service) {
  const toast = document.getElementById('successToast');
  if (!toast) return;

  const firstName = name.split(' ')[0];
  const displayDate = formatDate(date);
  const displayTime = formatTime(time);

  toast.querySelector('strong').textContent = `Appointment booked, ${firstName}!`;
  toast.querySelector('span').textContent =
    `${service} · ${displayDate} at ${displayTime} · Confirmation email sent.`;

  toast.classList.add('visible');

  // Auto-hide after 5 seconds
  setTimeout(() => toast.classList.remove('visible'), 5000);
}

/**
 * Updates the appointment count badge in the site header.
 */
function updateCountBadge() {
  const el = document.getElementById('apptCount');
  if (el) el.textContent = AppointmentStore.count();
}

/**
 * Resets all form fields and the time chip selection.
 */
function resetForm() {
  document.getElementById('bookingForm')?.reset();

  // Clear time chip selection
  selectedTime = null;
  document.querySelectorAll('.time-chip').forEach(c => c.classList.remove('selected'));
}


/* ────────────────────────────────────────────────────────
   SECTION 6: UTILITY / HELPER FUNCTIONS
──────────────────────────────────────────────────────── */

/**
 * Converts "10:00" → "10:00 AM" / "14:30" → "2:30 PM"
 * @param {string} time24 - time in HH:MM format
 * @returns {string} formatted time string
 */
function formatTime(time24) {
  if (!time24) return '';
  const [hours, minutes] = time24.split(':').map(Number);
  const period = hours >= 12 ? 'PM' : 'AM';
  const h = hours % 12 || 12;
  return `${h}:${String(minutes).padStart(2, '0')} ${period}`;
}

/**
 * Converts "2025-06-20" → "June 20, 2025"
 * @param {string} dateStr - YYYY-MM-DD string
 * @returns {string} human-readable date
 */
function formatDate(dateStr) {
  if (!dateStr) return '';
  // Note: add 'T00:00' to avoid timezone offset issues
  const date = new Date(dateStr + 'T00:00');
  return date.toLocaleDateString('en-US', {
    year:  'numeric',
    month: 'long',
    day:   'numeric'
  });
}

/**
 * Escapes HTML special characters to prevent XSS injection.
 * Always escape user-provided content before inserting into HTML!
 * @param {string} str - raw user input
 * @returns {string} safely escaped string
 */
function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
