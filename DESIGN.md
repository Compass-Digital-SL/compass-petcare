---
brand: SUDSWORTH
colors:
  ground: "#A9E4E0"      # bath aqua, page ground and 3D room
  raised: "#CFF2EF"      # cards, shelf section, form
  deep: "#7ACFC9"        # booking section ground
  line: "rgba(43,24,16,0.18)"
  ink: "#2B1810"         # cocoa, primary text
  ink-2: "#4B3125"       # secondary text
  muted: "#5C4033"       # notes
  cocoa: "#4A2718"       # the accent: buttons, nav, the care label
  cocoa-2: "#6B4430"
  on-cocoa: "#EAFBF9"
  thread: "#F2E6D8"      # woven label thread
  iridescence: "lilac / sky / cream, only inside soap bubbles (3D thin film, bubble frames)"
typography:
  display: { family: "Baloo 2", weights: [600, 800], h1: "clamp(2.5rem,5.6vw,5.2rem)/1.02", h2: "clamp(2rem,4.4vw,3.4rem)/1.02", h3: "1.3rem/1.15 600" }
  body: { family: "Readex Pro", weights: [400, 500], body: "1.0625rem/1.6", lead: "clamp(1.06rem,1.4vw,1.25rem)", caption: "0.875rem" }
spacing: 4px grid
radius: { control: 10px, card: 16px, panel: 20px, pill: 999px }
motion: { ease: "cubic-bezier(0.16,1,0.3,1)", short: 200ms, medium: 350ms }
breakpoints: { phone: 760px, tablet: 899px }
---

# SUDSWORTH design

**Product.** A Colombo grooming studio and pet shop for dogs and cats (fictional, Compass Digital concept).
**Character.** Splashy, patient, tidy.
**World.** The grooming room's wash program: a raised steel tub against an aqua-tiled wall, soap bubbles, towels, the dryer, scissors.
**Moment.** The 3D wash program: each cycle's photo rises out of the tub in a soap bubble; the camera pushes into it, it pops, you are inside the photo.
**Signature.** Laundry care symbols used for grooming jobs (tub = bath, square with circle = dry, comb, scissors, claw, ear), ending on a woven care label.

## Story
One groom told as a machine wash program, cycle by cycle, read on the tub's program panel:
check-in, brush-out, bath (lather and rinse), dry, trim, ready. Then the shop shelf by the door,
the bubble wall of fresh coats, and the care-label request.

## Choices
- Hero: object-led, one large soap bubble holding a photo, copy beside it.
- 3D: three.js r187 bundle. Steel tub, rippling water, foam that heaps in the bath cycle, iridescent
  instanced bubbles you can tap to pop, a transmissive iridescent program bubble with the photo inside,
  droplet bursts, shower spray, dryer air and falling clippings per cycle.
- Scroll: sticky stage; each cycle = rise, push in, pop, hold inside the photo, sink back.
- Nav: paw-print trail (left edge, a row at the bottom on phones). Prints darken as you pass.
- Form: care-label builder (size slider silhouette, coat chips that change its outline, care symbols,
  day and time chips, shop picks) that writes a WhatsApp or email message.
- Shop: CSS 3D wall shelf that turns square to you as you scroll.
- Gallery: bubble wall, round photos at different depths, tap to open.

## Do
- Keep chrome cocoa on aqua. Iridescent colour only where a bubble is.
- Label every sample (products, before/after, gallery).

## Don't
- No prices, reviews, ratings or claims about real customers.
- No new accent colours; no gradients on surfaces outside bubble rims.
