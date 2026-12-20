# Contact form email with EmailJS

The public contact form sends its email directly from the browser using EmailJS. It also saves the inquiry through `/api/leads` for the admin lead records. EmailJS credentials are public client-side configuration, not secrets; never put an EmailJS private key in `NEXT_PUBLIC_` variables.

## Configure EmailJS

1. In the EmailJS dashboard, create an email service and a template.
2. Set the template's recipient to the address that should receive contact inquiries.
3. Use these template variables:

   - Subject: `New website inquiry from {{name}}`
   - Reply-To: `{{email}}`
   - Body:

     ```text
     Name: {{name}}
     Email: {{email}}
     Phone: {{phone}}

     Message:
     {{message}}
     ```

4. Copy the service ID, template ID and public key into the matching `NEXT_PUBLIC_EMAILJS_*` values in `.env.local` (or `.env` for your local setup).
5. Restart the Next.js dev server after changing environment variables.
6. Restrict allowed origins in EmailJS to your production domain and local development origin. Consider enabling EmailJS reCAPTCHA or other abuse protection before publishing the form.

The contact form passes `name`, `email`, `phone` and `message` to the template. An empty phone number is sent as `Not provided`. No EmailJS email is sent from a server route.
