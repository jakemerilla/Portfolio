# Jake Merilla's portfolio

## Start the shared calendar

Install Node.js, open PowerShell in this folder, and run

    node server.js

Open http://localhost:3000. Visitors can see available dates and times, select a duration, book a slot, and download a calendar file. The server checks for overlaps before saving.

Default availability is Monday through Friday, 9 AM to 5 PM Philippine time. Bookings are accepted up to 90 days ahead. Edit the working hours in server.js to change the schedule.

## Publish

GitHub Pages is static hosting. Shared bookings and automatic email require the Node.js server. Deploy it to a Node.js host with HTTPS and persistent storage. Set PORT and HOST as required by the host. SCHEDULE_DATA_DIR can point to a private persistent directory. Run one server instance with the file-based store.

## Automatic appointment emails

The server sends a signed appointment notification to jakemerilla7@gmail.com through Resend. The visitor's address is set as the reply address. Notifications are saved and retried on delivery failure. A provider acceptance does not guarantee inbox delivery.

Configure these environment variables on the server host. Keep the API key in the host's secret settings.

- RESEND_API_KEY — a Resend API key with sending permission
- EMAIL_FROM — a sender address on your verified Resend domain, such as Portfolio <appointments@your-domain.com>
- OWNER_EMAIL — optional recipient override
- SCHEDULE_DATA_DIR — a private persistent directory

For GitHub Pages, set PORTFOLIO_ORIGIN to https://jakemerilla.github.io on the server, then set the booking-api-base meta tag in index.html to the deployed server's HTTPS origin. The browser will use that server for availability and bookings. With no configured server, booking is unavailable.

### Deploy from GitHub with Render

The included render.yaml defines a Node web service with a persistent disk. Creating the Blueprint in Render incurs charges for the service and disk. Review the price before deploying.

1. In Render, create a Blueprint and connect the Portfolio repository.
2. Enter RESEND_API_KEY and EMAIL_FROM in Render's secret fields. For testing with the same Resend account email as the recipient, EMAIL_FROM can be Portfolio <onboarding@resend.dev>. Use a verified sending domain for production.
3. After deployment, copy the service's HTTPS URL. Set the content of the booking-api-base meta tag in index.html to that URL, then commit and push to GitHub.
4. Open the GitHub Pages site and test a booking. Never put the API key in index.html or commit it to GitHub.

Each email address can have one upcoming booking at a time. Matching ignores case and surrounding whitespace. This does not verify ownership of an email address. Booking names, emails and details are stored privately in data/schedule.json by default. The public calendar returns only available times. Keep the data directory private and back it up.

Run the automated checks with `node --test tests/bookings.test.cjs`. The tests use a simulated email provider.

## Edit the portfolio

Edit index.html for the biography and sections. Duplicate a project-item or template-card article to add work, experience, activities or credentials. Add a resume.pdf and a download link in the About section when ready.

Styles are in style.css. Front-end interactions are in main.js. Inspiration images are in ImportantFile/inspiration.
# Portfolio
