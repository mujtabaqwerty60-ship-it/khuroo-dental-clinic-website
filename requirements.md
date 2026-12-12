# Khuroo Dental Clinic Website Requirements

## Clinic information and contact

- Present the real Khuroo Dental Clinic in Sopore, its location, operating hours, and available treatments; do not introduce demo or placeholder business content.
- Direct appointment inquiries to the clinic’s Instagram contact. Do not imply that online booking is operational.
- Keep the existing clinic identity, logo, and visual style.

## Treatment imagery

- Show illustrative photos on all five treatment cards: general dental care, cosmetic dentistry, braces and alignment, dental implants, and minor oral surgery.
- Use compact responsive local image assets with useful alt text. Preserve the existing braces and implant photos.
- Do not use a portrait or identifiable photo of the clinic’s doctor. Record the source and license information for newly added stock imagery.

## Tooth illustration motion and accessibility

- The decorative captions around the tooth illustration orbit continuously at a gentle pace for visitors who have not requested reduced motion.
- Keep caption text upright and legible; use a stationary layout when `prefers-reduced-motion: reduce` is active.
- Keep the decorative illustration hidden from assistive technology.

## Production delivery

- Preserve the static Vite build configured for Vercel. Validate the production output and ensure every referenced image is present before pushing to the GitHub repository’s `main` branch.
