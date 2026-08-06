# DESIGN — Sistema de Sorteio OAB/CAAAM

```yaml
tokens:
  colors:
    brand-navy: "oklch(0.20 0.045 250)"       # Deep navy primary
    brand-navy-dark: "oklch(0.11 0.02 250)"    # Dark mode background navy
    brand-gold: "oklch(0.78 0.08 85)"          # Institutional gold accent
    background-dark: "oklch(0.11 0.02 250)"    # #0B0F14 range
    foreground-light: "oklch(0.97 0.01 240)"   # Near-white text
    muted-foreground: "oklch(0.65 0.02 240)"   # Subtle text
    card-dark: "oklch(0.14 0.025 250 / 80%)"   # Glass card bg
    border-dark: "oklch(0.22 0.02 250 / 80%)"  # Subtle border
    input-dark: "oklch(0.20 0.02 250 / 80%)"   # Input background
    destructive-rose: "oklch(0.704 0.191 22.216)"

  typography:
    font-sans: "Inter (--font-geist-sans)"
    font-mono: "JetBrains Mono (--font-geist-mono)"
    scale: "text-xs, text-sm, text-base, text-2xl, text-3xl"

  spacing:
    radius: "0.75rem (--radius)"
    padding-form: "px-8 md:px-12 lg:px-16"
    gap-fields: "space-y-6"

  components:
    glass-panel: "backdrop-blur-md border-border bg-card shadow-2xl"
    gold-accent-line: "h-1 bg-gradient-to-r from-brand-navy via-brand-gold to-brand-navy"
    button-primary-dark: "bg-gradient-to-r from-[#d4af37] to-[#f3e5ab] text-[#0A2240]"
    button-primary-light: "bg-gradient-to-r from-[#0d2a4a] to-[#164170] text-white"
    input-field: "h-12 border-border focus:border-brand-gold font-mono"
```

## Rationale

- **Palette**: Navy + gold reflects OAB/CAAAM institutional identity. Gold used sparingly as accent — never as a large surface fill.
- **Typography**: Inter for UI clarity; JetBrains Mono for numeric inputs (lining figures).
- **Glass panels**: Semi-transparent cards with backdrop-blur for depth over the event background image.
- **Dark-first**: Default theme is dark (`defaultTheme="dark"`) — the primary design surface is the navy-dark background.

## Layout: Configuration Screen (Desktop)

Split-screen login-style layout on `lg+` breakpoints:
- **Left panel (~45%)**: Full-height institutional branding — large logo, institution name, event context. Dark navy background with subtle geometric pattern. No heavy gradients or generic glow.
- **Right panel (~55%)**: Form fields directly on the dark background (no card wrapper on desktop). Vertically centered, generous lateral padding.
- **Mobile**: Stacks vertically — branding top, form below.
