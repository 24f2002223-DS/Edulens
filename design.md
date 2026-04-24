# EduLens – Design Document

## Overview

EduLens is a classroom intelligence dashboard for teachers to evaluate, track, and analyse student performance across five cognitive and behavioural dimensions. The interface is a single-page application with a persistent sidebar and five main views.

---

## Design Aesthetic

**Theme:** Dark, data-dense, analytical — inspired by developer tooling and monitoring dashboards.

**Tone:** Professional and information-forward. The design prioritises scanability and data clarity over decoration. It feels like a product built for educators who want signal, not noise.

**Memorable element:** The use of JetBrains Mono for all numeric values — scores, averages, roll numbers — creates a strong visual contrast with the sans-serif body text, reinforcing the sense that data is precise and trustworthy.

---

## Typography

| Role | Font | Weight(s) | Notes |
|---|---|---|---|
| UI / Body | Space Grotesk | 300, 400, 500, 600, 700 | All general text, labels, nav |
| Data / Numbers | JetBrains Mono | 400, 600 | Scores, stat numbers, averages |

Both fonts are loaded via Google Fonts. Space Grotesk provides clean, slightly geometric character with more personality than Inter or Roboto. JetBrains Mono anchors numeric data in a monospace grid, making comparisons easier to read at a glance.

---

## Colour Palette

All colours are defined as CSS custom properties on `:root`.

| Variable | Hex | Usage |
|---|---|---|
| `--bg` | `#0d0d1a` | Page background |
| `--surface` | `#13132a` | Cards, sidebar |
| `--surface2` | `#1a1a3a` | Inset elements, insight rows, bar tracks |
| `--accent` | `#e94560` | Primary brand colour, active states, CTAs |
| `--accent2` | `#7c3aed` | Secondary accent (avatar bg, class avg stat) |
| `--green` | `#10b981` | "Strong" performance label |
| `--yellow` | `#f59e0b` | "Weak" performance label |
| `--red` | `#ef4444` | "Needs Attention" label |
| `--blue` | `#3b82f6` | "Moderate" performance label |
| `--text` | `#e2e8f0` | Primary text |
| `--muted` | `#64748b` | Secondary / de-emphasised text |
| `--border` | `rgba(255,255,255,0.06)` | Subtle card and divider borders |

### Performance Label Colour System

A consistent four-tier colour system maps score ranges to both badge colours and progress bar fills across every view:

| Label | Score Range | Colour |
|---|---|---|
| Strong | ≥ 3.5 | `#10b981` (green) |
| Moderate | ≥ 2.5 | `#3b82f6` (blue) |
| Weak | ≥ 1.5 | `#f59e0b` (amber) |
| Needs Attention | < 1.5 | `#ef4444` (red) |

---

## Layout

### Shell

```
┌──────────────────────────────────────────────────────┐
│  Sidebar (220px fixed) │  Main content (flex: 1)      │
│                        │  overflow-y: auto             │
│  Logo                  │                               │
│  Nav items             │  Page content (28px 32px pad) │
│  Teacher info footer   │                               │
└──────────────────────────────────────────────────────┘
```

- Full-viewport height (`100vh`), no page scroll on the sidebar.
- Main area scrolls independently.
- Pages are toggled via `display: none / block` — only one `.page.active` is visible at a time.

### Grid System

- **Stats row:** `grid-template-columns: repeat(4, 1fr)` — four equal-width stat cards.
- **Two-column grid (`.grid-2`):** `1fr 1fr` with `20px` gap. Used on Dashboard and Analytics views.
- **Students grid:** `repeat(3, 1fr)` — three student cards per row.

---

## Components

### Sidebar & Navigation

- Width: `220px`, background: `--surface`, right border: `1px solid --border`.
- Nav items have `10px 12px` padding, `8px` border radius, `0.2s` transition.
- Active state: `rgba(233,69,96,0.12)` background with `--accent` text colour.
- Hover state: `--surface2` background.
- Teacher info is pinned to the bottom with a top border separator.

### Cards

All cards share: `background: --surface`, `border: 1px solid --border`, `border-radius: 12px`, `padding: 20px`. Card titles use uppercase, `0.5px` letter spacing, `--muted` colour, and `13px` size to act as section labels without competing with content.

### Stat Cards

Large numeric value in JetBrains Mono at `28px / 700` weight. Each stat's number is coloured semantically (accent, purple, green, red) to convey health at a glance.

### Score Bars

A labeled horizontal progress component used in Dashboard, Analytics, and Student Profile:
- Header row: dimension name + icon (left), score value + badge (right).
- Track: `8px` tall, `--surface2` background, `4px` border radius.
- Fill: colour matches the performance label; animated with `cubic-bezier(0.4, 0, 0.2, 1)` over `0.8s`.

### Badges

Pill-shaped inline labels with `20px` border radius. Four variants — `strong`, `moderate`, `weak`, `needs` — each with a translucent tinted background and matching text colour. Used wherever a classification label appears.

### Student Table

Clean, borderless-feel table using only bottom borders on cells. Column headers in uppercase muted text. Row hover adds a very subtle `rgba(255,255,255,0.02)` background. Avatars are `30px` circular coloured divs with the student's initial.

### Gauge Circles

Used in the Students grid cards: `72px` circles with a `3px` coloured border. Score displayed in JetBrains Mono at `18px`. Colour is determined by the performance label of that dimension. Designed for quick multi-dimension comparison in a compact space.

### Insight Rows

Left-bordered (`3px solid --accent`) rows with an icon and muted description text. Used in the Dashboard to surface actionable classroom-level observations.

### Tip Cards

Similar structure to insight rows but with dynamic left-border colour (matches the performance label colour) and a bold uppercase dimension name. Used in Student Profile for strengths and improvement areas.

### Tabs

Pill-container tab switcher: a `--surface` background container with `4px` padding holds individual tab items. Active tab gets `--accent` background with white text. Used in Student Profile to switch between students.

### Likert Buttons

Used in the Evaluate form. Flex row of four equal-width buttons: `Poor / Average / Good / Excellent`. Default state is borderline/muted. Hover adds accent border and text colour. Selected state fills with `--accent` background.

### Submit Button

Full-weight CTA: `--accent` fill, white text, `8px` border radius, `12px 28px` padding. Opacity drops to `0.9` on hover.

---

## Pages

### Dashboard

Entry view. Shows:
- Four top-level stats (students evaluated, class average, strong performers, needs attention).
- Two-column grid: class dimension averages (score bars) + actionable insights (insight rows).
- Full-width student overview table with per-dimension badge labels.

### Class Analytics

Shows:
- Full-width dimension score distribution — each dimension has a large bar plus per-student micro-bars beneath it.
- Student comparison table with numeric scores per dimension and an overall average.

### Students

A `3-column` card grid. Each card shows the student's name, roll number, a row of six gauge circles (one per dimension), and an overall badge. Cards are clickable and navigate to the Student Profile view.

### Evaluate

A form for submitting a teacher evaluation. A student dropdown selector sits above ten Likert-scale question cards (two per dimension). Questions are grouped by dimension using a small uppercase coloured label. Submitting shows a success banner for 3 seconds.

### Student Profile

Tabbed view with one tab per student. Each profile shows:
- A profile header (avatar, name, roll, grade, overall badge).
- Two-column grid: dimension score bars (left) + strengths/improvement tip cards (right).

---

## Interactions & Behaviour

- **Navigation:** Clicking a nav item calls `showPage(id)`, which removes `.active` from all pages/nav items and applies it to the target. Some pages trigger render functions (`renderAnalytics`, `renderStudents`, `renderEvalForm`, `renderProfile`) on navigation.
- **Eval form state:** Answer selections are stored in the `evalAnswers` object. Submitting validates all questions are answered before showing the success message.
- **Profile tabs:** Clicking a tab calls `switchProfileTab(el, key)` which removes `.active` from all tabs, adds it to the clicked one, and re-renders the profile for the selected student key.
- **Score bars:** The fill `width` is set inline via JS. The CSS transition (`0.8s`) means bars animate in when first painted.

---

## Scrollbar Styling

Custom thin scrollbar (`6px`) with `--bg` track and `--surface2` thumb, applied globally via `::-webkit-scrollbar`.

---

## Design Critique & Recommendations

The current design is functional and readable. The following areas could be strengthened in future iterations:

**Fonts:** Space Grotesk is used here but flagged in the design skill as overused. A more distinctive display font for headings (e.g. Syne, Instrument Serif for contrast, or Satoshi) would give EduLens a stronger visual identity.

**Animations:** The score bars animate on width, but only on initial render. Triggering re-animation on page entry (e.g. via a CSS class added after a brief timeout) would make the transitions more impactful.

**Empty states:** The profile strengths/improvements sections conditionally render — but if a student has no weak areas, the right column is empty. An explicit "All dimensions performing well" state would improve polish.

**Radar chart:** The CSS comment references a radar chart (`/* ── Radar Chart (CSS) ── */`) and the `.radar-wrap` / `.radar-svg` styles exist, but no radar chart is rendered in any page. This appears to be a placeholder for a future SVG-based spider chart.

**Mobile:** The layout is desktop-only (`220px` fixed sidebar, `repeat(4, 1fr)` stats, `repeat(3, 1fr)` student grid). Responsive breakpoints would be needed for tablet/mobile use.
