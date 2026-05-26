# 📅 Appointment Booking System
### A beginner-friendly CRM Simulation in HTML, CSS & JavaScript

---

## 🗂 Folder Structure (MVC)

```
appointment-booking/
│
├── model/
│   └── appointment.js        ← Data: AppointmentStore, TIME_SLOTS, SERVICES
│
├── view/
│   └── index.html            ← UI: the form and booking list
│
├── controller/
│   └── bookingController.js  ← Logic: validation, submit, rendering
│
├── assets/
│   └── css/
│       └── styles.css        ← Design system: colors, typography, layout
│
└── README.md
```

---

## 🧠 MVC Explained

| Layer          | File                          | Does What?                                              |
|----------------|-------------------------------|---------------------------------------------------------|
| **Model**      | `model/appointment.js`        | Defines data shape, stores appointments, exports constants |
| **View**       | `view/index.html`             | HTML structure only — no logic, references JS + CSS      |
| **Controller** | `controller/bookingController.js` | Handles events, validates input, calls Model, updates View |
| **Assets**     | `assets/css/styles.css`       | All visual styles (part of the View layer)              |

---

## 🚀 How to Run

Open `view/index.html` directly in your browser. No server, no npm, no build step.

---

## ✨ Features

- ✅ Name, email, date, service, and time slot fields
- ✅ Time slots rendered as clickable chip buttons
- ✅ Real-time validation on blur + full validation on submit
- ✅ Success toast notification after booking
- ✅ Live appointment list with seed data
- ✅ Newest booking always appears at top of list
- ✅ In-memory data store (JavaScript array)
- ✅ Responsive two-column layout (stacks on mobile)
- ✅ XSS-safe rendering (escapeHtml utility)
- ✅ Accessible ARIA labels and live regions

---

## 🔗 CRM & Automation Context

This project simulates the **Appointment / Scheduling module** found in CRM systems.

```
Customer books → API saves lead → Automation fires
      ↓                 ↓                 ↓
  (this form)    (model/appointment.js  (in real tools:
                  shape → backend DB)    Zapier, Make,
                                         HubSpot, etc.)
```

### What happens in a real CRM after this form submits:

| Step | Action | Tool |
|------|--------|------|
| 1 | Appointment saved to database | Salesforce / HubSpot / Airtable |
| 2 | Calendar slot blocked | Google Calendar API / Outlook |
| 3 | Confirmation email sent | SendGrid / Mailchimp |
| 4 | Staff notified via Slack | Zapier + Slack |
| 5 | 24hr reminder SMS | Twilio |
| 6 | Post-appointment survey | Typeform + Zapier |
| 7 | Follow-up task created | HubSpot Workflows |

### Industry tools that connect to forms like this:
- **Calendly** — scheduling layer with CRM integrations
- **HubSpot** — full CRM with built-in meeting scheduler
- **Zapier / Make** — connects the form to 1000+ apps
- **Cliniko / SimplePractice** — healthcare-specific booking CRMs

---

## 📚 Concepts Demonstrated

| Concept | Location |
|---------|----------|
| MVC architecture | Folder structure + comments |
| CSS Custom Properties (variables) | `styles.css` `:root` block |
| CSS Grid (page layout) | `.page`, `.main-grid` |
| CSS Flexbox (components) | `.time-chips`, `.logo`, `.booking-details` |
| DOM manipulation | `bookingController.js` §5 |
| Event listeners | `bookingController.js` §1, §3 |
| Form validation | `bookingController.js` §4 |
| `setTimeout` (async simulation) | `handleFormSubmit()` |
| XSS prevention | `escapeHtml()` utility |
| Semantic HTML | All ARIA roles, labels, live regions |
| In-memory data store | `AppointmentStore` in model |
| Dynamic rendering from data | `renderTimeChips()`, `renderBookingList()` |

---

*A frontend MVC project for learning CRM concepts and automation workflows.*
