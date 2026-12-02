# Phase 07 · The Nandanam Journey

## Reference review

I sampled the supplied 26.5-second recording in Chrome in chronological order. The opening moved from an ivory typographic field into a lateral sequence with a terrace photograph and flowering branches at different depths. The middle returned to vertical flow through an illustrated coastline and a full-width landscape. The last segment moved through a pale-blue interior chapter into a full-width exterior at dusk. I reviewed the public ERA page’s structure and the Lenis and Framer indexes as secondary references. [ERA Residence](https://www.era-residence.com/) · [Lenis Showcase](https://lenis.dev/showcase) · [Framer Components](https://www.framer.com/marketplace/components/) · [Framer Templates](https://www.framer.com/marketplace/templates/)

The Journey uses Nandanam’s architectural details, palette and type. Its sequence is an interpretation of the recording’s move from open space to immersive photography and back into vertical reading.

## Scenes

| Scene | Composition and motion |
| --- | --- |
| Opening | The shared Curtain Up plays alongside a rising gable mask over the supplied exterior photograph. A small outward camera move settles on the façade. |
| Arrival | A perspective mask widens over the approach photograph as its scale and crop shift. The heading, photograph and foreground branch travel independently. |
| Horizontal passage | Vertical scroll moves through the verandah, timber detail and hall. The track travel is calculated from its measured overflow. The middle composition reverses the image and copy placement. Images move within their crops while the text drifts and the progress line advances. The end of the passage releases back into vertical scroll. |
| Bougainvillea composition | Two transparent photographic cutouts frame the ivory interlude from opposing corners. Larger branches and hanging tips sway independently. The approach and passage reuse the smaller botanical cutout on separate scroll tracks. |
| Interior | A stepped, doorway-like mask opens over an illustrative bedroom as the image moves within its frame. Curtain Up reveals the heading. |
| Invitation | Hibiscus photography leads into a forest-green invitation with links to the home page, Residence and the existing booking preview. A skip link reaches the invitation directly. |

## Review changes

The first Chrome pass showed that the large opening title covered part of the façade and that the crop lost the roofline. I separated the type and photo, emphasized “Journey” on its own line, and recut the gable around more of the real roof. The arrival’s first overlay flattened the timber and stone. I kept the strongest shading behind the text and restored more light on the right. I also added more clearance below the arrival heading during the masked reveal. The second horizontal chapter needed a more stable left margin, and the last panel included scrollbar width in its measurement. Both were corrected.

## Implementation

- `src/app/(website)/journey/page.tsx` contains the standalone route, chapter content, and independent photographic bougainvillea layers.
- `src/components/website/journey-motion.tsx` contains scoped GSAP and ScrollTrigger work. Each context reverts on unmount or when its media query stops matching. The horizontal track uses native scrolling, without scroll snapping.
- `src/components/website/journey.module.css` contains the layouts, masks, and vertical fallback for narrow viewports and reduced motion.
- `src/components/website/stay-footer.tsx` adds the public entry point. Link prefetch is disabled so the Journey does not add its assets to the main site’s initial loading queue.

The route reuses Next.js Image and Link, GSAP, ScrollTrigger, Curtain Up, Lucide icons, the shared wordmark, and the existing type and color tokens. The project uses native scrolling and has no Lenis integration. This phase adds no dependency.

## Asset and verification limits

The exterior, verandah and entrance hall are supplied property photographs. The close-up of the turned column, bedroom and hibiscus are labeled illustrative. Higher-resolution exterior and verandah photographs, an authentic timber close-up and bedroom photographs, and transparent photographs of botanicals verified at the property would improve the larger crops. Mobile was checked in Chrome emulation. Physical-device performance and cross-browser rendering remain unverified.

## Verification

- Chrome 158 exercised the production build at 1440 × 900, 1280 × 720, 1024 × 768, 768 × 1024, 390 × 844 and 360 × 780. No horizontal document overflow, console errors or HTTP failures were recorded in the Journey and navigation smoke tests.
- At 1440 px, the horizontal passage traveled 2,722 px. Forward and reverse scrolling both reached −1,361 px at the same midpoint, with the same photograph mask and botanical position. Chrome also confirmed the end of pinning and the return to vertical flow.
- Verified the vertical fallback at tablet and mobile sizes, with reduced motion, and with page scripts disabled. Verified keyboard activation and focus for Skip experience, plus Begin the journey, the footer entry, and all three invitation routes. Smoke-checked existing Home, Experiences, Residence, Contact, Gallery, Rooms and Booking navigation.
- TypeScript, ESLint and the Next.js production build passed. The production build prerenders `/journey`.

### Local performance sample

Cache-disabled headless Chrome using software graphics. The frame interval is the 95th percentile during a sampled scroll through the passage. This measurement is sensitive to the local rendering environment.

| Viewport | LCP | CLS | Initial image transfer | Frame interval | Long tasks |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1440 × 900 | 272 ms | 0 | 113 KiB | 34.8 ms | 0 |
| 390 × 844, emulated | 244 ms | 0 | 86 KiB | 20.8 ms | 0 |

The desktop sample was below a sustained 60 fps under software rendering. Testing scroll smoothness on a physical laptop and phone remains open.

### Browser evidence

- Opening: [First review](../review-screenshots/phase-07/review/01-opening-desktop.jpg) · [Final](../review-screenshots/phase-07/final/01-opening-desktop.jpg)
- Arrival: [First review](../review-screenshots/phase-07/review/02-arrival-desktop.jpg) · [Final](../review-screenshots/phase-07/final/02-arrival-desktop.jpg)
- [Horizontal passage](../review-screenshots/phase-07/final/04-timber-desktop.jpg) · [Mobile passage](../review-screenshots/phase-07/final/09-passage-mobile.jpg)
- [Initial Phase 07 scroll recording](../review-screenshots/phase-07/journey-scroll.webm) predates the photographic bougainvillea refinement.
- [Browser checks](../review-screenshots/phase-07/final/browser-checks.json) · [Performance data](../review-screenshots/phase-07/performance.json)

## Bougainvillea refinement

Chrome network and DOM inspection identified the top-left asset as `bougainvillea-flowers_01.webm` and the opposing corner as `bougainvillea-flowers_02.webm`. The scene also loads matching AVIF files. At a 1,680 px viewport the decoded video elements occupied 840 × 840 px CSS boxes, with the empty space inside the assets contributing to their apparent shape and cropping. I sampled eight forward and reverse scroll positions. The canopy wrapper moved by about 77 px per 1,000 px of scroll at the sampled points, relative to the section. The second wrapper had a fixed quarter turn in this scene and moved with the document. Later assets appeared in the recording’s lateral and landscape sequences. [ERA Residence](https://www.era-residence.com/) · [Top-left source video](https://assets.era-residence.com/flowers/bougainvillea-flowers_01.webm) · [Opposing corner source video](https://assets.era-residence.com/flowers/bougainvillea-flowers_02.webm)

Reuse permission was unverified. The locally served replacement assets are original imagegen cutouts, with true alpha transparency and illustrative provenance. The fixed pose uses a dense magenta upper-left canopy, a smaller branch rising into the lower-right corner, and Nandanam’s own typography and editorial copy. ScrollTrigger animates each outer shell while separate masked inner layers keep the stems mostly anchored and give the tips slightly more travel. Breath-like timing comes from two low-amplitude wave speeds and different phases. The breeze is suspended while the flowers are offscreen or the page is hidden. Reduced motion keeps both flowers visible in a fixed pose.

The first browser composition had too much visual weight in the lower-right corner and the hanging canopy stopped early. I tightened the lower-right crop, extended the canopy downward by changing its size and offset while preserving its aspect ratio, and lowered the central type to open space between it and the canopy. The passage preview also exposed a CSS class collision that put the foreground sprig outside the visible frame. The corrected sprig crosses the photograph while the text and track continue independently.

### Generation and saved assets

- Upper-left cutout. Built-in ImageGen prompt called for a photorealistic 4:3 magenta bougainvillea canopy clipped at the top and left, with a dense bract mass, separated hanging sprays, fine charcoal-brown twigs, dark olive leaves, natural burgundy shadows and a clear lower-right quadrant. All clear areas were specified as alpha. [Canopy WebP](../public/images/illustrative/journey/bougainvillea-canopy.webp)
- Lower-right cutout. Built-in ImageGen prompt called for a square photorealistic branch clipped at the bottom and right, with a dense leafy base, sparse sprays reaching up and left, saturated fuchsia-magenta bracts, purple shadows, fine twigs and a clear upper-left quadrant. All clear areas were specified as alpha. [Sprig WebP](../public/images/illustrative/journey/bougainvillea-sprig.webp)

### Final Chrome checks

Chrome 158 tested the composition at 1895 × 915, 1440 × 900, 1280 × 720, 768 × 1024, 390 × 844, and 360 × 780. The two branch and tip layers moved while the scroll pose stayed parked. Forward and reverse scroll landed on the same positions in both the floral panel and the horizontal passage. Offscreen sway stopped and the reduced-motion view kept both cutouts still. The keyboard skip retained focus behavior, the homepage loaded no floral assets, and the Journey, Home and Contact smoke checks recorded zero console errors and zero HTTP failures. Tablet and mobile were emulated.

- [Desktop composition](../review-screenshots/phase-07/bougainvillea/final/desktop.jpg) · [Mobile composition](../review-screenshots/phase-07/bougainvillea/final/mobile.jpg)
- [Passage transition](../review-screenshots/phase-07/bougainvillea/final/passage-transition.jpg) · [Browser results](../review-screenshots/phase-07/bougainvillea/final/browser-checks.json)
- [Floral motion recording](../review-screenshots/phase-07/bougainvillea/floral-motion.webm)

TypeScript, ESLint and the production build passed after the refinement.

## Rearrangement refinement

The existing Journey retains its route, scene order, copy, typography and architectural photographs. The four reference frames informed the dense lower-left floral entry and the upper-right hanging canopy during the existing horizontal passage. The two ivory-scene cutouts retain their earlier corner placement.

Live Chrome inspection found native video elements in the ERA botanical scene, with matching AVIF posters and no canvas on the inspected page. The flower WebMs loaded while the scene was in view. The upper-left wrapper’s vertical offset changed with scroll, while the opposing wrapper held its quarter turn. The upper-left WebM decodes at 1080 × 1080 and plays for 10 seconds at normal speed. The page’s inline videos stayed paused during the inspection, so the asset was also played directly in Chrome. The footage establishes a visual and timing reference. Playback conditions on the live host and exact wind parity remain unverified. [ERA Residence](https://www.era-residence.com/) · [Upper-left footage](https://assets.era-residence.com/flowers/bougainvillea-flowers_01.webm)

The existing photographic WebPs now render on connected, weighted WebGL meshes. Attachment vertices stay fixed, thicker growth bends slightly, and spatial waves give distal stems, flowers and leaves more flexibility. Wind advances independently of scroll and stops when the floral layer is offscreen or the tab is hidden. Reduced motion and unavailable WebGL keep the original static photographs. The project has no Lenis dependency. The passage keeps native scroll and uses the existing GSAP and ScrollTrigger with a 0.32-second scrub.

Browser review showed too much movement near the attachment and a sprig that crossed a line of passage copy. The anchor range and smaller local flutter were refined, and the copy and image provenance labels now remain above the foreground flowers.

### Changed files

- `src/app/(website)/journey/page.tsx` connects each existing photographic cutout to its canvas and adds the mirrored canopy within the same passage.
- `src/components/website/bougainvillea-wind.ts` renders the weighted mesh and manages visibility, device sizes and resource lifetime.
- `src/components/website/journey-motion.tsx` and `src/components/website/journey.module.css` refine the existing scroll choreography and foreground layering.

### Rearrangement verification

Chrome checked the updated composition at 1895, 1440, 1280, 768, 390 and 360 px. At the fixed 1895 px composition, the tested attachment crop had no visible pixel changes over roughly one second while both hanging regions changed. Forward and reverse scrolling settled to the same passage position. Draw counts stayed unchanged for both offscreen corner meshes. Reduced motion disabled the mesh and pinning, and simulated unavailable WebGL kept the still photographs visible. The focused checks recorded zero console errors, failed requests, or horizontal document overflow.

On the production preview in headless Chrome with default graphics settings, a short 1440 px sample measured a 7.2 ms 95th-percentile browser frame interval and zero long tasks both while stationary and during the passage. This measures browser frame callbacks. The mesh itself updates at roughly 30 Hz. A separate forced-software development run was substantially slower. Ordinary laptop and phone performance remain unverified on physical hardware.

TypeScript, ESLint and the production build passed.

- [Stationary and scroll recording](../review-screenshots/phase-07/rearrangement/rearrangement-motion.webm)
- [Desktop](../review-screenshots/phase-07/rearrangement/final/desktop.jpg) · [Mobile](../review-screenshots/phase-07/rearrangement/final/mobile.jpg) · [Lower-left passage](../review-screenshots/phase-07/rearrangement/final/passage-lower-left.jpg) · [Upper-right passage](../review-screenshots/phase-07/rearrangement/final/passage-upper-right.jpg)
- [Browser checks](../review-screenshots/phase-07/rearrangement/final/browser-checks.json) · [Production frame timing](../review-screenshots/phase-07/rearrangement/performance.json)

## Journey-only redesign

The existing route now opens on a full-bleed verified façade photograph. One unbroken ivory stage carries the floral introduction, the tall verandah photograph with oversized editorial type and a separate captioned detail, and the residence facts. After the stage unpins, the verified entrance-hall photograph and booking invitation return to vertical flow. Narrow screens, short viewports, and reduced-motion settings read the same content vertically.

The desktop stage derives its scroll distance from the actual track width. ScrollTrigger moves the track while the verandah portrait, image crop, threshold type, copy, and travelling sprig move independently. The scroll pass is reversible and uses native wheel and touch scrolling. Desktop keyboard focus can bring the travelling Residence link into view. The existing site routes supply the closing actions.

The two eight-second VP9 WebMs were authored from Nandanam’s existing illustrative cutouts. The botanical deformation was rendered offline and encoded with transparency. The botanical footage is illustrative and locally hosted. Playback pauses offscreen and in a hidden tab, and the original WebP posters are available with reduced motion. [Canopy clip](../public/images/illustrative/journey/bougainvillea-canopy.webm) · [Sprig clip](../public/images/illustrative/journey/bougainvillea-sprig.webm)

The first Chrome review showed that the canopy reduced contrast on the passage label and that the incoming sprig cut into the opening floral composition. I moved the label to the clear centre rail and delayed the sprig’s entrance until the portrait approached. The opening header also gained local shading for legibility over the façade.

The redesign is contained in `src/app/(website)/journey/page.tsx`, `src/components/website/journey-motion.tsx`, and `src/components/website/journey.module.css`. It replaces the old route-only live mesh implementation with native video. The global animation helpers, navigation, footer, and other routes require no changes. [Measured ERA reference](../review-screenshots/journey-era-reference/wheel-trace.json)

### Journey-only verification

Chrome 158 checked seven widths from 360 to 1920 px. At 1440 px the stage travelled 3,149 px, reversed to the same sampled location on physical-style wheel events, then unpinned into the hall. Measurements confirmed separate transforms for the photograph and heading. Both videos advanced with scroll parked and paused after leaving the floral scene. A canvas readback confirmed transparent and opaque pixels in the delivered canopy video. Reduced motion showed posters and the linear layout. Keyboard skip and focus on the travelling Residence link worked. The Home, Contact and Residence smoke checks made no botanical video requests. The run recorded zero console errors, failed HTTP requests or horizontal document overflow.

TypeScript, ESLint, and the production build passed. The two clips total about 2.36 MB and load as they enter view. The videos use illustrative source art. Alpha playback in Safari and Firefox and performance on physical mobile devices remain unverified.

- [Live browser recording](../review-screenshots/journey-redesign/journey-motion.webm)
- [Opening](../review-screenshots/journey-redesign/final/01-opening-desktop.jpg) · [Botanical stage](../review-screenshots/journey-redesign/final/02-floral-desktop.jpg) · [Verandah passage](../review-screenshots/journey-redesign/final/03-portrait-desktop.jpg) · [Mobile](../review-screenshots/journey-redesign/final/09-floral-mobile.jpg)
- [Measured browser checks](../review-screenshots/journey-redesign/final/browser-checks.json)

## Placeholder-only reconstruction

The existing Journey now follows the full path from the opening and approach through the horizontal concept, verandah and location passage. It continues through the landscape, accommodation selector, lifestyle, amenities, architecture and the closing invitation. The Journey has its own fixed home seal, accommodation and skip links, and a numerical progress rail. On narrow or reduced-motion layouts, the scenes read vertically.

The central `journeyFrames` inventory lists 24 distinct slots. Each records its capture ratio, subject, section, motion and editable source. The brief referenced a green icon without an attached icon file, so the slots use the green Lucide image glyph already available in the project. All source fields are empty in this version. The botanical locations are reserved without footage. A future authorised WebM can use the existing viewport-managed video layer, independent of scroll. The first two horizontal scenes share one sprig frame on their common track. [Image and botanical inventory](../src/components/website/journey-frames.ts)

| Sequence | Motion and controls |
| --- | --- |
| Opening and approach | Immediate aperture, shared Curtain Up, expanding wide reveal, and separately rotated timber-detail slot |
| Concept to Palakkad | Pinned, measured horizontal track with reversible scrub, independent portrait scale and movement, heading movement, and a shared botanical slot |
| Landscape | Wide reveal and three independent atmospheric parallax layers |
| Accommodation | Portrait mask and native keyboard-operable selection for each floor and the entire residence |
| Lifestyle and amenities | Wide reveal, offset portrait and landscape frames, independent crop and rotations |
| Architecture and closing | Oversized Curtain Up title, independent botanical offsets, tall closing frame and destination links |

The first Chrome pass revealed that pale placeholder surfaces blended together and the landscape link crossed a placeholder icon. I added a fine frame edge and moved the link clear of the image glyph. The Palakkad route line identifies two landmarks and links directly to the existing atlas. The photographs, titles and motions remain separate so replacing a source does not change where its frame sits.

The named frame ratios come from the captured reference. Nandanam’s overall scroll distance, local typeface, content, spacing and peripheral controls are its own. The aperture plays without a blocking loader. The later timeline compresses the original real-estate content into Nandanam’s accommodation, amenities and architecture. The reference’s proprietary photos, actual botanical footage, logos and fonts are absent. [ERA Residence](https://www.era-residence.com/) · [Original measured trace](../review-screenshots/journey-era-reference/wheel-trace.json)

### Measured comparison and verification

At 1440 × 900 in Chrome, the viewport content width was 1425 px. The frame measurements below compare named samples. The reference frames themselves change size across the sequence.

| Slot | Reference capture | Nandanam |
| --- | ---: | ---: |
| Approach wide | 1425 × 1069 | 1425 × 1069 |
| Verandah | 799 × 1220 | 799 × 1220 |
| Local landscape | 1425 × 1247 | 1425 × 1247 |
| Lifestyle | 1425 × 1260 | 1425 × 1260 |
| Architecture | 1069 × 1171 | 1068 × 1170 |
| Closing source frame | 1425 × 2186 | 1425 × 2186 |

Nandanam’s horizontal stage travels 2,993 px. The desktop wheel pass reached the same midpoint in both directions before releasing into the next vertical scene. The whole reference traversed 23,630 px in the earlier recorded sweep. Nandanam traverses a shorter route, about 13,000 vertical scroll pixels with the pinned track included. Equal media dimensions in selected frames do not establish identical positions or a scene-by-scene timing match.

Seven Chrome viewports from 360 to 1920 px passed. The ground-floor, first-floor and entire-residence selectors responded to pointer or keyboard input. The skip link transferred focus to the footer and the progress rail reached 100. The reduced-motion view had no pinning or inline image clip animations. Chrome recorded zero photographs or videos requested, zero failed requests, zero console errors and zero horizontal document overflow. TypeScript, ESLint, and the production build passed.

- [Full scrolling recording](../review-screenshots/journey-placeholder-rebuild/full-journey.webm)
- [Side-by-side reference comparison](../review-screenshots/journey-placeholder-rebuild/comparison.jpg)
- [Desktop threshold](../review-screenshots/journey-placeholder-rebuild/final/05-verandah.jpg) · [Mobile accommodation](../review-screenshots/journey-placeholder-rebuild/final/15-mobile-accommodation.jpg)
- [Browser measurements](../review-screenshots/journey-placeholder-rebuild/final/measurements.json)

## Floral integration

The seven botanical slots now use locally hosted transparent VP9 WebMs. The approved photographic placeholders remain in place. The concept and location canopies are anchored high in their corners. The smaller sprig is cropped into the accommodation and amenities edges, and the architecture sequence uses one low cluster and one hanging canopy.

The horizontal passage contains one shared video for the lower-right to lower-left handoff. It stays anchored to the common track at one scale, and the stage clips the artwork at the visible edges. The authoring matte leaves both sides of the new cluster transparent. No scene-cut mask or second video is used in the handoff. Native video playback provides stationary wind independently of the GSAP track, pauses offscreen or in a hidden tab, and has WebP posters for reduced motion.

ERA uses its own ten-second transparent flower layers. The Journey reuses its earlier illustrative canopy and sprig loops and uses a new full-silhouette cluster for the shared handoff. The new cluster was generated with built-in ImageGen and distorted offline with spatially weighted branch, twig and leaf motion. The render was encoded as an eight-second alpha WebM, keeping the lower attachment stationary. This is illustrative art and the flower shapes and wind paths differ from the reference footage. [ERA Residence](https://www.era-residence.com/) · [Shared WebM](../public/images/illustrative/journey/bougainvillea-crossing.webm) · [Shared poster](../public/images/illustrative/journey/bougainvillea-crossing.webp)

The first visual review showed the upper stem intersecting the threshold headline. I lowered the entire shared floral layer and kept its geometry consistent from entry through exit. I also turned the cropped amenities sprig into the upper-right edge, let the low architecture cluster carry into the closing frame beside the copy, and anchored the vertical-layout cluster past the right edge so its stem connects to the corner.

**ImageGen prompt**

> Create a photorealistic alpha-transparent botanical cutout of one full dense deep-magenta and vivid fuchsia bougainvillea cluster rising from the BOTTOM CENTRE. The actual architecture of the plant must be visible: one to three connected thin woody stems reach the bottom edge only, climbing into a dense canopy of brilliantly magenta papery bracts and realistic dark glossy olive green leaves, with a few small hanging side clusters on thin winding branches. The composition is broad, fan-shaped and asymmetrical, it reaches higher on the right and spreads generously up and left. This asset will be completely visible in the middle of a horizontal cinematic sequence, so both SIDE EDGES and the TOP must be genuinely empty alpha with 8–10 percent clearance and irregular complete ends of stems and petals. Dense lower central mass, open pockets between outer groups, fuchsia bracts dominant over foliage, natural daylight and photographic texture. Both side edges must have zero opaque pixels. Square canvas. No pot, soil, wall, background, white matte, checkerboard, text, logo or illustration. Show the floral mass from a natural side view.

[Chrome handoff recording](../review-screenshots/journey-floral-final/bougainvillea-motion.webm) · [Midpoint screenshot](../review-screenshots/journey-floral-final/final/04-forward.jpg) · [Mobile screenshot](../review-screenshots/journey-floral-final/final/12-mobile.jpg)

## Kanikonna replacement

The Journey now uses four original ImageGen cutouts across its seven botanical placements. Each has a transparent WebP poster and an eight-second transparent VP9 WebM loop. The wind is authored into the video with restrained branch sway and lighter motion toward the hanging strands and tips. The existing playback and reduced-motion behavior is reused.

The shared Golden Shower branch is one video on the common track. Its sides were padded with transparent pixels during asset preparation so its edges can pass through the middle of the stage without a cut. The garden cutout is encoded with an orientation that fits the existing transform. The 2,993-pixel desktop scroll travel, layout, placeholders, and typography were preserved.

Chrome verified the crossing at six forward and five reverse positions. The same element kept playing throughout the handoff, stationary frames showed motion, and the decoded shared video had clear side edges. Seven viewport sizes from 360 to 1,920 pixels had no horizontal overflow. The reduced-motion view used posters without video requests. No console errors, failed HTTP requests, or requests for bougainvillea media were recorded. Verification used desktop Chrome with mobile viewport emulation.

[Opening floral scene](../review-screenshots/journey-kanikonna/final/01-bottom-right.jpg) · [Shared crossing](../review-screenshots/journey-kanikonna/final/04-forward.jpg) · [Mobile](../review-screenshots/journey-kanikonna/final/12-mobile.jpg) · [Browser measurements](../review-screenshots/journey-kanikonna/final/browser-checks.json)

### Generated artwork

ImageGen mode used new raster generation with transparent backgrounds. Asset pairs are located in `public/images/illustrative/journey/`.

**canopy** · [WebP](../public/images/illustrative/journey/kanikonna-canopy.webp) · [WebM](../public/images/illustrative/journey/kanikonna-canopy.webm)

> Photorealistic fine-grained editorial botanical photograph, genuinely alpha-transparent isolated cutout of Golden Shower tree (Cassia fistula, Kanikonna). Species morphology as documented by Kew: long LOOSE drooping racemes composed of individually visible golden-yellow flowers with five rounded slightly asymmetrical petals on branching fine green stalks, a few paired oval leaflets on pinnate green fronds. Delicate long strands with open air between blossoms, natural yellow, highlights and olive shadows, no solid background, no glow, no magenta, no other flower species, no container, no text, no illustration. Landscape 4:3. A wide flowering branch attached off the upper left of the frame, naturally cropped only at top and left. Rich, layered cascade along the entire upper edge, longer racemes clearly hanging toward lower left and toward the open center, varied lengths. Dense near top and left with lace-like irregular clear lower and right edges. Direct front view in bright natural diffused Kerala daylight, close enough to see flower stalks. The lower-right quadrant is mostly clear.

**sprig** · [WebP](../public/images/illustrative/journey/kanikonna-sprig.webp) · [WebM](../public/images/illustrative/journey/kanikonna-sprig.webm)

> Photorealistic fine-grained editorial botanical photograph, genuinely alpha-transparent isolated cutout of Golden Shower tree (Cassia fistula, Kanikonna). Species morphology as documented by Kew: long LOOSE drooping racemes composed of individually visible golden-yellow flowers with five rounded slightly asymmetrical petals on branching fine green stalks, a few paired oval leaflets on pinnate green fronds. Delicate long strands with open air between blossoms, natural yellow, highlights and olive shadows, no solid background, no glow, no magenta, no other flower species, no container, no text, no illustration. Square. A moderately full natural branch at the BOTTOM RIGHT corner, coming from off-image at right and bottom and extending diagonally up and left, with several normally oriented loose racemes hanging straight down from its lifted side branches. Clear upper left. Low right rim crop only. Completely transparent between strands. More open and delicate than a canopy, with clusters of flowers and paired leaflets.

**crossing** · [WebP](../public/images/illustrative/journey/kanikonna-crossing.webp) · [WebM](../public/images/illustrative/journey/kanikonna-crossing.webm)

> Photorealistic fine-grained editorial botanical photograph, genuinely alpha-transparent isolated cutout of Golden Shower tree (Cassia fistula, Kanikonna). Species morphology as documented by Kew: long LOOSE drooping racemes composed of individually visible golden-yellow flowers with five rounded slightly asymmetrical petals on branching fine green stalks, a few paired oval leaflets on pinnate green fronds. Delicate long strands with open air between blossoms, natural yellow, highlights and olive shadows, no solid background, no glow, no magenta, no other flower species, no container, no text, no illustration. Square. Full broad branching flowering bough, supported by one or two connected woody stems entering from the BOTTOM CENTER ONLY and branching outward above a dense mid-to-lower form. At several levels above that base, long genuinely downward-hanging yellow racemes cascade from the smaller lifted branches, with rich uneven grouping at center and right and draping ribbons at left. Asymmetrical fan shape, rises higher on right, no detached flowers, approximate 7 percent alpha padding on BOTH side edges and top so the entire silhouette can appear across a horizontal scene. Plant only, no ground. Front-facing as a camera sees the full plant.

**garden** · [WebP](../public/images/illustrative/journey/kanikonna-garden.webp) · [WebM](../public/images/illustrative/journey/kanikonna-garden.webm)

> Photorealistic fine-grained editorial botanical photograph, genuinely alpha-transparent isolated cutout of Golden Shower tree (Cassia fistula, Kanikonna). Species morphology as documented by Kew: long LOOSE drooping racemes composed of individually visible golden-yellow flowers with five rounded slightly asymmetrical petals on branching fine green stalks, a few paired oval leaflets on pinnate green fronds. Delicate long strands with open air between blossoms, natural yellow, highlights and olive shadows, no solid background, no glow, no magenta, no other flower species, no container, no text, no illustration. Square. An airy-to-medium branch hanging from a naturally cropped TOP RIGHT corner. Offscreen anchor on the top and right. Strands gently descend primarily on the right half and outward toward the center and bottom; well spaced with a few fuller pockets around the woody attachment. Clear left and bottom edges. Show final naturally upright orientation.

## Sunlit Kanikonna refinement

The concept scene uses a wider, denser Golden Shower canopy, a single re-framed branch across the first two scenes, and a fine ivory plaster plate with dappled light. The blurred shadows on the moving branches follow their transparent silhouettes. The plaster fades back into the existing Journey surface as the track moves. The existing text and placement are retained, with the emphasis on “Kerala” and the italic description taken from the supplied reference.

In the initial Chrome review, too much of the lower branch was cropped and the plaster edge was visible during the handoff. The crop was adjusted, the background transition was feathered, and the canopy was scaled back in the stacked layout to give the heading and label more clearance.

The following original illustrative images were generated with the built-in ImageGen tool from the supplied image as a visual reference. The branch cutouts were encoded as eight-second transparent loops with still WebP fallbacks.

**Canopy** · [WebP](../public/images/illustrative/journey/kanikonna-sunlit-canopy.webp) · [WebM](../public/images/illustrative/journey/kanikonna-sunlit-canopy.webm)

> Use the supplied screenshot solely as the photographic botanical reference. Generate a new single photorealistic transparent-background landscape PNG, roughly 2:1, of ONLY the top-left Golden Shower tree branch (Cassia fistula) from the reference. Match the geometry closely: thick diagonal brown limb enters cropped at left at y=35%, bends upward and traverses along the top, broad deep glossy elliptical green leaflets with beautiful natural backlight, large and full golden racemes concentrated in the leftmost 45%, one smaller hanging yellow cluster around 60%, then mostly a leafy thin twig tapering naturally on the right. True loose pendant racemes with delicate rounded yellow petals and little green-yellow buds on slender stems. Longest left racemes descend to 95% of canvas height, middle racemes shorter, rightmost 30% is airy and only in the top 30% of frame. Foliage connects at the left and top; clear bottom and fully resolved tapered right edge. Rich golden directional daylight, real photographic texture. True alpha, no background, no cast shadows, no text, no website elements.

**Shared branch** · [WebP](../public/images/illustrative/journey/kanikonna-sunlit-crossing.webp) · [WebM](../public/images/illustrative/journey/kanikonna-sunlit-crossing.webm)

> Use the supplied screenshot solely as the botanical reference. Generate a new photorealistic transparent-background square PNG featuring ONLY a single continuous Golden Shower (Cassia fistula) branch inspired by the balancing bottom-right composition. Near the center-right is an oblique slim woody branch, rising to the right from lower center, broad glossy olive and sunlit green leaflets, golden-yellow floral racemes drooping gracefully from it with natural small terminal buds. Strong diagonal from low left to high right, no broad bush or upright fan. Put the densest pendant yellow flowers in the right half, use small leaf and flower accents on left; some broad backlit left-pointing leaves around its middle; top fifth and left outer sixth mainly negative space. Natural sunlight from the upper right. This is a full-silhouette asset for a continuous moving frame, so no clipping on either side or top, with at least 7% genuine alpha padding. Only the small woody base may connect to the bottom edge. Crisp realistic photographic surface, gold and green, no shadows or reflections, transparent alpha with no backdrop, text or UI.

**Sunlit wall** · [WebP](../public/images/illustrative/journey/kanikonna-sunlit-plaster.webp)

> Use the supplied screenshot solely as lighting and material reference. Generate a new edge-to-edge landscape 16:9 photographic material plate of the warm ivory fine lime-plaster wall from this reference, as viewed square-on. Preserving its light care: layered, subtly warm beige and butter-ivory mineral tone, restrained fine real surface grain, directional soft natural leafy branch shadows softly blurred. Place broader soft shadows at the outer sides, left shadows angling downward toward the left edge, right shadows angling downward across the right third, faint lower-right scattered leaf shadows. Keep central 52% from about 23% to 78% width softly illuminated and visually clean for headline readability. Romantic sunlit Kerala courtyard atmosphere, airy, fine, no heavy rough material, no gray wash. No visible branches or flowers, no scene objects, no lettering, no controls, no edges, no seams. Only the plaster and faint projected dappled shadows.

[Reference-sized Chrome screenshot](../review-screenshots/journey-sunlit/final/00-reference-viewport.jpg) · [Mid-scroll handoff](../review-screenshots/journey-sunlit/final/04-forward.jpg) · [Mobile](../review-screenshots/journey-sunlit/final/12-mobile.jpg) · [Browser measurements](../review-screenshots/journey-sunlit/final/browser-checks.json)

## Continuous plaster and connected Golden Shower canopies

A single non-repeating warm ivory plaster plate stays behind the Journey storytelling. It keeps the same daylight and grain across both mixed-scene positions and the stacked viewport layout. The three horizontal articles have transparent backgrounds. The existing imagery placeholders retain their dimensions, positions and colours.

The Approach–Threshold handoff uses one overhead Golden Shower canopy on the shared track. Its root extends above the stage, and the side-entry canopy used later reaches off the right edge. This keeps cut stems out of view and lets the racemes hang downward. Transparent eight-second WebM loops provide wind with still WebP artwork for reduced motion. The CSS shadow follows each changing alpha silhouette.

The first pass exposed a cropped edge in each initial asset and showed the suspended canopy crossing the Threshold label. I selected variants with a clear matte at the exposed edges and moved the overhead canopy away from the text while retaining its fixed track position and scale through the handoff.

### Chrome review

[Complete forward and reverse scroll](../review-screenshots/journey-continuous/final/horizontal-passage.webm) · [Browser measurements](../review-screenshots/journey-continuous/final/passage-checks.json)

- [01 The Approach](../review-screenshots/journey-continuous/final/01-approach.jpg) · [Approach–Threshold transition](../review-screenshots/journey-continuous/final/03-shared-canopy.jpg)
- [02 The Threshold](../review-screenshots/journey-continuous/final/04-threshold.jpg) · [Verandah](../review-screenshots/journey-continuous/final/05-verandah.jpg) · [Threshold–Palakkad transition](../review-screenshots/journey-continuous/final/06-threshold-to-palakkad.jpg)
- [03 Beyond Nandanam](../review-screenshots/journey-continuous/final/09-palakkad-end.jpg) · [Reverse handoff](../review-screenshots/journey-continuous/final/10-reverse-handoff.jpg)
- [Opening](../review-screenshots/journey-continuous/final/scene-opening.jpg) · [Arrival](../review-screenshots/journey-continuous/final/scene-approach.jpg) · [Local landscape](../review-screenshots/journey-continuous/final/scene-location-title.jpg) · [Accommodation](../review-screenshots/journey-continuous/final/scene-accommodation.jpg)
- [Living](../review-screenshots/journey-continuous/final/scene-life-title.jpg) · [Amenities](../review-screenshots/journey-continuous/final/scene-amenities-title.jpg) · [Architecture](../review-screenshots/journey-continuous/final/scene-architecture-title.jpg) · [Closing](../review-screenshots/journey-continuous/final/scene-closing-title.jpg) · [Invitation](../review-screenshots/journey-continuous/final/scene-invitation.jpg)
- [Mobile](../review-screenshots/journey-continuous/final/12-mobile.jpg)

### Artwork

Original illustrated photography generated with the built-in ImageGen tool, using the supplied screenshot as visual direction.

**Shared overhead canopy** · [WebP](../public/images/illustrative/journey/kanikonna-connected-canopy.webp) · [WebM](../public/images/illustrative/journey/kanikonna-connected-canopy.webm)

> Photorealistic isolated botanical asset with genuine transparent alpha, landscape 2:1. Create a dense cascade of Golden Shower flowers, Cassia fistula or Kanikonna, as seen in the supplied reference. For this asset the plant is positioned in the middle of the alpha canvas. Leave the outermost 18 percent on the left and the outermost 18 percent on the right entirely transparent for the FULL height, including the top. The single thick natural branch descends from the TOP edge at x=52 percent, forks into connected thinner twigs that arc left and right with smoothly terminating ends hidden in green leaves and racemes, dense golden pendant blossoms, some long dangling tips and green pea-like buds. The canopy crown can connect to the top canvas edge only in the middle. Use glossy dark olive and emerald oval leaflets, golden petals, warm sunlight from upper right, rich real photographic detail. All flowers hang downward in gravity. Keep the silhouette organic on both sides, no cropped sides, no exposed stick ends, no foreground objects, no backdrop, no text, no cast shadows.

**Right-anchored canopy** · [WebP](../public/images/illustrative/journey/kanikonna-corner-canopy.webp) · [WebM](../public/images/illustrative/journey/kanikonna-corner-canopy.webm)

> Create one isolated true-alpha photorealistic Golden Shower tree (Kanikonna, Cassia fistula) bough for a right-hand wall edge, using the attached reference for the flowers and quality of daylight. Give the composition 20% of genuine empty transparent headroom across the entire top, 6% empty transparent space at bottom, and 10% empty transparent left margin. Only the horizontal RIGHT edge at halfway down should touch the main brown branch, which extends left and forks. Attached elliptical green leaflets and several dense downward hanging yellow racemes, flower buds, strands, connected wood. All leaves and flowers above its thick branch stay below the transparent headroom. No leaf nor branch touches the top edge. This is a single branch section framed by a wall edge on the right, no blunted stick inside the frame. The abundant yellow strands gracefully extend down to y=90%. Natural sunshine from upper right. Organic silhouette with genuinely clean alpha. No text, no wall, no background, no graphic details. Square.

## Shared lower Golden Shower branch

A single lower Golden Shower frame is a direct child of the common horizontal track. It enters from the lower right of the Approach and moves through the Threshold at one scale, with only the outer stage clipping the desktop composition. The bottom attachment remains outside view. The existing shared wall, upper-left canopy, divider and copy remain in place. The branch keeps its independent eight-second ambient wind and its still reduced-motion poster.

The original photorealistic cutout was generated with the built-in ImageGen tool using the approved and previous opening screenshots as visual references. [Poster](../public/images/illustrative/journey/kanikonna-lower-crossing.webp) · [Transparent wind loop](../public/images/illustrative/journey/kanikonna-lower-crossing.webm)

**Prompt**

> Create an original, photorealistic, isolated Golden Shower (Cassia fistula / Kanikonna) cutout on a genuinely transparent square canvas, matching the smaller lower-right flowering canopy in the supplied screenshots. It will scroll from the right corner into full view, so the ONLY crop and attachment in the entire cutout is at the BOTTOM edge. A sturdy curved woody stem rises into the photograph from the BOTTOM edge at about 72% of canvas width, then arches leftwards and branches naturally about halfway up. Real dense connected foliage, dark olive elliptical leaflets backlit from the upper right, several bright golden clusters on thin stems naturally hanging downward with buds, some open air between the clusters. The overlapping flowers and leaves obscure the smaller terminal twigs. Have the left canopy start around 10% of canvas width, flowering clusters distributed from about 25% to 90% of canvas width, and the highest leaves around 20% from the top. The floral crown should be low and wide and softly irregular; there is no tall bare upright trunk or visible chopped twig. The last 13% of height can contain only the descending attachment stem, keeping flower clusters above it. The entire left, right and top edges must be transparent, including some room beyond their outermost leaves. Any woody attachment must disappear through the bottom edge as one connected branch. It should look like the view from a warm ivory wall in a Kerala courtyard, but render the isolated plant exclusively: no backdrop, floor, pot, cast shadows, people, or text. No illustration, flat graphic, repeated clusters, or detached petals.

## Page-wide floral continuity

The horizontal blooms are direct children of the shared track. Its horizontal viewport crop and the content-only masks preserve the portrait and typography while the botanical layers can extend vertically. The Palakkad branch follows the end of the pin into the landscape with the same video and right-edge anchor.

The remaining blooms sit at zero-height boundaries shared by Accommodation and Lifestyle, Lifestyle and Amenities, Amenities and Architecture, and Architecture and Closing. Each video is mounted once. This lets foliage and shadows pass over the existing imagery without the section crops slicing the plant.

The initial Chrome audit found hard cuts at the start of Amenities and Architecture. The first revision also drew the opening canopy over the preceding caption too early. Shortening its entrance and keeping the caption above the botanical layer preserved readability.

### Artwork

New right-anchored cutouts were generated using the built-in ImageGen tool. Existing assets were retained wherever their outer edges already worked.

**palakkad-edge** · [Poster](../public/images/illustrative/journey/kanikonna-palakkad-edge.webp) · [Wind loop](../public/images/illustrative/journey/kanikonna-palakkad-edge.webm)

> Generate an original ultra-photorealistic square transparent PNG botanical bough of Kerala Golden Shower, Cassia fistula Kanikonna, from the attached image as daylight and flower reference. This branch must anchor only to the screen right. One woody bough enters through the RIGHT edge at y approximately 31%, curls up and left before forking, with a narrow highest cluster around 12% below the top of the frame. Group the densest rich yellow flowers and small clusters close to the right-hand root, with a few airy leaf tips in the left half and three long naturally vertical racemes at staggered heights. Glossy warm olive leaflets, fine buds, warm direct sun from upper right, actual photographic texture and irregular overlapping forms. Leave 12% empty true alpha above all leaves, 8% on left, and 10% at bottom; no pixel of plant touches the top, bottom or left border. Only one cut at the right edge where the live branch continues off canvas. No other cut branches, floor, backdrop, shadow, text or graphics. Floral depth and natural silhouette.

**timber-edge** · [Poster](../public/images/illustrative/journey/kanikonna-timber-edge.webp) · [Wind loop](../public/images/illustrative/journey/kanikonna-timber-edge.webm)

> Generate an original ultra-photorealistic square true transparent PNG cutout of mature Golden Shower, Cassia fistula Kanikonna, matching the sunlit Kerala flowers from the supplied visual reference. A cascading, slim upper-corner canopy, with a natural graceful diagonal bough entering through the RIGHT border at upper-middle height around y=27% and growing leftwards. Its tip and twigs are covered by connected glossy rich deep olive leaves, long airy tassels of saturated golden-yellow flowers with small green buds, and two denser blooming clusters, one lower than the other. Gravity pulls the blooms downward. Place the leftmost leaves no farther left than 18% of the canvas, uppermost leaves no higher than 12%, lowest tendrils no lower than 89%. Transparent breathing room on all sides except RIGHT, which is the only edge the woody branch or foliage may touch. No cut stem inside frame. Real direct sunlight from upper right, soft botanical shadows within leaves, delicate photographic materials. Plant only, no background or props, no lettering, no graphic, no cast shadow.





