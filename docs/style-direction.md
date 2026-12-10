# Lareon Sense website — style direction

Draft v0.2, 2026-12-07. Revised after an Impeccable design review (v0.1 scored 22/40 on Nielsen, 14/32 on cognitive load). Sources: brand identity book v1.0 (`docs/brand_identity/`), pitch deck v38 (`docs/pitch_deck_pre-seed/`), five references from Daniela (screenshots in `ref/`).

---

## 1. One line

A calm, light, warm page that reads like a care brand and proves itself with engineering, and is honest that it is a pilot, not a product on a shelf. "Liniște acasă" first, "Fără camere · Date locale" right behind.

## 2. Decisions taken in this draft (override if wrong)

| Decision | Choice | Why |
|---|---|---|
| Who the first site is for | Adult children of seniors (in Romania and abroad) and private care homes. The brand book's "young parents" and "privacy architect" personas are out. | Deck v38 is seniors only. Mixed personas dilute the page. |
| Headline type | Plus Jakarta Sans 700, as the brand book says. No serif. | Keeps one identity with deck and app. |
| Hero media | Localized live SvelteKit composition over a Pitch-Deck-v38-style editorial illustration (`1600×1000`): two seniors at home + awake wagging-tail Yorkie (no radar label on the pet), high-wall Sensor Node, soft downward Teal radar sweep + Teal/Ochre rings + solid Alabaster pills, and a timeless `09:40` dual-parent phone card. | Shows Lareon Sense's core two-resident differentiation immediately in RO and EN with crisp responsive text (~190 KB assets vs duplicate videos). Real pilot video can follow after deployment. |
| Lead with | Independence and a quiet daily routine. Falls second. | Fear as the opener reads like an alarm company. The brand's archetype is the quiet guardian. |
| Status | Said plainly under the hero: pilot stage, 5 homes with DAS Sibiu, 2026. | "Request a pilot" alone reads as a shipping product. |
| Language | RO and EN, switch visible in the header, not only the footer. | Diaspora visitors land on the wrong version otherwise. |
| Care-home pricing | Price on request. | Decided by Răzvan, 2026-12-07. |
| DAS Sibiu on the site | Named, with logo, in this draft. Their confirmation is required before publishing. | Decided by Răzvan, 2026-12-07. |
| Where the code lives | Its own repository `blz-labs/lareon-sense-website`, SvelteKit with the static adapter, prerendered. A server adapter can be added later for a portal. | Decided by Răzvan, 2026-12-07. See section 10. |

## 3. Fixed by the brand book

| Token | Value | Use |
|---|---|---|
| Warm Sanctuary Cream | `#F6F1E7` | page canvas (60%) |
| Soft Linen Sand | `#EFE7D8` | section bands, panels |
| Pure Alabaster | `#FAF7F2` | cards |
| Warm Sand Divider | `#DED4C2` | 1px card borders, gridlines |
| Deep Sanctuary Teal | `#235D63` (6.48:1) | primary CTA, headings (30%) |
| Calm Sage Teal | `#4E8A88` (3.52:1) | hover, non-text only; never small text |
| Warm Hearth Ochre | `#D39B38` | accents, badges (10%); always with Charcoal ink, never white text |
| Deep Forest Charcoal | `#1B2422` (14.1:1) | headings, body |
| Warm Slate Olive | `#525E5B` (6.02:1) | subtitles, captions |
| Moss Calm | `#2E6F5E` | success / "all quiet" |
| Terracotta | `#B84A39` | offline / action needed |

Rules: light backgrounds only, no dark sections. Buttons: Alabaster on Teal. Rounded caps on rings and bars. Feature card: icon badge, human-benefit headline, one line of engineering proof. Voice: calm, transparent, human. Say "camera-free sensing", "local data". Never "surveillance", "tracking", "spy", "intrusion alarm".

Small Romanian anchors stay on both language versions, but only two: **Fără camere** and **Date locale**. The rest add noise.

## 4. Type and accessibility (tightened from the book)

- Body DM Sans **18px** / 1.6 (book says 17; older readers need more). Captions 16px minimum.
- H1 52/1.12, H2 36/1.20, Plus Jakarta Sans 700.
- Numbers and labels: JetBrains Mono 500, 14px minimum (book says 13).
- Touch targets 48px. Inputs 48px tall. Focus ring 2px Teal, visible on Sand and Cream.
- Page must work at 200% zoom and reflow to 320px.
- No text directly on photos without a solid Alabaster backing.
- No scroll animations at all. Hover lift on cards, that is the motion. Calm means still.
- Pale teal `#DCE8E7` next to Sand `#EFE7D8` is too close to separate sections. Separate sections with a 1px `#DED4C2` rule or a full change to Sand, not with a tint.
- Accordion and language switch built with proper `aria-expanded` and `lang` attributes.

## 5. What we take from Daniela's references

| Reference | Take | Leave |
|---|---|---|
| [Essence MDsense](https://www.essencesmartcare.com/products/mdsense-fall-detector/) | The **two side-by-side tiles**, one per audience, each a real room with the device visible. The three-icon proof row. | Coral/grey palette, thin fonts, stock photos, chat bubble, coloured "solution kits" cards. |
| [Agent Reports](https://www.landingfolio.com/inspiration/post/agent-reports) | Structure: plain headline, one idea per band, two-column text + proof, FAQ, closing CTA that repeats the hero. | Dark canvas (brand forbids it), yellow CTA, 3×3 grid. |
| [BirdTab](https://www.landingfolio.com/inspiration/post/birdtab) | The feeling: warm off-white, air, small line illustrations in margins, one big media block, numbered 01/02/03 steps. | Serif headline, bird photos. |
| [MagicPattern](https://www.landingfolio.com/inspiration/post/magicpattern-1) | Alternating image/text rows. Two-column comparison (home vs care home) done as simply as the pricing toggle. | Purple, tiled background, dark testimonial cards. |
| [Fellow](https://www.landingfolio.com/inspiration/post/fellow-1) | Floating UI chips around a friendly face in the hero; the notification card idea. | Lavender/peach, pastel dots. |

Daniela's summary stands: **less loaded, simple, modern.** Nine blocks, one column, one primary button per screen.

## 6. Page skeleton (9 blocks)

1. **Header.** Wordmark, four links (For home, For care homes, How it works, Who we are), a visible RO/EN switch, one Teal button "Talk to us". Sticky, Alabaster, 1px sand rule, ≤64px on mobile.

2. **Hero.** One plain sentence that names the category. EN: **"Senses a fall. Sees nothing."** RO: **"Simte o cădere. Nu vede nimic."** Subline: "Radar in the room for one or two parents, no camera, nothing to wear. You get the alert on your phone." / RO: "Radar în cameră pentru unul sau doi părinți, fără cameră video, nimic de purtat. Alerta ajunge pe telefonul tău." Status line in mono: "PILOT · 5 HOMES WITH DAS SIBIU · 2026". Two buttons: "For parents at home" / "Pentru părinți acasă" (primary), "For a care home" / "Pentru un cămin" (secondary). Media: live 10 s editorial SvelteKit composition showing a sunlit living room, grandmother reading in Ochre, grandfather stepping calmly with tea in Teal, an awake Yorkie wagging its tail (no radar ring/badge on the dog), a discreet high-wall Sensor Node emitting a soft downward Teal sweep, color-matched floor rings, solid Alabaster pills (`0 IMAGES`, `DAD · ACTIVE`, `MUM · RESTING` / RO equivalents), and a rising `09:40` phone card (`Mum & Dad are fine` / `Mama și Tata sunt în regulă`). Below `640 px`, the readable `16 px` notification card docks cleanly under the 16:10 frame beside the Pause button; under `prefers-reduced-motion: reduce`, the complete calm story is shown at rest.

3. **Two audience tiles** (from Essence). Full-bleed pair: "At home" / "In a care home". Each is a real room, the device visible, one sentence, one link. These route: each jumps to its own short block below (see block 7). On mobile they stack, home first.

4. **What happens on a fall.** Four steps in a row with numbers: 01 A fall is detected in the room. 02 The hub checks it in under a second, in the home. 03 The family phone gets the alert. 04 You call; if nobody answers, a named neighbour or the care staff is next. Label the alert time honestly: "Target under 10 seconds in the home. Being measured now in the pilot." One line: "It does not call 112. It tells you."

5. **Why without a camera.** **Four cards, 2×2**, brand card anatomy. Radar, not a lens. Tells two people apart. Everything stays in the home. Nothing to wear or charge. Each with a mono proof line ("60 GHz mmWave", "A/B separation", "On-device processing", "Zero devices on the body").

6. **Far from Romania?** One band, Sand background. For children abroad: alerts reach your phone wherever you are, in your time zone. Setup done with your parent's consent, on site. A Romanian phone line for the parent, English for you. Say plainly that it needs internet in the home for the alert to leave.

7. **Two short routes.** "For a parent at home": what you get, how it is installed, what it costs in the pilot, who to call. "For a care home": night shifts, double rooms, one dashboard, price on request. Each ends with the same contact action.

8. **Who we are.** Two founder cards with real photos and names. "BLZ LABS SRL · Made in Sibiu". DAS Sibiu pilot named, logo only with their permission. Contact: a four-field form (name, email or phone, for home or care home, message), inline labels, visible error text, a phone number and email beside it, and a promise: "We answer within one working day."

9. **FAQ and footer.** Five questions: privacy, internet down, pets, installation, what "non-medical" means. Footer: wordmark, company line, contact, legal pages, language switch, and the disclaimer: "Lareon Sense is not a medical device and does not replace medical alert services or emergency calls."

Cut from v0.1: logo/proof strip (nothing true to fill it with), separate product-spec block (the cards carry it), the numbers band with F1 and accuracy (lab figures, moved to a linked "How we tested" page), the standalone Teal CTA band (the routes in block 7 already ask), scroll fades, 3×3 grid.

## 7. Copy rules

- Name the thing in the first line. No "quiet safety for the people who taught us everything"; warmth belongs in the subline, the category in the headline.
- Numbers on the page: people told apart (2), images sent anywhere (0), alert target (under 10 s, labelled as target), pilot homes (5). No F1, no accuracy percentages. Those live on a "How we tested" page with the method.
- Words to avoid: emergency, protect, alarm, monitor, surveillance, track, watch. Words to use: notice, alert, quiet, at home, stays here, nothing to wear.
- "Non-medical" appears twice: next to the fall-detection claim and in the footer.
- Every claim carries its state: "in the lab", "in the pilot", "planned".

## 8. Hero motion and future pilot video

Currently the hero runs as a live SvelteKit composition over `hero-room-base.webp` + layered wagging `hero-tail.png`, with native localized SVG/CSS radar sweeps, Alabaster pills, and a docked `< 640 px` mobile card; `prefers-reduced-motion` shows the complete calm story at rest and the Pause button freezes all animations cleanly. After the pilot has real footage: a 5–10 s silent loop (two seniors at home, high-wall sensor, alert on a phone), autoplay muted, `playsinline`, ≤4 MB, poster in brand colours showing the complete scene, `prefers-reduced-motion` static fallback, and a visible pause button loading after the headline paints.

## 9. For the agent that builds it

Hand over: this file, the brand book HTML, deck v38 HTML, the five reference URLs, the screenshots in `ref/`. Say: "Structure from Agent Reports, calm from BirdTab, audience tiles from Essence, colours and type from the brand book, light only, four cards not nine, no scroll animation, no dark sections." Do not let the agent pick fonts, write the headline, or add sections.

## 10. Still open

- Hero v2 editorial artwork, animation, and RO/EN copy: settled (2026-12-10).
- Photos: one home room tile photo, one care-home room photo, two founder portraits, sensor and hub renders.
- Care-home pricing: settled, price on request.
- DAS Sibiu: settled for the draft (name and logo); ask them before publishing.
- Domain name.
- Repository and framework: settled, `lareon-sense-website`, SvelteKit with static output.

On the repository: the monorepo is a uv workspace with Python checks (`uv run check`, ruff, ty) in its CI. A TypeScript site would bring in Node, pnpm, a second linter and a second CI job for no gain. A static brochure site shares nothing with the Python code except words. So it gets its own repository, moved into the org `blz-labs` with the others. Copy the brand files it needs (logo, colours, fonts) into it rather than linking across repos.

On the framework: for a static presentation site in two languages, Astro keeps the bundle small and has built-in i18n routing. Next.js is the choice if the same tooling should later serve an app (a dashboard, a pilot portal). Either is fine; decide on that basis.
