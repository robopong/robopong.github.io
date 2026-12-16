# RoboPong website plan

**Current milestone:** Report hierarchy, resources, design criteria and perception drafts.

**Working agreement:** Before starting a substantial feature, add its scope and acceptance checks here. Update the checklist as work is verified, and record any decisions that change the plan.

**Code style:** Keep the code simple, modular, and fast. Use small, focused components and native browser features. Add abstractions, dependencies, or defensive checks only when they solve a concrete problem.

## Home

- Full black viewport, no entrance animation. Center a white **RoboPong** wordmark with a mint typographic `:)` at roughly 60–70% of the viewport width.
- Place a mint rectangular **▶ View Demo Video** button with black text underneath. Open the Drive preview on demand with a direct link.
- Scatter a few colorful pixel faces around the negative space. They occasionally blink and react to hover.

## Navigation and motion

Keep the seven links below in order, on one line at the bottom of every page. Blend the navigation into the background. On black, labels go from gray to white on hover; adapt contrast on light pages. Highlight the active page with a rectangular accent.

1. On first hover or keyboard focus, one colon dot drops out of `:)` and becomes the ball. It stays mint on Home.
2. Bounce in arcs across intermediate labels, squash slightly on impact, then settle above the target with one or two diminishing bounces. Redirect immediately when the target changes.
3. When navigation loses hover and focus, return the dot to the smiley on Home or to the active tab on interior pages.
4. On selection, keep the ball with the selected label through a short staircase wipe in the destination colors. Use a short fade between subtabs. Keep interactions silent and respect reduced motion.

## Interior pages

| Navigation label | Template | Main colors | Highlight |
| --- | --- | --- | --- |
| Introduction | Pastel | Light pink | Yellow |
| Design | Color Block | Mint / teal | Off-white |
| Implementation | Dark | Black | Yellow |
| Results | Color Block | Teal / yellow | Pink |
| Conclusion | Pastel | Off-white / pink | Pink |
| Team | Color Block | Mint / off-white | Black |
| Resources | Dark | Black | Mint |

- Use a small top-left wordmark linking home. Put the oversized highlighted page title above the content area, to the right of a persistent vertical sidebar.
- Use continuous sections for Results, distinct subtabs for Design, Implementation, Conclusion and Team, and standalone Introduction and Resources pages.
- Use shareable hash routes such as `/#/implementation/perception`. Support direct visits, refresh, and browser back/forward.

## Report hierarchy

- [x] Check each Design tab opens independently at the top, including nested choices, and Results still scrolls.

- [x] Verify section links, scroll highlights, nested Design choices, tabs and history on desktop.
- [x] Draft Design Criteria and both Perception sections from the proposal and integrated code. Keep remaining unfinished sections as rubric prompts.
- [x] Verify Resources links, unlinked GitHub and CAD entries, and README note.
- [x] Check production build and local preview.
- [x] Align sidebars with the title faces, expand the reading area and reduce Resources type. Use native scrollbars with accent colors where supported. Prefer reliable browser behavior over exact scrollbar styling.

## Design system

Build with React, TypeScript, and Vite. Compose pages from shared components only. Use locally hosted Space Grotesk, CSS tokens for type, spacing and color, and crisp SVG pixel graphics. Match the original slides with square corners, flush text highlights, and large stepped color boundaries on Color Block pages.

Palette from `206a final slides.pdf`: black `#000000`, white `#FFFFFF`, off-white `#E7E7E7`, mint `#00E58E`, pink `#F6B5D3`, yellow `#FFF269`, pale yellow `#F8ED89`, teal `#007E6C`.

| Purpose | Components |
| --- | --- |
| Layout | `PageShell`, `PageTemplate`, `ContentArea` |
| Typography | `Wordmark`, `DisplayHeading`, `SectionHeading`, `Highlight` |
| Navigation | `MainNavigation`, `SubNavigation`, `PingPongBall` |
| Decoration | `PixelFace`, `FaceCluster`, `PixelPattern` |
| Interaction | `Button`, `PageTransition`; later `VideoModal` |

`PixelFace` supports configurable size, color, blinking and hover reactions. Expressions: happy, meh, sad, angry, wink, surprised, confused, sleepy, tongue out, heart eyes and X eyes.

Show all variants and interaction states at `/#/components`, accessible by direct URL only, outside the main navigation.

## Implementation checklist

- [x] Record the approved scaffold design and scope.
- [x] Set up React, TypeScript, Vite, local fonts and verified slide colors.
- [x] Build shared components and the unlisted showcase.
- [x] Build the homepage and disabled demo button.
- [x] Implement navigation and test rapid hover changes, settling and eye return.
- [x] Build all three templates, seven pages and placeholder subtab routes.
- [x] Add page transitions, face interactions and reduced-motion behavior.
- [x] Verify desktop layouts, keyboard controls, direct links, history and production build locally.

## Interaction refinement

- [x] Verify every face changes on hover, including wink → happy.
- [x] Check taller, slower arcs, more space above highlights and a gentler page wipe.
- [x] Check smiley/ball colors: black on Introduction, dark green on Results, dark pink on Discussion.
- [x] Check on-demand demo preview, direct Drive link and closing behavior.

## Team profiles

- [x] Replace Team placeholders with five named, linkable profiles in proposal order.
- [x] Check distinct large pixel faces, grammar-edited proposal bios and individual contributions on desktop.

## Deployment

- [x] Configure GitHub Actions to build and publish `dist` to GitHub Pages on pushes to `main`.
