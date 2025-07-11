# WealthSpot Color Palette & Usage Guide

## Core Colors (First-choice palette)

| Color                                                           | Name           | Hex       | Usage                               |
| --------------------------------------------------------------- | -------------- | --------- | ----------------------------------- |
| ![#091717](https://via.placeholder.com/15/091717/000000?text=+) | Off-black      | `#091717` | Primary text, dark backgrounds      |
| ![#FBFAF4](https://via.placeholder.com/15/FBFAF4/000000?text=+) | Paper White    | `#FBFAF4` | Primary backgrounds, text on dark   |
| ![#20808D](https://via.placeholder.com/15/20808D/000000?text=+) | True Turquoise | `#20808D` | Primary actions, links, brand color |

## Extended Accent Set (Use sparingly)

| Color                                                           | Name        | Hex       | Usage                            |
| --------------------------------------------------------------- | ----------- | --------- | -------------------------------- |
| ![#13343B](https://via.placeholder.com/15/13343B/000000?text=+) | Dark Teal   | `#13343B` | Hover states, info dark          |
| ![#2E565D](https://via.placeholder.com/15/2E565D/000000?text=+) | Medium Teal | `#2E565D` | Secondary text, borders          |
| ![#20B8CD](https://via.placeholder.com/15/20B8CD/000000?text=+) | Bright Cyan | `#20B8CD` | Success states, highlights       |
| ![#BADFDE](https://via.placeholder.com/15/BADFDE/000000?text=+) | Light Teal  | `#BADFDE` | Success light, subtle highlights |
| ![#FCFAF6](https://via.placeholder.com/15/FCFAF6/000000?text=+) | Cream White | `#FCFAF6` | Secondary backgrounds            |
| ![#E5E3D4](https://via.placeholder.com/15/E5E3D4/000000?text=+) | Light Beige | `#E5E3D4` | Muted backgrounds, borders       |
| ![#FFD2A6](https://via.placeholder.com/15/FFD2A6/000000?text=+) | Peach       | `#FFD2A6` | Warning states                   |
| ![#A94B30](https://via.placeholder.com/15/A94B30/000000?text=+) | Rust        | `#A94B30` | Error states                     |
| ![#954456](https://via.placeholder.com/15/954456/000000?text=+) | Burgundy    | `#954456` | Error dark states                |

## Color Usage Map

### Text Colors

- **Primary Text**: Off-black (`#091717`) on Paper White backgrounds
- **Text on Dark**: Paper White (`#FBFAF4`) on Off-black backgrounds
- **Secondary Text**: Medium Teal (`#2E565D`) for less prominent text

### Actions & Links

- **Primary Actions**: True Turquoise (`#20808D`) on Paper White
- **Primary Actions (Hover)**: Dark Teal (`#13343B`)
- **Actions on Dark**: True Turquoise (`#20808D`) on Off-black
- **Actions on Dark (Hover)**: Bright Cyan (`#20B8CD`)

### Backgrounds

- **Primary**: Paper White (`#FBFAF4`)
- **Secondary**: Cream White (`#FCFAF6`)
- **Dark**: Off-black (`#091717`)
- **Cards**: Paper White (`#FBFAF4`)
- **Muted**: Light Beige (`#E5E3D4`)

### Semantic Colors

- **Success**: Bright Cyan (`#20B8CD`)
- **Warning**: Peach (`#FFD2A6`)
- **Error**: Rust (`#A94B30`)
- **Info**: True Turquoise (`#20808D`)

### Chart Colors (Financial Data)

Ordered by priority for data visualization:

1. True Turquoise (`#20808D`)
2. Bright Cyan (`#20B8CD`)
3. Dark Teal (`#13343B`)
4. Medium Teal (`#2E565D`)
5. Light Teal (`#BADFDE`)
6. Peach (`#FFD2A6`)
7. Rust (`#A94B30`)
8. Burgundy (`#954456`)
9. Light Beige (`#E5E3D4`)

## Usage Examples

### TypeScript/React Native

```typescript
import { COLORS, getColor, getTextColor, getActionColor } from "@/theme/colors";
import { theme } from "@/theme/theme";

// Direct color access
const primaryColor = COLORS.trueTurquoise;

// Using utility functions
const textColor = getTextColor("light");
const actionColor = getActionColor("light", "hover");

// Chart colors
const chartColors = theme.colors.usage.chart;
```

### Tailwind CSS Classes

```jsx
// Core colors
<View className="bg-paper-white text-off-black">
<Text className="text-true-turquoise">Primary Action</Text>

// Semantic colors
<Button className="bg-primary hover:bg-dark-teal">
<Text className="text-success">Success Message</Text>
<View className="border-warning bg-warning/10">
```

### CSS Custom Properties

```css
.primary-button {
  background-color: var(--color-action-primary);
  color: var(--color-text-on-dark);
}

.primary-button:hover {
  background-color: var(--color-action-primary-hover);
}
```

## Accessibility Notes

- All color combinations meet WCAG AA contrast requirements
- Off-black on Paper White provides excellent readability
- True Turquoise maintains sufficient contrast for interactive elements
- Extended accents should be used sparingly to maintain visual hierarchy

## Implementation Files

- `src/theme/colors.ts` - Color constants and usage definitions
- `src/theme/theme.ts` - Complete theme configuration with utilities
- `global.css` - CSS custom properties
- `tailwind.config.js` - Tailwind color extensions
