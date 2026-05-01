# Design System Strategy: Precision & Velocity

## 1. Overview & Creative North Star
**Creative North Star: "The High-Performance Cockpit"**

This design system moves beyond the "standard dashboard" by treating the interface as a precision instrument. Inspired by high-end automotive telemetry and luxury editorial layouts, the aesthetic prioritizes **Tonal Depth** and **Aerodynamic Flow**. 

Instead of a rigid grid of boxes, we utilize intentional asymmetry and layered glass surfaces to create a sense of velocity and mechanical precision. We avoid the "template" look by rejecting traditional borders in favor of optical separation through light refraction (glassmorphism) and varying surface luminosities.

## 2. Colors & Surface Philosophy
The palette is rooted in the high-contrast environment of a night-drive. We use deep saturations for depth and a surgical application of `primary` red for critical data points.

### The "No-Line" Rule
**Explicit Instruction:** Do not use 1px solid borders for sectioning or layout containment. Boundaries must be defined through:
1.  **Background Color Shifts:** Placing a `surface_container_high` element against a `surface` background.
2.  **Luminous Refraction:** Using semi-transparent glass fills that "lift" the content naturally.

### Surface Hierarchy & Nesting
Treat the UI as a physical stack of frosted glass sheets. Use the `surface_container` tiers to define "Z-axis" importance:
*   **Base Layer:** `surface` (#11131c)
*   **Sectioning:** `surface_container_low` (#191b24) for secondary content.
*   **Primary Interaction Cards:** `surface_container_high` (#282933) with a 60% opacity fill and `backdrop-filter: blur(20px)`.
*   **Floating Modals:** `surface_container_highest` (#32343e).

### The "Glass & Gradient" Rule
To achieve an automotive polish, use subtle linear gradients (135°) on primary CTAs, transitioning from `primary` (#ffb4ac) to `primary_container` (#fe554d). This adds a "metallic" sheen that flat colors lack.

## 3. Typography: Editorial Authority
We utilize a pairing of **Space Grotesk** for high-impact data and **Inter** for technical legibility.

*   **Display & Headlines (Space Grotesk):** Use `display-lg` and `headline-md` for vehicle titles and primary KPIs. The wide apertures of Space Grotesk mirror the modern aesthetic of performance car branding.
*   **Body & Labels (Inter):** Use `body-md` for technical specs and `label-sm` (all-caps with 0.05em tracking) for micro-data.
*   **Typographic Hierarchy:** Leverage the scale to create "Entry Points." A massive `display-sm` price tag next to a tiny `label-md` "ESTIMATED VALUE" creates the intentional asymmetry required for a premium feel.

## 4. Elevation & Depth
In this system, depth is a function of light, not shadows.

*   **Tonal Layering:** Achieve hierarchy by "stacking" tones. A `surface_container_lowest` card placed inside a `surface_container_high` area creates an "etched-in" look, common in luxury dashboard clusters.
*   **The "Ghost Border" Fallback:** If a container requires definition against a complex background, use a "Ghost Border." Apply the `outline_variant` (#5b403d) at **15% opacity**. It should be felt, not seen.
*   **Ambient Shadows:** For floating elements (Modals/Dropdowns), use a shadow color tinted with `surface_tint`.
    *   *Spec:* `0px 24px 48px -12px rgba(17, 19, 28, 0.5)`
*   **Glassmorphism Spec:** For "View Selectors" and "Badges," use `surface_bright` at 40% opacity with a `1px` inner-stroke using `surface_variant` at 20% opacity to simulate a glass edge catch-light.

## 5. Components

### Cards & View Selectors
*   **Standard Card:** No borders. Background: `surface_container_high`. Corner Radius: `xl` (0.75rem). 
*   **Glass Card:** `background: rgba(50, 52, 62, 0.4)`, `backdrop-filter: blur(12px)`.
*   **View Selectors:** Use a "Pill" shape (`full` radius). The active state should be a `surface_bright` glass layer that slides beneath the text, rather than a button that sits on top.

### Buttons & Toggles
*   **Primary Action:** `primary` fill with `on_primary` text. No border. Use `md` (0.375rem) radius for a "technical" feel.
*   **Toggle Switch:** The track should be `surface_container_highest`. The "thumb" (handle) should use `primary_fixed` to indicate high-value interaction. Avoid standard iOS-style greens; stick to the automotive palette.

### Badges & Status
*   **Rejections/Alerts:** Use `error` (#ffb4ab) text on a `error_container` (#93000a) glass background.
*   **Precision Badges:** For vehicle status (e.g., "In Transit"), use `tertiary` (#62d9cc) with a `surface_container_low` background.

### Input Fields
*   **Styling:** Forbid the 4-sided box. Use a "Bottom-Line Only" or a "Subtle Inset" using `surface_container_lowest`. 
*   **Focus State:** Transition the bottom border to `primary` (#ffb4ac) with a subtle outer glow (4px blur).

## 6. Do’s and Don’ts

### Do:
*   **Do** use extreme white space (Spacing `16` or `20`) between major modules to let the glass textures breathe.
*   **Do** use `headline-lg` for numerical data. Numbers are the "hero" of an automotive dashboard.
*   **Do** align elements to a 12-column grid, but allow "Hero" images of vehicles to break the container and bleed into the margins.

### Don't:
*   **Don't** use pure black (#000000). Always use `surface` (#11131c) to maintain tonal depth.
*   **Don't** use 100% opaque dividers. Use vertical spacing (Spacing `8`) or a background color shift to separate list items.
*   **Don't** apply glassmorphism to every element. If everything is glass, nothing is special. Use it only for interactive or "floating" layers.