# Hero Readiness Panel Documentation

## Overview

The Hero Readiness Panel is a premium, production-ready component that displays retirement readiness metrics with animated visualizations, interactive elements, and full accessibility support.

## Quick Start

```tsx
import { HeroReadinessPanel } from '../components/HeroReadinessPanel';

function Dashboard() {
  return (
    <HeroReadinessPanel
      projectedBalance={1250000}
      monthlyIncome={4200}
      replacementRate={59}
      readinessScore={72}
      goalProgressPct={72}
      variant="ontrack"
      onSimulateClick={() => openSimulator()}
      onDownloadClick={() => downloadSummary()}
    />
  );
}
```

## Component Props

### HeroReadinessPanel

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `projectedBalance` | `number` | `1250000` | Projected balance at retirement |
| `monthlyIncome` | `number` | `4200` | Projected monthly income in retirement |
| `replacementRate` | `number` | `59` | Income replacement rate percentage |
| `readinessScore` | `number` | `72` | Readiness score (0-100) |
| `goalProgressPct` | `number` | `72` | Goal progress percentage (0-100) |
| `variant` | `'ontrack' \| 'attention' \| 'atrisk'` | `'ontrack'` | Visual variant for donut and styling |
| `onSimulateClick` | `() => void` | - | Callback when Simulate button is clicked |
| `onDownloadClick` | `() => void` | - | Callback when Download button is clicked |
| `className` | `string` | `''` | Additional CSS classes |

## Design Tokens

### Colors

```typescript
// Primary colors
primary: '#0A2B6B'
accent: '#00B37E'
warning: '#F59E0B'
danger: '#EF4444'

// Gradient
gradientStart: 'rgba(233, 243, 255, 0.65)'
gradientEnd: 'rgba(240, 255, 250, 0.55)'
```

### Variant Colors

- **OnTrack**: Blue → Teal gradient (`#0A2B6B` → `#00B37E`)
- **Attention**: Amber gradient (`#F59E0B` → `#F97316`)
- **AtRisk**: Red gradient (`#EF4444` → `#DC2626`)

### Spacing

- Card padding: `2rem` (p-8)
- Card gap: `1.5rem` (gap-6)
- Section gap: `2rem` (gap-8)

### Border Radius

- Card: `0.75rem` (rounded-xl, 12px)
- Button: `0.5rem` (rounded-lg, 8px)
- Progress: `9999px` (rounded-full)

### Shadows

- Card: `0 14px 36px rgba(11, 88, 255, 0.06)`
- Card Hover: `0 20px 48px rgba(11, 88, 255, 0.08)`
- CTA Glow: `0 8px 24px rgba(11, 88, 255, 0.12)`

## CSS Snippets

Copy/paste ready CSS from `styles/hero-snippets.css`:

```css
/* Hero Card Gradient Background */
.hero-gradient {
  background: linear-gradient(135deg, rgba(233, 243, 255, 0.65), rgba(240, 255, 250, 0.55));
  backdrop-filter: blur(8px);
}

/* Hero Card Shadow */
.hero-shadow {
  box-shadow: 0 14px 36px rgba(11, 88, 255, 0.06);
}

/* CTA Button Glow on Focus */
.cta-glow:focus {
  box-shadow: 0 8px 24px rgba(11, 88, 255, 0.12);
  outline: none;
}
```

## Component Variants

### OnTrack (Default)
- Readiness score: 70-100
- Green/blue gradient donut
- Positive replacement rate styling

### Needs Attention
- Readiness score: 40-69
- Amber gradient donut
- Warning styling for replacement rate

### At Risk
- Readiness score: 0-39
- Red gradient donut
- Negative replacement rate styling

## Accessibility

### ARIA Attributes

- Donut: `role="img"` with `aria-label="Readiness: 72 out of 100"`
- Progress bar: `role="progressbar"` with `aria-valuenow`, `aria-valuemin`, `aria-valuemax`
- Buttons: `aria-label` for screen readers
- Screen reader text: `.sr-only` class for additional context

### Keyboard Navigation

- All interactive elements are keyboard focusable
- Focus rings visible on all buttons (Tailwind `focus:ring-2`)
- Tab order: Donut → Metrics → Progress → CTA buttons
- Enter/Space activates buttons

### Color Contrast

- Text meets WCAG AA standards
- Donut gradients have sufficient contrast
- Focus indicators are clearly visible

## Micro-Interactions

### Hover States

- **Metric Tiles**: Slight lift (`translateY(-2px)`) with shadow increase
- **CTA Buttons**: Background color darkens, shadow increases
- **Progress Bar**: Tooltip appears on hover showing "X% of goal achieved"

### Focus States

- **Buttons**: Visible ring with primary color, 2px offset
- **Progress Bar**: Keyboard focus shows tooltip

### Animations

- **Donut**: Smooth stroke animation (1.5s ease-out) when value changes
- **Progress Bar**: Width transition (1s ease-out) when percent changes
- **Numbers**: Animated counting effect in DonutReadiness component

## Integration with Hooks

### Using usePerformance Hook

```tsx
import { usePerformance } from '../hooks/usePerformance';

function Dashboard() {
  const { data, loading, error } = usePerformance(userId);

  if (loading) return <Loading />;
  if (error) return <Error />;

  return (
    <HeroReadinessPanel
      projectedBalance={data.projectedBalance}
      monthlyIncome={data.monthlyIncome}
      replacementRate={data.replacementRate}
      readinessScore={data.readinessScore}
      goalProgressPct={data.goalProgressPct}
    />
  );
}
```

### Using useSimulation Hook

```tsx
import { useSimulation } from '../hooks/useSimulation';

function Simulator() {
  const { simulate, loading, result } = useSimulation();

  const handleSimulate = async () => {
    const result = await simulate({
      currentAge: 30,
      retirementAge: 65,
      contributionPct: 6,
      allocationMix: 'Balanced',
      currentSalary: 85000,
      existingSavings: 15000,
    });
    console.log('Projected balance:', result.projectedBalance);
  };
}
```

## Replacing Mock Hooks with Real APIs

### usePerformance Hook

Replace in `hooks/usePerformance.ts`:

```typescript
// Replace this:
const mockData: PerformanceData = { ... };

// With this:
const response = await fetch(`/api/performance/${userId}`);
const data = await response.json();
```

### useSimulation Hook

Replace in `hooks/useSimulation.ts`:

```typescript
// Replace the calculation logic with:
const response = await fetch('/api/simulate', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(input),
});
const result = await response.json();
```

## Storybook

### Running Storybook

```bash
npm run storybook
```

### Available Stories

- **OnTrack**: Default variant with good metrics
- **NeedsAttention**: Warning state
- **AtRisk**: Critical state
- **HighPerformance**: Excellent metrics
- **LowPerformance**: Poor metrics

### Story Controls

All props are controllable via Storybook controls:
- `readinessScore`: Range slider (0-100)
- `goalProgressPct`: Range slider (0-100)
- `projectedBalance`: Number input
- `monthlyIncome`: Number input
- `replacementRate`: Number input
- `variant`: Select dropdown

## Testing

### Running Tests

```bash
npm test -- HeroReadinessPanel.test.tsx
```

### Test Coverage

- Component rendering with all props
- Accessibility attributes (ARIA labels, roles)
- Button click handlers
- Variant rendering
- Keyboard navigation
- Donut animation
- Progress bar tooltip

### Writing Additional Tests

```typescript
import { render, screen } from '@testing-library/react';
import { HeroReadinessPanel } from '../components/HeroReadinessPanel';

test('renders custom variant', () => {
  render(<HeroReadinessPanel variant="atrisk" readinessScore={30} />);
  expect(screen.getByRole('img')).toHaveAttribute('aria-label', 'Readiness: 30 out of 100');
});
```

## Export Assets

### Hero Illustration

The `HeroIllustration` component provides:
- **React Component**: Inline SVG React component
- **Optimized SVG String**: Available in component comments for designers

To export as PNG:
1. Copy SVG string from component comments
2. Use design tool (Figma, Sketch) or online converter
3. Export at 2x resolution for retina displays

### Recommended Export Sizes

- **Hero Background**: 400x400px (2x: 800x800px)
- **Donut**: 140x140px (2x: 280x280px)
- **Icons**: 24x24px (2x: 48x48px)

## Animation Notes

### Donut Animation

- Duration: 1.5 seconds
- Easing: `cubic-bezier(0.4, 0, 0.2, 1)`
- Trigger: On mount and when `value` prop changes
- Implementation: CSS `transition` on `stroke-dashoffset`

### Progress Bar Animation

- Duration: 1 second
- Easing: `cubic-bezier(0.4, 0, 0.2, 1)`
- Trigger: When `percent` prop changes
- Implementation: CSS `transition` on `width`

### Number Counting

- Duration: 1.5 seconds
- Steps: 60 frames
- Implementation: JavaScript interval with state updates

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Performance Considerations

- Donut SVG is lightweight (< 1KB)
- Animations use CSS transitions (GPU accelerated)
- No external image dependencies
- Minimal re-renders (memoization recommended for parent components)

## Troubleshooting

### Donut not animating
- Check that `value` prop is changing
- Verify CSS transitions are not disabled
- Check browser console for errors

### Progress bar tooltip not showing
- Ensure hover events are not blocked
- Check z-index conflicts
- Verify tooltip positioning

### Colors not matching design
- Import and use tokens from `styles/hero-tokens.ts`
- Check Tailwind config for custom colors
- Verify variant prop is set correctly

## License

Proprietary - Internal use only

