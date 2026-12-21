# Certificates

1. Save the certificate image here using a descriptive filename.
2. Copy a `certificate-thumb` button in [index.html](../../index.html). Give it a unique `data-certificate` key, set `aria-pressed="false"` and update its image and label.
3. Add the matching key to `certificates` in [portfolio.js](../../scripts/portfolio.js). Include the title, description, provider, date and optional `validUntil`.
4. Select the new thumbnail in the browser. Both the thumbnail and large preview use the same image. Check the previous and next buttons as well.

The first button determines the initial selection. If you change the first certificate, update the initial image and description in the HTML too.
