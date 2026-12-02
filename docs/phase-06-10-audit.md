# Nandanam Stay · Phase 06.10 integration audit

## Assessment

The public site has a consistent Manrope and Cormorant Garamond design system, with distinct treatments for the residence, rooms, atlas, gallery and handbook. The strongest interactions connect directly to their content. The district atlas uses geography to drive the photographs, the Spatial Explorer connects model rotation to its hotspots, and Contact turns the doorway and ivory sheet into one reversible transition. The review retained those compositions and focused changes on the connections between pages, tablet layout containment and release of 3D resources.

I reviewed the Lenis Showcase and Framer’s marketplace galleries and templates for scroll-linked photography, masking and return to normal page flow. The site retains its native scroll and existing GSAP, ScrollTrigger, Flip and Curtain Up implementations. [Lenis Showcase](https://lenis.dev/showcase) · [Framer Components](https://www.framer.com/marketplace/components/) · [Framer Templates](https://www.framer.com/marketplace/templates/) · [Scroll Image Mask](https://www.framer.com/marketplace/components/scroll-image-mask/)

## Page review

| Page | Findings and verification |
| --- | --- |
| Homepage | The opening photograph and typography remain distinct from the rest of the site. The review exercised lazy slide loading, keyboard slide selection, accommodation modes, the Living Gallery viewer, and the mobile menu. The horizontally scrollable space index keeps its intentional offscreen items. |
| Residence | The supplied verandah photograph anchors the introduction. Chrome exercised Curtain Up, the elevation reveal, parallax, the spaces and booking links, and the interactive diagram when WebGL was unavailable. |
| Rooms & Accommodation | The room index links to the five detail pages and retains its selection during navigation within the index. Chrome exercised Room 04 selection, its detail and return links, entire-residence links, and the booking handoff. |
| Room 01 | The curved photograph and illustrative disclosure remain visible on desktop and mobile. The room index backlink and adjacent room navigation keep the hierarchy clear. |
| Room 02 | The room metadata and gallery use the same room identifier as the booking preview. The bedroom and detail crops remain marked illustrative. |
| Room 03 | The room image, floor label, tour status and enquiry path render at the audited widths. |
| Room 04 | The room index opens the first-floor detail route and the detail page returns to the room index. |
| Room 05 | Chrome verified the image-mask breakpoint, keyboard guest selection, and booking form transfer into the preview with a return link to Room 05. |
| Amenities | Chrome exercised all five panels, their widths, the context and directory sync, rapid selection, keyboard navigation and mobile swipes. The page distinguishes illustrative asset content from verified facility access. |
| Experiences | The organic photographs and drawn Living Path remain visually distinct. The SVG measurement and motion are scoped to the route, with static path visibility under reduced motion. |
| Explore Palakkad | A tablet-width resize exposed horizontal document overflow. Containing the tracks and bounding the hero grid kept the title and the page within the viewport. The atlas index, map, masks, forward and reverse scroll, expedition, archive viewer and local itinerary were exercised. |
| Gallery | Chrome exercised carousel arrows, pointer and touch gestures, five filters, both layouts, the full-screen viewer, focus restoration, and retained scroll position. Provenance is visible in the viewer. |
| Information & Policies | The review exercised all six chapters, 24 accordion cycles, search results, empty search, hash aliases, history, and the compact chapter selector. |
| Contact | The doorway, sticky navbar and ivory panel still share synchronized scroll. Chrome exercised the forward and reverse poses, the keyboard skip, and the closing strip. The full green footer still renders on all nine routes that use it. |
| Stay preview | The guest-facing booking handoff now displays the existing demo selection with public accommodation navigation. A named room links back to its own detail page, an entire residence selection links back to its section, and a date-only selection links back to the home planner. |

## Integration changes

- Unified the public header destinations and redirected the shared Discover footer links to the dedicated Residence, Rooms and Gallery pages.
- Disabled viewport prefetching for the full set of header and footer destinations. This limits the initial queue of unrelated route requests while retaining native Next.js navigation and history.
- Replaced the public booking scaffold with a clearly labeled preview. The existing selection validation still handles room mode, dates, guest count and stay length.
- Contained the Explore Palakkad horizontal compositions without adding a scrolling ancestor to its sticky sections.
- Released the Spatial Explorer WebGL context on unmount after disposing its renderer and scene resources. The existing trackball return, cutaway modes and Intersection Observer remain in use.

## Owner confirmation and future work

- Confirm direct telephone, WhatsApp and email details, the property address and coordinates, and arrival instructions.
- Confirm room assignments, bed and bathroom details, accessibility features, verified amenities and facility access, occupancy, availability, prices and payment conditions.
- Approve check-in and check-out times, cancellation and refund rules, house guidelines, privacy information and formal stay terms.
- Supply authentic room photographs and panoramic assets. The site currently describes the 360° tours as awaiting photography and identifies illustrative photography.
- The booking and enquiry flows are frontend demonstrations. The itinerary is stored on the current browser when explicitly saved.

## Chrome verification

Headless Chrome audited 15 public URLs across the seven requested widths of 1920, 1440, 1280, 1024, 768, 390 and 360 px, for 105 route and viewport combinations. The final responsive inventory recorded zero horizontal document overflows, missing images, runtime or console errors, and HTTP 4xx or 5xx responses. It did record six preload or software graphics warnings. Mobile checks used Chrome emulation.

- Checked public navigation, active destinations, keyboard focus, Escape, the skip link, browser Back and Forward, and Gallery scroll restoration. Visited all five room detail pages. Submitted a sample Room 05 date and guest selection and verified the room-specific return link. Also verified the empty preview, date-only and entire-residence paths.
- Exercised homepage slides and accommodation, the local atlas, Experiences masks and scrolling in both directions, amenities selection, gallery gestures and viewer, handbook search and accordion navigation, and Contact reverse motion, reduced motion, closing links and demo enquiry validation. The shared green footer rendered on all nine routes that use it.
- Four consecutive Chrome navigation cycles mounted the Residence model and then left the page. WebGL reported that the context was lost each time, with zero active tracked contexts after each departure.
- The home Spatial Explorer returned through intermediate poses to its default view after three distinct mouse drags. A new press interrupted the 1.35-second return. The return preserved the selected first floor, Bedroom 05, assembled mode and zoom. Chrome touch emulation verified drag, release and pinch zoom. Reduced motion returned immediately. The focused run reported zero console errors.
- TypeScript, ESLint and the production build passed. Feature checks ran through Chrome in addition to the responsive inventory.

## Local performance sample

These are cache-disabled local Chrome samples. The frame interval is the 95th percentile during the sampled scroll. Heap is reported after scrolling.

| Page and viewport | LCP | CLS | Transferred JavaScript | Frame interval | Long tasks | JS heap |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Home, 1024 px | 500 ms | 0 | 246 KiB | 7.7 ms | 0 | 11.6 MiB |
| Explore Palakkad, 1024 px | 268 ms | 0 | 261 KiB | 7.2 ms | 0 | 15.0 MiB |
| Gallery, 1024 px | 152 ms | 0 | 262 KiB | 7.1 ms | 0 | 13.5 MiB |
| Contact, 1024 px | 168 ms | 0.023 | 262 KiB | 7.1 ms | 0 | 13.3 MiB |
| Explore Palakkad, 390 px emulated | 196 ms | 0 | 261 KiB | 7.1 ms | 0 | 17.4 MiB |

The separate Experiences mobile emulation recorded a 14.1 ms frame interval and one long task. The active 3D scene emitted readback-stall warnings under software WebGL. Physical-device and hardware GPU profiling remain open. Outbound map URLs were checked for valid destinations and coordinates. The map provider itself was outside the test run.

## Browser evidence

- Desktop screenshots: [Before](../review-screenshots/phase-06-10/before/contact-sheet-1440.png) · [Final](../review-screenshots/phase-06-10/final/contact-sheet-1440.png)
- Mobile screenshots: [Before](../review-screenshots/phase-06-10/before/contact-sheet-390.png) · [Final](../review-screenshots/phase-06-10/final/contact-sheet-390.png)
- Recordings: [Contact doorway](../review-screenshots/phase-06-10/contact-motion.webm) · [Explore Palakkad](../review-screenshots/phase-06-10/explore-motion.webm)
- Raw results: [Integration](../review-screenshots/phase-06-10/integration.json) · [Local performance](../review-screenshots/phase-06-10/performance.json)

## Accessibility findings

Chrome verified skip-link focus, keyboard menu navigation and Escape, gallery viewer focus restoration, reduced-motion end states, and native required-field validation. The Residence provides an interactive diagram when WebGL is unavailable. The Spatial Explorer provides keyboard rotation and zoom controls alongside the gesture surface and the room list. These checks cover exercised paths. A full screen-reader audit and contrast measurements over every photographic state remain open.

## Files modified

- Shared navigation and footer: src/components/website/stay-navigation.tsx and src/components/website/stay-footer.tsx
- Explore Palakkad layout: src/components/website/explore-palakkad.module.css
- Spatial Explorer cleanup: src/components/website/spatial-renderer.ts
- Stay preview: src/app/(reservation)/booking/page.tsx and src/app/(reservation)/booking/selection-summary.tsx
- Audit and browser evidence: docs/phase-06-10-audit.md and review-screenshots/phase-06-10/
