# **FitInNature UI Style Guide**

## 1. Overview
This guide defines the core design tokens and typography foundations for the FitInNature brand. It ensures a consistent visual identity across all components and pages.

---

## 2. Brand Colors

| Variable | Color | Usage |
|-----------|--------|--------|
| `--color-primary` | **#228b4e** | Primary brand color — buttons, highlights, key actions |
| `--color-secondary` | **#48ace0** | Secondary accent — links, hover states, secondary CTAs |
| `--color-accent-1` | **#f7d060** | Bright accent for highlights or attention-grabbing UI |
| `--color-accent-2` | **#66492b** | Earth tone for depth, supporting visuals, or footer |

---

## 3. Neutral Palette

| Variable | Color | Usage |
|-----------|--------|--------|
| `--color-bg-light` | #fafaf8 | Default page background |
| `--color-bg-muted` | #b5cabb | Soft section backgrounds, subtle cards |
| `--color-bg-dark` | #333333 | Footer or dark mode background |
| `--color-border` | #d8e0d5 | Divider lines, input borders |
| `--color-text-dark` | #333333 | Main text on light backgrounds |
| `--color-text-light` | #fafaf8 | Text on dark backgrounds |
| `--color-text-muted` | #5a5a5a | Secondary text, hints |

---

## 4. Semantic & Feedback Colors

| Type | Variable | Color | Usage |
|------|-----------|--------|--------|
| Success | `--color-success` | #2f9e44 | Confirmation, success alerts |
| Error | `--color-error` | #d64545 | Validation errors, destructive actions |
| Warning | `--color-warning` | #e5b100 | Cautionary notifications |
| Info | `--color-info` | #2b8dd8 | Informational highlights |

### Background Variants
| Variable | Color |
|-----------|--------|
| `--color-success-bg` | #e6f4ec |
| `--color-error-bg` | #fbe9e9 |
| `--color-warning-bg` | #fff7e0 |
| `--color-info-bg` | #e9f4fb |

Use these for soft alert backgrounds behind the primary semantic color.

---

## 5. Shadows & Elevation

| Level | Variable | Example Usage |
|--------|-----------|----------------|
| `--shadow-sm` | `0 1px 2px rgba(0, 0, 0, 0.05)` | Subtle cards or input fields |
| `--shadow-md` | `0 2px 4px rgba(0, 0, 0, 0.08)` | Raised containers, modals |
| `--shadow-lg` | `0 4px 8px rgba(0, 0, 0, 0.12)` | Floating UI, navigation bars |

---

## 6. Typography

### Font Families
| Type | Variable | Stack |
|------|-----------|--------|
| Base Text | `--font-base` | `'Inter', 'Helvetica Neue', Arial, sans-serif` |
| Headings | `--font-heading` | `'Poppins', sans-serif` |

---

### Font Sizes
| Element | Variable | Size |
|----------|-----------|------|
| Base | `--font-size-base` | 1rem (16px) |
| H1 | `--font-size-h1` | 3rem (48px) |
| H2 | `--font-size-h2` | 2.5rem (40px) |
| H3 | `--font-size-h3` | 2rem (32px) |
| H4 | `--font-size-h4` | 1.5rem (24px) |
| H5 | `--font-size-h5` | 1.25rem (20px) |
| H6 | `--font-size-h6` | 1rem (16px) |

---

### Line Heights
| Type | Variable | Value |
|-------|-----------|--------|
| Base | `--line-height-base` | 1.6 |
| Headings | `--line-height-heading` | 1.2 |

---

### Font Weights
| Weight | Variable | Value |
|---------|-----------|--------|
| Regular | `--weight-regular` | 400 |
| Medium | `--weight-medium` | 500 |
| Semibold | `--weight-semibold` | 600 |
| Bold | `--weight-bold` | 700 |

---

## 7. Global Text Styles

| Element | Style Summary |
|----------|----------------|
| **Body** | Base font, `--font-base`, color `--color-text`, line height 1.6, antialiased rendering |
| **Headings** | Use `--font-heading`, semibold weight, tighter line height, dark color |
| **Paragraphs (`p`)** | Default bottom margin of `1.25em` |
| **Links (`a`)** | Color `--color-link`, no underline by default; underline on hover |
| **Strong (`<strong>`)** | Uses `--weight-semibold` |
| **Emphasis (`<em>`)** | Italicized |
| **Small Text (`<small>`)** | 0.875rem, muted color |
| **Lists (`ul`, `ol`)** | Left margin of 1.5em; bottom margin 1.25em |
| **Blockquotes** | Left border accent, italic text, muted color |

---

## 8. Accessibility & Readability

- Maintain at least **4.5:1** contrast ratio between text and backgrounds.
- Use heading hierarchy (`h1` → `h6`) semantically, not just visually.
- Limit body text line length to **60–80 characters** for optimal readability.
- Ensure focus states for links and buttons are visible and contrast strongly.

---

## 9. Implementation Notes

- Use these variables in `.scss` files with `var(--variable-name)` syntax.
- All components and layout modules should reference tokens instead of hardcoded values.
- For Bootstrap integration, map theme tokens to `$theme-colors` and `$body-*` variables via `:root` overrides.