# Khuroo Dental Clinic Website Requirements

## Clinic information and public site
- Present Khuroo Dental Clinic in Sopore, its published location, operating hours, and available treatments; do not invent business information or qualifications.
- Keep the clinic identity, logo, existing visual style, and doctor-free dental imagery.
- Dr. Sajid Khuroo remains the lead profile. Visiting-doctor examples may remain explicitly labeled as examples/details pending until the clinic confirms their real names and qualifications.
- Doctor profiles and appointment requests must be manageable through the backend, not only by editing frontend source.

## Appointment requests
- Collect patient name, phone, optional email, requested date/day/time, requested treatment, doctor preference, and optional note/custom service.
- Guide visitors through a three-step booking flow (visit details, contact details, review) and allow treatment cards to preselect the matching service.
- Validate requests against published clinic hours and store them as pending requests in a persistent database.
- Do not treat request receipt as appointment confirmation. Only clinic staff may set a request to confirmed, cancelled, or completed.
- Disclose that submissions are stored for clinic follow-up; advise visitors not to include sensitive medical information in free-text notes.

## Admin and security
- Provide an authenticated admin area for reviewing/updating request status and editing doctor profiles.
- Bootstrap the first admin using a one-time deployment secret; store password hashes, never plaintext passwords.
- Keep credentials and database URLs in Vercel environment configuration, never in Git or frontend bundles.
- No email/SMS/calendar provider is assumed until configured separately.

## Imagery, motion, and accessibility
- Keep responsive illustrative photos on all five treatment cards with useful alt text; preserve supplied imagery and avoid doctor portraits.
- Record source/license information for added stock imagery.
- Use restrained, lightweight depth and motion (pointer-responsive tooth illustration, tactile treatment cards, and section reveals) without making the clinic feel distracting or difficult to use.
- Tooth-caption orbit remains gentle and accessible, with motion and transitions disabled under `prefers-reduced-motion: reduce` and decorative SVG hidden from assistive technology.

## Deployment
- Keep the Vite static frontend on Vercel and add serverless `/api/*` routes for backend operations.
- Require an operator-supplied MySQL-compatible `DATABASE_URL`, a strong `SESSION_SECRET`, and temporary `ADMIN_BOOTSTRAP_TOKEN` before production API activation.
- Include additive database migrations and setup instructions. Do not claim production storage/admin is live until the database is configured and migrations are applied.
