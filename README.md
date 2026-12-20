# Jake Merilla's portfolio

## Start the shared calendar

Install Node.js, open PowerShell in this folder, and run

    node server.js

Open http://localhost:3000. Visitors can see available dates and times, select a duration, book a slot, and download a calendar file. The server checks for overlaps before saving.

Default availability is Monday through Friday, 9 AM to 5 PM Philippine time. Bookings are accepted up to 90 days ahead. Edit the working hours in server.js to change the schedule.

## Publish

GitHub Pages and other static hosts offer email requests for preferred times. These requests require confirmation and do not reserve a slot. Shared bookings require the Node.js server. Opening index.html directly or using static-only hosting cannot provide live availability. Deploy to a Node.js host with HTTPS and persistent storage. Set PORT and HOST as required by the host. SCHEDULE_DATA_DIR can point to a private persistent directory.

Booking names, emails and details are stored privately in data/schedule.json by default. The public calendar returns only available times. Keep the data directory private and back it up. There is no owner dashboard or automatic email notification. Run one server instance with the file-based store.

## Edit the portfolio

Edit index.html for the biography and sections. Duplicate a project-item or template-card article to add work, experience, activities or credentials. Add a resume.pdf and a download link in the About section when ready.

Styles are in style.css. Front-end interactions are in main.js. Inspiration images are in ImportantFile/inspiration.
# Portfolio
