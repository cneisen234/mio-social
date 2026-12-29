@AGENTS.md

# Mio Social: design and decisions

Smoothie and refresher shop in Mio, MI. **Going live** (Chris, 2026-12-04); it started as a demo. Chris's global rules apply; this file is only what's specific to this site.

## The look (Chris, 2026-11-19)
- **Source:** the round swirl logo leads every design decision. Their other graphics only add to the cheerful mood. Seasonal art and the "We're moving" flyer are ignored.
- **Palette:** measured off the swirl. Strawberry leads, teal is the sparing pop, and the other fruit colors stay in the drawings. Exact values are at the top of `app/globals.css`.
- **Fonts:** Nunito (display), Sniglet (titles and buttons), Gochi Hand (hand accent), Nunito Sans (body).
- **The pieces:** the `Swirl` ribbon between sections, the drawn `Cup` and `Fruit`, and the easel board as the open sign.

## Decisions
- **The astronaut picture** (`public/brand/mio-social-astronauts.webp`) is the owners' new logo. It doesn't replace the swirl. `Poster` shows it on Home, About Us and Menu (Chris, 2026-12-04).
- **The menu matches the owners' menu picture exactly** (Chris, 2026-12-04): same sections, order and names.
- The name is "Mio Social". Pages can use variations, like "Mio Social Smoothies".
- 339 E Miller Rd is confirmed.
- No owner name or real phone. The email is mio.social.mi@gmail.com, with dots (Chris, 2026-12-29).
- Winter hours are Monday to Friday, 11 to 6 (Chris, 2026-12-04). Closed weekends is his assumption. Their Google listing is out of date, so don't use it.
- No contact form unless Chris asks for one.
- **Share picture:** the swirl logo (Chris, 2026-12-04), `app/opengraph-image.png`.
- **Never show a payment-method line** like "cash or card".
- **No online ordering** (Chris, 2026-12-04). `/menu` lists the drinks, and people order at the shop.
- The 404 page has playful wording because Chris asked for it here.
- "No added sugar" on the menu is the owners' own line, and stays (Chris, 2026-12-29).
- `lib/recaptcha.ts` stays though no form uses it yet: every live site has it.
