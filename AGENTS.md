<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Mandatory Self-Review and Design Improvement

For every future page, section, component, feature and design implementation, act simultaneously as:

- Senior Frontend Developer.
- Senior UI/UX Designer.
- Senior Creative Director.

### Stage 1 — Implementation

Implement the requested feature while preserving the existing architecture, approved design decisions, functionality and project-specific design system.

### Stage 2 — Actual Browser Inspection

After implementation:

- Run the project locally.
- Open the implemented website in Chrome using available browser automation or testing tools.
- Inspect the complete implemented section.
- Scroll through the relevant content.
- Capture actual browser screenshots.
- Test desktop, laptop, tablet and mobile viewports.
- Test all visible interactions.
- Inspect animations and transitions.
- Check browser console errors.
- Check unintended overflow, clipping and layout shifts.

Do not substitute source-code inspection for actual browser inspection.

### Stage 3 — Critical Visual Evaluation

Evaluate the implementation as an experienced creative director and UI/UX designer.

Critically assess:

- Originality.
- Composition.
- Typography.
- Spacing and alignment.
- Colour consistency.
- Photography and image framing.
- Visual hierarchy.
- Negative space.
- Responsiveness.
- Animation quality.
- Interaction quality.
- Accessibility.
- Professional art direction.

Actively identify weaknesses. Never automatically declare the first implementation satisfactory.

### Stage 4 — Design Improvement

Fix the weaknesses identified during the review.

Improve composition, typography, spacing, photography, motion and interactions wherever genuinely beneficial.

Avoid unnecessary decoration, features and dependencies.

Do not change previously approved design decisions without a valid reason.

### Stage 5 — Reinspection

After making refinements:

- Reopen or refresh the actual website.
- Inspect updated screenshots.
- Retest interactions.
- Check responsive behaviour.
- Check console errors.
- Check for regressions.

Repeat the review-and-improve cycle until the implementation meets a high professional standard.

### Stage 6 — Engineering Verification

Run the project's relevant verification commands, including:

- TypeScript checks.
- ESLint checks.
- Production build.
- Relevant automated tests.

Resolve issues introduced by the implementation.

### Stage 7 — Final Reporting

Before requesting user approval, provide:

1. What was implemented.
2. What weaknesses were discovered during self-review.
3. What improvements were made.
4. Browser and viewport testing results.
5. Interaction and animation testing results.
6. Engineering verification results.
7. Remaining limitations or unresolved issues.
8. Final implementation screenshots where available.

Never claim browser inspection, testing or verification that was not actually performed.

If browser access is unavailable, explicitly report the limitation and request the necessary user-assisted verification.

### Project Preservation

For Nandanam Stay, retain The Living Residence design system and the approved frontend-first development strategy.

Do not implement backend functionality prematurely.

Do not modify unrelated pages or previously approved sections unnecessarily.

Do not proceed to the next development phase without user approval.

This protocol is mandatory throughout the project.

## Public Website Text Motion

Curtain Up is the signature editorial text reveal. Use `CurtainText` and the shared `curtainUp` settings in `src/components/motion` for selected public-facing headings. Preserve existing typography and text layout.

- Use line reveals by default. Use word reveals selectively for short headlines where the reading rhythm benefits.
- Use a masked upward translation with the shared spring-shaped easing and restrained stagger. The GetLayers reference uses a 0.7× speed multiplier to scale the spring and stagger. Configure the GSAP duration separately.
- Animate a small number of editorial focal points in natural reading order. Leave nearby navigation, calls to action, and supporting text immediately available unless a specific brief calls for motion.
- Play the page entrance without an artificial delay. Trigger below-the-fold headings once on scroll by default.
- Keep the original text readable with JavaScript unavailable or reduced motion enabled. Verify wrapping, layout stability, and clear italic strokes, ascenders, and descenders at narrow widths.
- Reuse the existing GSAP infrastructure and clean up every animation, split, and scroll trigger. Keep editorial reveals away from booking forms, tables, and administrative controls.
