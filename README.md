# LeadPilot CRM Landing Page

Landing page for **LeadPilot CRM**, built from the system architecture guide (`leadpilot-guide.html`) using the Hallmark design system (`Coral` theme, `modern-minimal` genre, `Narrative Workflow` shape).

## Files

- `index.html` — Page markup with floating-pill nav, Settled Coral desk hero (`LeadPilot turn` / `Manual inbox`), WhatsApp guardrail rows, 4-stage Pinned workflow, Coral board deployment/billing switcher, workspace request & CLI workbench, and mast footer.
- `tokens.css` — Coral theme OKLCH palette, typography (`General Sans` + `Geist Mono`), spacing, and surface tokens.
- `base.css` — Reset, accessibility, container grid, and `data-slot` rules.
- `styles.css` — Page layout and Coral cotton-stationery / board styling.
- `app.js` — Accessible tablists, interactive workflow stage inspector, clipboard copy, and form validation.
- `cotton.svg`, `felt.svg` — Generated SVG paper and desk textures.

## Preview locally

Open `index.html` directly or serve the folder with any static server:

```sh
npx serve .
```

## Replacing product slots & wiring the form

- **Product screenshots:** Call `window.hallmarkSlots({ hero: 'path/to/hero.png', workflow: 'path/to/workflow.png' })` or drop `<img>` elements directly inside `[data-slot="hero"]` and `[data-slot="workflow"]`.
- **Workspace form:** Set `data-endpoint="https://your-api/..."` on `<form class="signup" data-endpoint="">` in `index.html` to connect trial requests to your backend.
