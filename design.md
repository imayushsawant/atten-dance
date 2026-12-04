---
name: Reusable UI Design Spec
description: Cool neutral surfaces, cobalt actions, serif display type, and compact application controls.
colors:
  primary: "#284DC8"
  primary-hover: "#2140A8"
  on-primary: "#FFFFFF"
  editorial-light-primary: "#4169D8"
  editorial-light-primary-hover: "#3455B8"
  editorial-light-canvas: "#F6F7F8"
  editorial-light-text: "#282A2D"
  editorial-light-muted: "#6A7281"
  editorial-light-border: "#DCDFE6"
  editorial-light-raised: "#F2F3F6"
  light-canvas: "#FFFFFF"
  light-surface: "#FFFFFF"
  light-table-header: "#F0F4FC"
  light-hover: "#F4F6FA"
  light-border: "#DCE4F1"
  light-row-divider: "#EDF0F5"
  light-text: "#17243A"
  light-muted: "#52617A"
  light-secondary-button-ink: "#3A4759"
  light-secondary-button-border: "#D8DFE8"
  light-field-border: "#DBE2ED"
  light-search-border: "#DFE5ED"
  light-selection: "#F0F4FF"
  light-selection-ink: "#2448AF"
  light-focus: "#5E6573"
  light-field-focus: "#8D94A1"
  dark-canvas: "#101010"
  dark-surface: "#181818"
  dark-raised: "#222222"
  dark-hover: "#2B2B2B"
  dark-border: "#363636"
  dark-text: "#EDEDED"
  dark-muted: "#ADADAD"
  dark-selection: "#212E50"
  dark-accent-ink: "#A4BAFF"
  light-positive-fill: "#DDF8E9"
  light-positive-ink: "#186244"
  light-positive-border: "#91C9AD"
  dark-positive-fill: "#133328"
  dark-positive-ink: "#A8DFBE"
  dark-positive-border: "#346C54"
  light-negative-fill: "#FCE7EB"
  light-negative-ink: "#8A2D46"
  light-negative-border: "#DE9DAD"
  dark-negative-fill: "#3B2029"
  dark-negative-ink: "#FFBECA"
  dark-negative-border: "#825062"
typography:
  display:
    fontFamily: "Gambetta, Georgia, serif"
    fontSize: "62px"
    fontWeight: 600
    lineHeight: 1.12
    letterSpacing: "-2.8px"
  editorial-heading:
    fontFamily: "Gambetta, Georgia, serif"
    fontSize: "46px"
    fontWeight: 500
    lineHeight: 1.18
    letterSpacing: "-1.6px"
  editorial-body:
    fontFamily: "Switzer, DM Sans, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.75
  editorial-action:
    fontFamily: "Switzer, DM Sans, sans-serif"
    fontSize: "14px"
    fontWeight: 600
    lineHeight: 1.5
  app-title:
    fontFamily: "Manrope, DM Sans, sans-serif"
    fontSize: "40px"
    fontWeight: 750
    lineHeight: 1.16
    letterSpacing: "-0.045em"
  panel-title:
    fontFamily: "Manrope, DM Sans, sans-serif"
    fontSize: "16px"
    fontWeight: 700
    letterSpacing: "-0.35px"
  dialog-title:
    fontFamily: "Manrope, DM Sans, sans-serif"
    fontSize: "24px"
    fontWeight: 750
    letterSpacing: "-0.8px"
  app-body:
    fontFamily: "DM Sans, Arial, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.6
  app-action:
    fontFamily: "DM Sans, Arial, sans-serif"
    fontSize: "14px"
    fontWeight: 550
  app-metadata:
    fontFamily: "DM Sans, Arial, sans-serif"
    fontSize: "12px"
    fontWeight: 400
  metric:
    fontFamily: "DM Sans, Arial, sans-serif"
    fontSize: "40px"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.05em"
rounded:
  badge: "5px"
  field: "6px"
  control: "7px"
  icon-control: "8px"
  framed-panel: "10px"
  small-surface: "12px"
  panel: "14px"
  compact-utility-panel: "16px"
  utility-panel: "22px"
  pill: "999px"
spacing:
  tight: "4px"
  compact: "8px"
  control-gap: "12px"
  mobile-app-gutter: "16px"
  panel-gap: "18px"
  panel-inset: "20px"
  group-gap: "24px"
  dialog-inset: "28px"
  app-block-inset: "32px"
  editorial-gutter: "48px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.app-action}"
    rounded: "{rounded.control}"
    height: "40px"
    padding: "8px 14px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-secondary-light:
    backgroundColor: "{colors.light-surface}"
    textColor: "{colors.light-secondary-button-ink}"
    typography: "{typography.app-action}"
    rounded: "{rounded.control}"
    height: "36px"
    padding: "8px 12px"
  button-secondary-dark:
    backgroundColor: "{colors.dark-raised}"
    textColor: "{colors.dark-text}"
    typography: "{typography.app-action}"
    rounded: "{rounded.control}"
    height: "36px"
    padding: "8px 12px"
  button-editorial-primary-light:
    backgroundColor: "{colors.editorial-light-primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.editorial-action}"
    rounded: "{rounded.pill}"
    height: "45px"
    padding: "12px 19px"
  button-editorial-primary-dark:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.editorial-action}"
    rounded: "{rounded.pill}"
    height: "45px"
    padding: "12px 19px"
  nav-item-selected-light:
    backgroundColor: "{colors.light-selection}"
    textColor: "{colors.light-selection-ink}"
    rounded: "{rounded.small-surface}"
    height: "44px"
    padding: "0 10px 0 20px"
  nav-item-selected-dark:
    backgroundColor: "{colors.dark-selection}"
    textColor: "{colors.dark-accent-ink}"
    rounded: "{rounded.small-surface}"
    height: "44px"
    padding: "0 10px 0 20px"
  panel-light:
    backgroundColor: "{colors.light-surface}"
    textColor: "{colors.light-text}"
    rounded: "{rounded.panel}"
  panel-dark:
    backgroundColor: "{colors.dark-surface}"
    textColor: "{colors.dark-text}"
    rounded: "{rounded.panel}"
  text-field-light:
    backgroundColor: "{colors.light-surface}"
    rounded: "{rounded.field}"
    height: "38px"
    padding: "10px 11px"
  text-field-dark:
    backgroundColor: "{colors.dark-raised}"
    textColor: "{colors.dark-text}"
    rounded: "{rounded.field}"
    height: "38px"
    padding: "10px 11px"
  dialog-light:
    backgroundColor: "{colors.light-surface}"
    textColor: "{colors.light-text}"
    rounded: "{rounded.small-surface}"
    padding: "{spacing.dialog-inset}"
    width: "590px"
  dialog-dark:
    backgroundColor: "{colors.dark-surface}"
    textColor: "{colors.dark-text}"
    rounded: "{rounded.small-surface}"
    padding: "{spacing.dialog-inset}"
    width: "590px"
---

# UI Design Spec

## Overview

Use cool neutrals, a single cobalt accent, and fine borders. Editorial surfaces pair large serif headlines with a pale gray canvas and generous whitespace. Application surfaces use crisp sans-serif headings, compact controls, and aligned rows on an open canvas. In dark mode, near-black, charcoal, and raised gray distinguish the same layers.

## Colors

| Role | Light app | Light editorial | Dark |
| --- | --- | --- | --- |
| Page canvas | `light-canvas` | `editorial-light-canvas` | `dark-canvas` |
| Panels | `light-surface` | `light-surface` | `dark-surface` |
| Table headers or framed chrome | `light-table-header` | `editorial-light-raised` | `dark-raised` |
| Primary text | `light-text` | `editorial-light-text` | `dark-text` |
| Supporting text | `light-muted` | `editorial-light-muted` | `dark-muted` |
| Main border | `light-border` | `editorial-light-border` | `dark-border` |
| Filled action and hover | `primary` / `primary-hover` | `editorial-light-primary` / `editorial-light-primary-hover` | `primary` / `primary-hover` |
| Selected navigation | `light-selection-ink` on `light-selection` | | `dark-accent-ink` on `dark-selection` |

- Use white text on filled cobalt buttons. In dark mode, use the pale blue accent for text links, outlines, and selection indicators.
- Apply low-contrast neutral fills to ordinary hovers. Use a blue wash and stronger ink for selection. Keep green and rose for labeled positive and negative states.
- Switch text, borders, fills, and focus colors together when the theme changes. Check contrast on the actual background, especially for small labels and text on tinted fills.

## Typography

- **Editorial display.** Gambetta in weight 600. Above `1050px`, use `clamp(40px, 4.4vw, 62px)` with `1.12` line height and `-2.8px` tracking. Use `60px` between `761px` and `1050px`. At `760px` and below, use `clamp(34px, 8.5vw, 53px)`, `1.16` line height, and `-1.7px` tracking.
- **Editorial section headings.** Gambetta in weight 500, `clamp(31px, 3.8vw, 46px)`, with `1.18` line height and `-1.6px` tracking. Use `32px` on narrow screens. Set supporting prose in Switzer at `15–17px` with `1.75–1.8` line height. Keep section introductions around `370px` wide and hero prose around `410px` on wide layouts.
- **App hierarchy.** Use Manrope for page, panel, and dialog titles. Scale the page title with `clamp(29px, 3vw, 40px)` and use `29px` on narrow screens. Panel headings use `16px` and dialogs use `24px`. Use DM Sans for copy, controls, and data. Set key UI labels at `14px`, field values at `13px`, metadata at `12px`, and compact table headings at `11px`.
- **Numbers.** Use weight 700 and tabular figures for counters and large metrics. Scale metrics with `clamp(28px, 3vw, 40px)`. Use tabular figures for numeric navigation counters so the row stays steady as values change.

## Layout

| Context | Wide layout | Narrow layout |
| --- | --- | --- |
| Editorial | Center a `1240px` maximum container with `48px` side gutters. Pair copy and a visual in a `1 : 1.15` grid with a `15px` gap. Use roughly `75–110px` of vertical padding for major sections. | Stack the lead columns at `1050px`. Use `20px` side gutters at `760px` and below. Give supporting copy and actions room to wrap. |
| App shell | Use a `60px` sticky top bar and a `228px` side rail that collapses to `76px`. Cap the content at `1440px`. Set horizontal padding to `clamp(24px, 3.1vw, 48px)` and vertical padding to `32px`. | At `760px` and below, move navigation into a drawer sized `min(286px, 100vw - 36px)` over a scrim. Use `16px` horizontal and `24px` vertical content padding. |
| Panels and forms | Use `18px` between adjacent panels and about `24px` between major groups. Use a two-column grid for related fields when there is room. | Stack paired panels at `1100px`. Four-cell metric strips become a `2 × 2` grid at `760px`. At `580px`, stack form fields and make search full width. |
| Dense tables | Keep filters and search together in a wrapping toolbar. Set column and row padding around `20px` horizontally. | At `580px`, bring cell padding down to `12px` inline. Let the table and tab strip scroll within their own containers. A `640px` minimum table width preserves the columns, with the first column pinned at `clamp(132px, 40vw, 176px)`. Match its opaque fill to the header or body row. |

## Elevation & Depth

Use tonal layers and `1px` borders for most surfaces. Standard cards sit flat. Reserve visible shadows for floating controls, framed visuals, and overlays.

| Surface | Treatment |
| --- | --- |
| Secondary button | `0 1px 2px #15274206` with a fine outline. |
| Floating utility panel | Light `0 2px 6px #192E520A, 0 12px 32px #192E5214`. Dark `0 2px 6px #0002, 0 12px 32px #0003`. |
| Editorial frame | Light `0 8px 24px #2B354814`. Dark `0 20px 70px #08090A26`. |
| Floating editorial navigation | Surface color at `85%` opacity, `blur(22px) saturate(130%)`, a `1px` theme border, and a soft `0 6px 24px` shadow. |
| Popover | `0 14px 50px #2C2E3320`. |
| Modal | `0 24px 90px #23334C24` above a `3px` blurred scrim. Use `#21222559` in light mode and `#000B` in dark mode. |

## Shapes

- Use `5–8px` corners for compact controls, fields, and badges. Give navigation rows and dialogs `12px` corners and bordered app panels `14px` corners.
- Use `10px` corners on framed editorial visuals. Clip the frame contents to its contour. A floating utility panel uses `22px` corners in the expanded rail and `16px` in the collapsed rail.
- Reserve full pills for prominent editorial actions and floating navigation. Use circles for avatars and small state markers. Let `1px` rules divide related items inside a shared rounded container.

## Components

Treat the button and field heights in the tokens as minimums so controls can grow with text.

### Buttons and icons

- Use a cobalt fill for the primary action. The desktop editorial pill has a `45px` minimum height and `12px 19px` padding. On narrow screens it keeps the minimum height and reduces type to `13px` and padding to `11px 14px`. Pair it with a quiet text action when needed.
- App buttons use `7px` corners, `14px` text at weight 550, and an `8px` icon-to-label gap. Primary buttons have a `40px` minimum height and `8px 14px` padding. Secondary buttons have a `36px` minimum height, `8px 12px` padding, and an outlined surface. Dark mode uses the raised fill for secondary buttons and the hover fill on pointer hover.
- Use outline icons with `currentColor`. Use roughly `14–18px` glyphs in rows and controls and `20px` for a dialog close icon. A square utility button can use a `36px` hit area, while editorial navigation controls have a `44px` minimum height. Give icon-only controls accessible names and enough space to work by touch.

### Navigation

- Keep the editorial masthead transparent at rest. After about `48px` of scroll, give the centered identity and the right-side actions separate floating capsules. Keep the identity centered as the actions dock at the edge. At `620px` and below, move the identity to its own row. Offset in-page anchors by the height of the sticky header.
- Use `44px` side navigation rows, a `4px` vertical gap, a leading outline icon, and a `14px` label. Pair the selected wash with stronger text and a `6px` accent dot. The collapsed rail retains icons and provides a tooltip on both hover and keyboard focus.
- Use underlines for in-panel tabs, with a `2px` accent line and a bolder label on the selected tab. Keep tab text on one line inside any scrolling strip.

### Cards, rows, and badges

- Give standard panels a `1px` border and `14px` corners. Use around `20px` of horizontal padding in panel headers and dense rows. Group related metrics into one divided panel, with the same scale and baseline across cells.
- Use a tinted table header and fine horizontal row rules. Keep the primary cell stronger than supporting metadata. Use a quiet row hover and keep the first column readable when scrolling horizontally.
- Use `5px` corners, `11px` labels, compact padding around `5px 7px`, and a `1px` outline for badges. Include text and, where useful, a small marker. Use the matching fill, text, and border trio for colored states. Compact in-row selectors can use a `28px` minimum height, with extra room where touch interaction is frequent.

### Fields and overlays

- Place labels above fields with a `7px` gap. Standard fields are at least `38px` high, with a `6px` corner radius, `1px` outline, and `10px 11px` padding. Dark fields use the raised surface. Text areas may expand vertically.
- Make search a `38px` high outlined control with a leading icon, `7px` corners, and a focus outline around the whole control. Align neighboring toolbar controls to the same height.
- Use a centered dialog up to `590px` wide, with `28px` padding, a `12px` radius, and a scrollable body within the viewport. Align the title and close control at the top. Separate the right-aligned footer actions from the body with a thin rule. Give modal dialogs a visible close control, support Escape, contain keyboard focus while open, and return it on dismissal.
- Anchor popovers to their controls. Use a `12px` radius, `18px` padding, and a `340px` width that shrinks to fit the viewport. Use thin separators between stacked actions.
- Place transient feedback near the bottom center of the content area. Use `12px` type, `12px 15px` padding, `9px` corners, and light text on charcoal. Allow long messages to wrap within the viewport.
- Use `2px` keyboard focus outlines. App buttons and links use a `3px` offset, fields use `2px`, and pill navigation can use an inset outline. Use the pale accent in dark mode. Give disabled controls a subdued appearance and expose their disabled state semantically.

### Framed visuals

- Use the page theme inside a framed interface preview. Set its chrome one tone above the panel, separate the two with a fine border, and keep surrounding copy outside the frame. When the frame gets narrow, simplify its chrome and reduce inner padding so the controls stay legible.

### Motion

| Interaction | Timing |
| --- | --- |
| App button or rail hover | `150ms` for color and fill changes. |
| Editorial navigation hover | `180ms ease` for text and background. |
| Rail collapse | `220ms cubic-bezier(0.22, 1, 0.36, 1)` for rail width and content offset together. |
| Rail selection dot | `250ms ease-out` along a short arc between selected rows. |
| Editorial navigation docking | `500ms cubic-bezier(0.22, 1, 0.36, 1)` for horizontal movement, with a `300ms ease` capsule fade. |
| Overlay and toast entrance | `150–200ms ease` with an opacity fade and `4px` vertical travel. |

Honor `prefers-reduced-motion` with immediate position and state changes. Keep selection, focus, and pressed states visible when animation is off.

## Do's and Don'ts

- Use blue where it helps someone identify a primary action, a selection, or keyboard focus.
- Let typography, alignment, and spacing establish the hierarchy before adding visual effects.
- Keep shadows on the surfaces that float. Use rules and tonal fills to group neighboring content.
- Preserve label text and a visible state cue in both themes, including on narrow screens.
