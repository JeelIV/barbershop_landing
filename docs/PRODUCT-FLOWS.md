# Product flows: what the products really do

Reference for building the landing page journey. Read from the code on 2026-12-21:

- Web (public website + admin panel + API): client no Laravel web project (`~/Herd` ma)
- Staff app: `~/Documents/barbershop_apps/barbershop_app_lab` (Flutter; app docs in its `docs/`)

This is a code reading, not a live run. "Check" marks things to confirm on a running system.
Rule for the landing page: **show only what is on this page**. The source shop's name never appears.

## 1. The products

| Product | Who uses it | Where |
|---|---|---|
| Public website: Home, Services, Barbers, Gallery, About, Contact | Visitors | Phone or computer browser |
| Online booking (`/book`) and tracking (`/track-booking`) | Customers, no account and no app | Browser |
| Admin panel (`/admin`) | Owner and staff | Browser |
| SEO panel (`/seo/admin`, own login) | Owner: page titles and descriptions | Browser |
| Staff app | Owner and staff | Android; iOS build planned, not verified |

One database serves all of them, so a booking made on the website appears in the admin panel and the app.

## 2. Roles and what each sees

Screens are decided by permissions, not by fixed role names. The owner creates roles and ticks permissions.
Staff accounts have role "Staff" plus a permission role.

| | Owner / super admin | Staff (barber) |
|---|---|---|
| Appointments and calendar | Everyone's | Only their own |
| Dashboard | Whole shop | Their own |
| Money | Revenue, tips, every barber's earnings | Own earnings and tips (Staff Report) |
| Commission rates at checkout | Visible | Hidden |
| Catalog, staff, roles, settings | As permitted | Only if permitted |

- A permission removed by the owner disappears from the app without signing out.
- There is **no separate "front desk" or "receptionist" role** in the product. A shop can make one with permissions.

Permission groups: Appointment (view), Calendar (view), Customer, POS invoice (add, edit, show all), Report (view),
Staff, Role, Service, Service category, Product, Tax (GST), Shop closures, Slot (update), Gallery, Testimonial,
Setting (payment method), Dashboard cards.

## 3. Customer flow (website)

### 3.1 Booking: 5 steps

| Step | Screen | What the customer does | Notes |
|---|---|---|---|
| 1 | Booking method | Starts **by service** or **by barber** | |
| 2 | Services and barber | Picks one or more services (price, duration, photo; quantity up to 5), picks a barber or **First available** | Different services can go to different barbers. Running total on screen |
| 3 | Date and time | Picks a day and a free slot | Slots respect shop hours, barber hours, breaks, holidays/closures and existing bookings |
| 4 | Your details | Full name (required), phone (required, 10 digits), email (optional), note | No account, no password |
| 5 | Confirmation | Reviews services, barber, time, subtotal, tax, total; books | Tax is added or included, per the shop's tax setting |

On submit the server:

1. Checks the slot again. If someone took it, the customer is asked to pick another time.
2. Finds the customer by phone number, or creates a new record.
3. Saves the booking as **Pending**, with a booking code.
4. If an email was given, queues a confirmation email with the details and a tracking link.
5. Shows "Booking Confirmed!" with the booking code.

Note: the screen says "Booking Confirmed!" while the booking is still **Pending** in the admin until staff confirm it.

### 3.2 Tracking

The customer enters the booking code. Timeline: **Booking Received → Confirmed → Staff Assigned →
Ready for Appointment → Completed** (or **Cancelled**).

Read only: the customer **cannot** cancel or reschedule online.

## 4. Booking status (the thread that joins every role)

| Value | Name in admin | How it happens | Buttons offered in web admin |
|---|---|---|---|
| 0 | Pending | New website booking | Confirm, Reschedule, Cancel, Complete |
| 3 | Confirmed | Staff confirm it | Reschedule, Cancel, Complete |
| 4 | Rescheduled | Staff move it | Confirm, Complete, Cancel |
| 2 | Cancelled / Rejected | Staff cancel it | Reschedule |
| 1 | Completed | **Its invoice is made** | View |

"Complete" opens the checkout for that booking. So a booking ends by becoming an invoice.

Check: whether confirm, reschedule or cancel sends the customer any email. The admin code read here only changes
the status. **Do not show a "customer is notified" moment.**

## 5. Front of shop: admin panel and app

- **Appointments list**: every booking, filter by status, search, open details; call, message or copy the number (app).
- **Calendar**: one column per barber. Free, not available, break, and each status have their own look.
  Tap a booking for Confirm / Complete / Cancel / Reschedule / Edit. Tap a free spot to book a walk-in.
  Staff add breaks. Web: columns can be dragged to reorder. App: pinch to zoom and a landscape view.
- **Walk-in / phone booking**: staff add it; typing the phone number finds the existing customer.
- **No drag to reschedule.** Reschedule is tap, then pick a new time or barber.

## 6. The barber's day (app)

| Moment | What the app shows |
|---|---|
| Open | Fingerprint unlock (if turned on) |
| Morning | "Opening the day" card: how many booked, who is first, how many still wait for an answer |
| During the day | Home: today by barber, "My day" ring that fills with each finished booking, appointments tab, calendar |
| Between clients | Customer profile: visits and spend; call or message |
| Finish a cut | Open the booking, tap **Complete**, checkout opens filled in |
| End of day | "Day closed" card (amounts stay hidden until tapped) |
| Own tab "Me" | Earnings (tips + commission), own working hours, own report |

Also: global search, dark mode, pull to refresh, weekly story the owner can share as a picture.

Tabs: Home, Appointments, Calendar, More (owner) or Me (staff), with a centre button for a new sale.

## 7. Checkout and invoice

Made from a booking (Complete) or as a new sale for a walk-in. Web and app follow the same rules.

1. Customer: phone, name, email (all optional for a walk-in).
2. Services, each with the barber who did it.
3. Products, with stock.
4. Discount: separate for services and products.
5. Tip: split among the services that allow tips.
6. Tax: the shop's tax rate, included or added.
7. Payment method: a list the shop defines (cash, card machine and so on). **It is only recorded; no card is charged.**
8. Create: invoice number, booking marked Completed, commissions calculated (after the shop's service fee).

Then: view, edit, **email the invoice**, download PDF, print (app). The shop can set invoices to email automatically.

## 8. After the visit

- **Customer history**: every visit and total spend, found by phone number.
- **Follow-up email**: meant to remind the customer a set number of days after the visit.

**Known fault (from code, check on the server):** the follow-up command is scheduled **every minute** and keeps no
"already sent" record, so on the reminder day the same customer could get the email again and again.
Fix this before the landing page promotes follow-ups.

## 9. Owner: running the shop

| Area | What the owner does |
|---|---|
| Dashboard | Today's and upcoming bookings, top services, top barbers, top products |
| Reports | Revenue by date and barber, tips, service and product commission, payment methods, customers, products sold |
| Staff | Add barbers, photo, phone, commission, "is a barber" (can be booked), assign services, assign role |
| Roles | Create roles, tick permissions |
| Services and categories | Name, price, duration, photo, description, tips allowed, home page section |
| Products | Price, stock, commission, photo |
| Tax | Rates, included or added |
| Hours | Shop open/close per day, day off; each barber's working hours and full day off |
| Closures | Full day or part day, with a reason. Closed times cannot be booked |
| Payment methods | The list used at checkout |
| Settings | Reminder days, default duration, service fee, contact details, social links, email invoices automatically |
| Website content | Gallery photos, testimonials (shown on the home page), SEO titles and descriptions |

Sign in: email and password; forgotten password by emailed one-time code.

## 10. Not in the products (never claim)

- Online or card payment
- SMS or WhatsApp messages
- Push notifications (no notification package in the app)
- Customer app, customer account, online cancel or reschedule
- Drag to reschedule
- Several locations
- A verified iPhone build
- Stock that goes down by itself: the number on a product changes only when somebody edits it (checked 2026-12-24)
- A commission % per barber: the staff form has the field, but bills use the % of the service or the product only
- A client's total spend: the website adds it up wrongly (say "visits", not "spend")

**Fix in the product before a demo that shows commission:** the website's staff report and staff performance screens add equal
amounts only once (`SUM(DISTINCT ...)`), so commission and tips look too low. The bills themselves are right. Details: the app
project's `docs/WEB_DEV_FIXES.md`, Q68.

## 11. Selling to another shop: what is manual today

- The source shop's name is written into the code: about 130 places in the website (37 files) and 30 in the app
  (12 files), including the confirmation email subject. **It is not a setting.** Each new shop needs a rebrand
  and its own app build. "Your shop name, your brand" is true as a setup service, not as a self-serve switch.
- The default time zone is America/Edmonton and the Android id ends in `.ca`: check money and time zone per shop.
- A walk-in sale with no details is saved with a placeholder phone and email (web). Check before showing it to anyone.

## 12. One booking, start to end (the journey's spine)

```
Customer books on the website (5 steps)          -> Pending, code, email
  -> Owner/desk sees it: Appointments, Calendar  -> Confirm (or Reschedule)
     -> Barber sees it in the app: "next up"     -> cut
        -> Complete -> checkout -> invoice       -> Completed, email / PDF
           -> Customer: history, follow-up email (fix section 8 first)
              -> Owner: revenue, tips, barber earnings, reports
```

## 13. Problem and answer pairs (draft: client to confirm)

| Problem in a shop without it | Answered by | Section |
|---|---|---|
| The phone rings while you cut | Customers book online | 3 |
| Two clients, one chair, same time | Slots are checked; calendar per barber | 3, 5 |
| Nobody knows who is next | App home and calendar | 6 |
| Bills added up by hand | Checkout with tip and tax, invoice | 7 |
| "What did we make today?" | Reports and earnings | 9 |
| Everyone can see everything | Roles and permissions | 2 |
| Your shop listed beside others | Your own website | 1 |
| Clients do not come back | History and follow-up email | 8 |
