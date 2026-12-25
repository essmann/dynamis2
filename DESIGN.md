---
name: Dynamis
description: Workout tracker with powerful athletic aesthetic
colors:
  electric-rose: "#f43f5e"
  electric-rose-glow: "rgba(244, 63, 94, 0.3)"
  burn-orange: "#f97316"
  emerald-success: "#10b981"
  surface-base: "#09090b"
  surface-raised: "#18181b"
  surface-card: "#27272a"
  surface-border: "#3f3f46"
  surface-muted: "#71717a"
  text-primary: "#ffffff"
  text-secondary: "#a1a1aa"
  text-muted: "#71717a"
typography:
  display:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.025em"
  title:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.4
  body:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0.025em"
rounded:
  sm: "8px"
  md: "12px"
  lg: "16px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.electric-rose}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.sm}"
    padding: "10px 20px"
  button-primary-hover:
    backgroundColor: "#fb7185"
  button-secondary:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.text-secondary}"
    rounded: "{rounded.sm}"
    padding: "10px 20px"
  card:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.md}"
    padding: "16px"
  input:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.sm}"
    padding: "10px 16px"
  badge-primary:
    backgroundColor: "rgba(244, 63, 94, 0.2)"
    textColor: "#fb7185"
    rounded: "{rounded.full}"
    padding: "2px 10px"
---

# Design System: Dynamis

## Overview

**Creative North Star: "The Iron Temple"**

Dynamis embodies the disciplined, powerful atmosphere of a serious training space—a place where effort is sacred and progress is earned. The interface feels like a command center for the dedicated athlete: dark, focused, and built for purpose. Every element serves the mission of tracking and improving.

The visual language draws from the intensity of late-night training sessions: deep blacks provide focus, electric rose accents mark what matters, and clean typography ensures data is instantly readable between sets. This is not a casual wellness app—it's a tool for people who show up consistently.

Professional craft is non-negotiable. The interface must feel as serious as the commitment it tracks. No playful illustrations, no gamification gimmicks, no pastel softness. Just clean lines, purposeful color, and respect for the user's time.

**Key Characteristics:**
- Dark-first with intentional, powerful accent colors
- Data-dense but scannable—metrics at a glance
- Professional and serious, never casual or whimsical
- Glow effects suggest energy without overwhelming
- System fonts for maximum performance and native feel

## Colors

The palette builds from deep, almost-black surfaces with two energetic accents that evoke heat and intensity. Color is used sparingly—when something glows electric rose, it demands attention.

### Primary

- **Electric Rose** (#f43f5e): The signature accent for primary actions, active states, and key metrics. Used for buttons, focus rings, chart lines, and navigation highlights. Carries a subtle glow on interactive elements.
- **Electric Rose Glow** (rgba(244, 63, 94, 0.3)): Box-shadow glow for elevated primary elements, creating a sense of energy radiating from interactive surfaces.

### Secondary

- **Burn Orange** (#f97316): Secondary accent for measurements, variety in charts, and warming highlights. Complements electric rose without competing.
- **Emerald Success** (#10b981): Positive states, active programs, gains, and confirmation. The color of progress achieved.

### Neutral

- **Void Black** (#09090b): The deepest base, used for the page background. Creates maximum contrast for content.
- **Surface Raised** (#18181b): Card backgrounds and elevated containers. One step up from void.
- **Surface Card** (#27272a): Interactive surface backgrounds, nested elements within cards.
- **Surface Border** (#3f3f46): Borders, dividers, and subtle separations between elements.
- **Text Primary** (#ffffff): Headlines, values, and primary content.
- **Text Secondary** (#a1a1aa): Supporting text, labels, and secondary information.
- **Text Muted** (#71717a): Timestamps, hints, and tertiary content.

### Named Rules

**The Glow Rule.** Primary buttons and active navigation items emit a subtle glow (box-shadow with electric rose at 30% opacity). This glow intensifies on hover. No other elements glow—it's reserved for actionable power.

**The Earned Color Rule.** Color indicates meaning, not decoration. Electric rose = action/attention. Emerald = success/active. Orange = secondary data. Gray = neutral/inactive. Never use accent colors purely for visual interest.

## Typography

**Display / Body Font:** System UI stack (system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif). Native system fonts ensure instant rendering, familiar reading experience, and zero font-loading latency—critical for a utility app used in quick bursts.

The type hierarchy emphasizes bold weights for headlines and metrics, creating clear visual anchors on dark backgrounds. Tight letter-spacing on large text adds density and power.

### Hierarchy

- **Display** (700, 2.25rem/36px, 1.1 line-height, -0.025em tracking): Page titles and hero stats. Used sparingly for maximum impact.
- **Headline** (700, 1.5rem/24px, 1.2 line-height, -0.025em tracking): Section headers and card titles.
- **Title** (600, 1.125rem/18px, 1.4 line-height): Subsection headers and emphasized labels.
- **Body** (400, 1rem/16px, 1.5 line-height): Primary content, descriptions, and form text.
- **Label** (500, 0.875rem/14px, 1.4 line-height, 0.025em tracking): Form labels, stat labels (often uppercase), timestamps, and metadata.

### Named Rules

**The Stat Hierarchy Rule.** Metric values use display or headline weight at large sizes; their labels use uppercase label style in muted color. The value always dominates visually—users scan numbers, not labels.

## Layout

The layout system prioritizes mobile-first design with a responsive sidebar pattern for desktop.

### Grid & Containers

- **Mobile:** Single column, full-width cards with 16px horizontal padding
- **Desktop:** 256px fixed sidebar, content area max-width 1152px (max-w-6xl), 32px padding
- **Card Grid:** 1 column mobile, 2-4 columns desktop depending on content density

### Spacing Rhythm

Built on a 4px base unit:
- **xs** (4px): Tight internal spacing, icon gaps
- **sm** (8px): Related element spacing, button icon gaps
- **md** (16px): Card padding (mobile), standard gaps between elements
- **lg** (24px): Card padding (desktop), section spacing
- **xl** (32px): Page section separation

### Breakpoints

- **sm:** 640px — Minor adjustments
- **md:** 768px — Sidebar appears, 2-column grids
- **lg:** 1024px — 3-4 column grids, expanded content areas

### Named Rules

**The Breathing Room Rule.** Cards never touch—minimum 16px gap between cards, 24px between sections. Dense data needs generous gutters.

## Elevation & Depth

Dynamis uses a flat design with **tonal layering** rather than traditional drop shadows. Depth is communicated through background color steps from void black through progressively lighter surface grays.

### Shadow Vocabulary

- **inner-glow** (inset 0 1px 0 0 rgba(255, 255, 255, 0.05)): Subtle top highlight on cards, suggesting a light source above. Adds dimension without drop shadows.
- **glow** (0 0 20px -5px rgba(244, 63, 94, 0.3)): Electric rose glow for primary buttons and active states.
- **glow-lg** (0 0 40px -10px rgba(244, 63, 94, 0.4)): Intensified glow for hover states on primary actions.
- **modal-shadow** (0 25px 50px -12px rgba(0, 0, 0, 0.5)): Deep shadow for modals and dialogs floating above the interface.

### Named Rules

**The No Drop Shadow Rule.** Standard cards and containers do not cast drop shadows. Elevation is shown through background tint (surface-raised vs surface-card) and borders. Only modals, toasts, and tooltips—elements that truly float—use shadows.

## Shapes

### Corner Radius Strategy

- **sm (8px):** Buttons, inputs, badges, small interactive elements
- **md (12px):** Cards, modals, larger containers
- **lg (16px):** Hero sections, feature callouts
- **full (9999px):** Pills, circular badges, avatar placeholders

### Borders

Borders use surface-border (#3f3f46) at 1px weight. They define card edges and separate sections within cards. On hover, borders lighten to surface-600 (#52525b) to indicate interactivity.

### Named Rules

**The Consistent Radius Rule.** All cards use 12px radius. All buttons and inputs use 8px radius. Never mix radius values on elements at the same hierarchy level.

## Components

### Buttons

Primary buttons carry the weight of action—electric rose background with white text, glowing softly to draw the eye. They intensify on hover, communicating readiness.

- **Shape:** Rounded corners (8px), no border
- **Color:** Electric rose background, white text; hover lightens to rose-400
- **Padding:** 10px vertical, 20px horizontal (py-2.5 px-5)
- **States:**
  - Hover: Lighter rose (#fb7185), intensified glow
  - Active: Darker rose (#e11d48)
  - Disabled: 50% opacity, no glow, cursor not-allowed
  - Focus: 2px electric rose ring with 2px offset

Secondary buttons recede, using surface colors with borders. Ghost buttons are near-invisible until hovered.

### Cards

The fundamental container for content groups. Dark surface with subtle inner glow and border definition.

- **Shape:** 12px rounded corners, 1px border (surface-800)
- **Color:** Surface-900 background (#18181b), inner-glow shadow
- **Padding:** 16px mobile, 24px desktop
- **States:**
  - Hover (when interactive): Border lightens to surface-700
  - Active (e.g., active program): Border tints with accent color at 50% opacity, background gains 5% accent tint

### Inputs

Form inputs blend into the dark interface but become clearly focused when active.

- **Shape:** 8px rounded corners, 1px border (surface-700)
- **Color:** Surface-900 background, text-primary value, text-muted placeholder
- **Padding:** 10px vertical, 16px horizontal
- **States:**
  - Focus: 2px electric rose ring, border matches ring color
  - Error: Red border and ring (not yet implemented)
  - Disabled: 50% opacity

### Navigation

Desktop sidebar and mobile bottom bar share visual language but adapt to their contexts.

- **Desktop Sidebar:** 256px fixed width, surface-900 background with surface-800 border. Nav items are rounded (8px), with active state showing rose-tinted background and rose text.
- **Mobile Bottom Bar:** Fixed to bottom, surface-900 with top border, icons with labels below. Active state shows electric rose color on icon and text.

### Badges

Small status indicators using tinted backgrounds with matching text.

- **Shape:** Fully rounded (pill), 1px border matching the tint
- **Variants:**
  - Primary: Rose-tinted background (20% opacity), rose-400 text
  - Success: Emerald-tinted, emerald-400 text
  - Warning: Amber-tinted, amber-400 text

### Toasts

Notification messages slide in from the right, providing feedback on actions.

- **Shape:** 8px rounded, surface-850 background with accent-tinted border
- **Animation:** Slide in from right (300ms ease-out), slide out on dismiss
- **Features:** Icon indicating type (success/error/info), optional undo action, dismiss button

### Modals

Dialogs for forms and confirmations, floating above a darkened backdrop.

- **Shape:** 12px rounded, surface-850 background with surface-700 border
- **Backdrop:** Black at 70% opacity with subtle blur
- **Structure:** Sticky header with title and close button, scrollable body, optional footer for actions
- **Animation:** None currently (could add fade/scale)

## Do's and Don'ts

### Do:

- **Do** use electric rose (#f43f5e) exclusively for primary actions and active states
- **Do** maintain the glow effect on primary buttons—it's the signature interaction
- **Do** use uppercase with wide tracking for stat labels (stat-label class)
- **Do** keep card padding consistent: 16px on mobile, 24px on desktop
- **Do** show metric values in bold white, labels in muted uppercase
- **Do** use emerald (#10b981) for success states and positive changes
- **Do** ensure all interactive elements have visible focus rings (2px electric rose)

### Don't:

- **Don't** use accent colors (rose, orange, emerald) for decorative purposes
- **Don't** add drop shadows to cards—use tonal layering and inner-glow only
- **Don't** mix corner radius values at the same hierarchy level
- **Don't** use light backgrounds or bright surface colors—maintain the dark atmosphere
- **Don't** add playful illustrations, mascots, or gamification elements
- **Don't** use thin font weights for headlines—bold (700) or semibold (600) only
- **Don't** forget the subtle border on cards—it defines edges in the dark space
