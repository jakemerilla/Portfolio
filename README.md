# Jake Merilla's portfolio

## GitHub Pages bookings

The public portfolio uses GitHub Issues and GitHub Actions. Visitors need a GitHub account and submit a public issue with the requested date, time and duration. The Action checks the slot and allows one upcoming booking per GitHub account. It comments with the result and sends a signed notification to jakemerilla7@gmail.com. The calendar reflects confirmed issues. GitHub may take a short time to run the Action.

Requests and GitHub usernames are public. Do not include email addresses or private meeting details in issues. One person can create multiple accounts, so this cannot enforce one booking per individual.

### Activate email

1. Enable Issues and Actions in the repository settings.
2. Enable 2-Step Verification on your Gmail account and create a [Google app password](https://support.google.com/accounts/answer/185833).
3. In GitHub open Settings > Secrets and variables > Actions > New repository secret. Name it GMAIL_APP_PASSWORD and paste the app password.
4. Submit a test booking from the published portfolio. Check the issue, the Actions tab and your Gmail inbox.

Keep the app password private. Never commit it to the repository. The workflow retries pending notifications hourly. GitHub Actions standard runners are free for public repositories, subject to GitHub's limits and policies.

### Local development

The existing Node server supports local calendar testing with its own private file store and Resend configuration. Run node server.js and open http://localhost:3000. The Node backend and GitHub Issues store are separate.

Run the Node checks with node --test tests/bookings.test.cjs. Run the GitHub booking checks with python -m unittest discover -s tests -p test_github_bookings.py.

## Edit the portfolio

Edit index.html for the biography and sections. Duplicate a project-item or template-card article to add work, experience, activities or credentials. Add a resume.pdf and a download link in the About section when ready.

Styles are in style.css. Front-end interactions are in main.js. Inspiration images are in ImportantFile/inspiration.
# Portfolio
