# VAGenus — website

A front-end-only website for a Volkswagen Group (VAG) specialist: coding, maintenance,
spare parts and a 7-step booking flow that sends every request to your WhatsApp.
No backend or database is needed. It runs on any static host (Netlify, Vercel, GitHub Pages, cPanel…).

## Files
```
index.html        page shell + SEO tags
css/style.css     all styling (dark glassmorphism theme)
js/config.js      ← EDIT THIS: WhatsApp number, prices, services, parts, hours, brands
js/icons.js       custom icons + car illustration
js/app.js         the application (routing, selector, booking, cart, WhatsApp)
```

## Before you go live
1. Open `js/config.js` and set `business.whatsappNumber` (digits only, international format,
   e.g. `201001234567`). Until it's set, the Confirm button stays disabled.
2. Add your phone, email, address and Maps link (they appear on the contact section and footer).
3. Replace the sample `reviews` with real customer reviews, or set `reviews: []` to hide the section.
4. Check prices, opening hours (`schedule.hours`) and holidays (`schedule.closedDates`).
5. Optional: add product photos by putting a URL in each part's `image` field.

## How it works
- **Vehicle selector**: brand → model → year → engine, or a manual entry.
- **Booking**: vehicle → category → services/parts → details → schedule → contact → review.
  On confirm, WhatsApp opens with a formatted message (separate format for spare-parts orders).
  The customer still has to press **Send**; the site says clearly that the booking isn't confirmed
  until you reply.
- **Appointment slots** follow your working hours and minimum notice. There is no server,
  so the site can't see bookings other people made. You confirm the final time in WhatsApp.
- **Photos** can't be attached through a WhatsApp link, so the message says how many photos
  there are and the customer sends them in the same chat.
- **My Requests** keeps the customer's selected car, parts order and request history in their
  own browser (localStorage).

## Run locally
Open `index.html` in a browser, or serve the folder: `python3 -m http.server 8080`.
