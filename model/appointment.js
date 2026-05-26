

'use strict';

/* ── 1. APPOINTMENT DATA SHAPE ───────────────────────────
   This object documents what a single appointment looks
   like. Think of it as a "schema" or "blueprint".
   Each booking submitted through the form will produce
   an object that matches this shape.
──────────────────────────────────────────────────────── */
const AppointmentSchema = {
  id:          'string  — auto-generated unique ID',
  createdAt:   'string  — ISO 8601 timestamp of booking',
  status:      'string  — "pending" | "confirmed" | "cancelled"',
  contact: {
    name:      'string  — full name of the customer',
    email:     'string  — email address for confirmations',
  },
  appointment: {
    date:      'string  — selected date (YYYY-MM-DD)',
    time:      'string  — selected time slot (HH:MM)',
    service:   'string  — service type chosen from dropdown',
  }
};


/* ── 2. IN-MEMORY STORE ──────────────────────────────────
   This array acts as our "database table" for this session.
   It starts with two seed entries so the booking list
   is not empty on first load.
──────────────────────────────────────────────────────── */
const AppointmentStore = {

  /* The master list of all appointments this session */
  _appointments: [
    {
      id: 'appt-seed-001',
      createdAt: new Date(Date.now() - 86400000).toISOString(), // Yesterday
      status: 'confirmed',
      contact: {
        name:  'Elena Reyes',
        email: 'elena.reyes@email.com',
      },
      appointment: {
        date:    getTodayString(1),   // Tomorrow's date
        time:    '10:00',
        service: 'Consultation',
      }
    },
    {
      id: 'appt-seed-002',
      createdAt: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
      status: 'pending',
      contact: {
        name:  'Marco dela Cruz',
        email: 'marco.dc@company.ph',
      },
      appointment: {
        date:    getTodayString(3),   // 3 days from now
        time:    '14:30',
        service: 'Product Demo',
      }
    }
  ],

  /* ── CREATE: Add a new appointment ───────────────────── */
  add(appointmentData) {
    const newAppointment = {
      id:        generateId(),
      createdAt: new Date().toISOString(),
      status:    'pending',
      contact: {
        name:  appointmentData.name,
        email: appointmentData.email,
      },
      appointment: {
        date:    appointmentData.date,
        time:    appointmentData.time,
        service: appointmentData.service,
      }
    };

    this._appointments.push(newAppointment);
    return newAppointment; // Return the created object
  },

  /* ── READ: Return all appointments, newest first ─────── */
  getAll() {
    // Sort by createdAt descending (most recent first)
    return [...this._appointments].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );
  },

  /* ── READ: Get count ─────────────────────────────────── */
  count() {
    return this._appointments.length;
  }
};


/* ── 3. UTILITY FUNCTIONS ────────────────────────────────
   Helper functions used by the Model.
──────────────────────────────────────────────────────── */

/**
 * Generates a unique ID for each appointment.
 * Format: appt-{timestamp}-{random}
 */
function generateId() {
  return `appt-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}

/**
 * Returns a date string N days from today (YYYY-MM-DD).
 * Used to create realistic seed data dates.
 * @param {number} daysOffset - how many days ahead
 */
function getTodayString(daysOffset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return d.toISOString().split('T')[0];
}


/* ── 4. SERVICE OPTIONS ──────────────────────────────────
   The list of bookable services.
   In a real CRM, these would come from a database table
   (e.g. "services" or "products") and might include
   duration, price, and assigned staff member.
──────────────────────────────────────────────────────── */
const SERVICES = [
  { value: 'Consultation',   label: 'Initial Consultation',  duration: '30 min' },
  { value: 'Follow-up',      label: 'Follow-up Session',     duration: '20 min' },
  { value: 'Product Demo',   label: 'Product Demo',          duration: '45 min' },
  { value: 'Support',        label: 'Technical Support',     duration: '30 min' },
  { value: 'Strategy Call',  label: 'Strategy Call',         duration: '60 min' },
];


/* ── 5. TIME SLOTS ───────────────────────────────────────
   Available time slots for bookings.
   In a real system, slots would be dynamically generated
   based on: staff calendars, existing bookings, business
   hours, timezone, and service duration.
──────────────────────────────────────────────────────── */
const TIME_SLOTS = [
  '08:00', '08:30', '09:00', '09:30',
  '10:00', '10:30', '11:00', '11:30',
  '13:00', '13:30', '14:00', '14:30',
  '15:00', '15:30', '16:00', '16:30',
];


/*
  ── CRM & AUTOMATION CONTEXT ─────────────────────────────
  
  In a real Appointment Booking CRM workflow:
  
  1. BOOKING CREATED (this form)
     → POST to backend API → saved to database
  
  2. CONFIRMATION EMAIL (automated)
     → Triggered by webhook → SendGrid / Mailchimp
     → Customer receives: date, time, service, location
  
  3. CALENDAR SYNC (automated)
     → Google Calendar API / Outlook API
     → Blocks the time slot for the assigned staff
     → Sends calendar invite to customer
  
  4. REMINDER SEQUENCE (automated)
     → 24 hours before: SMS via Twilio
     → 1 hour before: email reminder
  
  5. POST-APPOINTMENT (automated)
     → 2 hours after: feedback survey sent
     → 24 hours after: follow-up task created for staff
     → If no-show: re-booking email triggered
  
  Tools that power this:
  - Zapier / Make (no-code automation)
  - HubSpot CRM (contact + deal management)
  - Calendly (scheduling layer)
  - Twilio (SMS)
  - SendGrid (transactional email)
  ────────────────────────────────────────────────────── */
