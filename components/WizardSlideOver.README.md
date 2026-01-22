# WizardSlideOver Component

A reusable multi-step wizard component implemented as a slide-over panel (right-side) with full keyboard support, auto-save, and accessibility features.

## Features

- ✅ Slide-over panel from right (720px desktop, full-screen mobile)
- ✅ Semi-opaque backdrop with blur
- ✅ Focus trap (keyboard focus stays inside)
- ✅ Keyboard navigation (ESC, Enter, Arrow keys)
- ✅ 6-step wizard with progress bar
- ✅ Auto-save to localStorage
- ✅ Step-level validation
- ✅ AI suggestion integration
- ✅ Unsaved changes confirmation
- ✅ Full accessibility support
- ✅ Mobile responsive

## Basic Usage

```tsx
import { WizardSlideOver, WizardData } from './components/WizardSlideOver';

function MyComponent() {
  const [isOpen, setIsOpen] = useState(false);
  const [draftData, setDraftData] = useState<Partial<WizardData>>({});

  const handleComplete = (data: WizardData) => {
    console.log('Wizard completed:', data);
    // Send to API, update state, etc.
    setIsOpen(false);
  };

  const handleClose = async () => {
    setIsOpen(false);
  };

  return (
    <>
      <button onClick={() => setIsOpen(true)}>
        Open Wizard
      </button>

      <WizardSlideOver
        isOpen={isOpen}
        onClose={handleClose}
        initialData={draftData}
        onComplete={handleComplete}
      />
    </>
  );
}
```

## Props

| Prop | Type | Required | Description |
|------|------|----------|-------------|
| `isOpen` | `boolean` | Yes | Controls visibility of the wizard |
| `onClose` | `() => Promise<void> \| void` | Yes | Called when wizard is closed |
| `initialData` | `Partial<WizardData>` | No | Initial form data (also loads from localStorage) |
| `onComplete` | `(data: WizardData) => void` | Yes | Called when wizard is completed |

## WizardData Interface

```typescript
interface WizardData {
  currentAge?: number;
  retirementAge?: number;
  salary?: number;
  savings?: number;
  contributionPct?: number;
  riskProfile?: string;
}
```

## Auto-save

The wizard automatically saves draft data to `localStorage` under the key `wizard_draft` whenever:
- Form data changes
- User navigates between steps

The draft includes:
- All form data
- Current step number (`_step`)
- Timestamp (`_timestamp`)

To load a draft:
```tsx
useEffect(() => {
  const draft = localStorage.getItem('wizard_draft');
  if (draft) {
    const parsed = JSON.parse(draft);
    const { _step, _timestamp, ...draftData } = parsed;
    setDraftData(draftData);
  }
}, []);
```

## Keyboard Shortcuts

- **ESC**: Close wizard (prompts if unsaved changes)
- **Ctrl/Cmd + Enter**: Advance to next step
- **Ctrl/Cmd + Left Arrow**: Go to previous step
- **Ctrl/Cmd + Right Arrow**: Go to next step
- **Tab**: Navigate between focusable elements (trapped within wizard)

## Validation

Step-level validation is implemented:
- **Step 1**: Current age must be between 18-100
- **Step 2**: Retirement age must be between 50-100 and greater than current age

Errors are displayed inline below the input fields.

## AI Suggestions

The wizard includes an "Use AI to suggest" button on steps 1 and 2. This calls the `suggestWithAI()` function which:
- Simulates an API call (1.5s delay)
- Returns suggested values based on current data
- Updates the form automatically

To customize AI suggestions, modify the `suggestWithAI` function in the component.

## Unsaved Changes Confirmation

When closing the wizard with unsaved changes, a confirmation dialog appears with options:
- **Save & Exit**: Saves draft and closes
- **Discard**: Discards changes and closes
- **Cancel**: Returns to wizard

## Mobile Behavior

On screens < 768px:
- Wizard becomes full-screen
- Bottom action bar is sticky
- Close button in header

## Accessibility

- Full ARIA support (`role="dialog"`, `aria-modal`, `aria-labelledby`, `aria-describedby`)
- Keyboard navigation
- Focus management
- Screen reader friendly
- Visible focus indicators

## Styling

The component uses:
- Primary color: `#0A2B6B`
- Accent color: `#00B37E`
- Glassmorphism effect (backdrop blur)
- Gradient header
- Rounded input corners
- Smooth animations (300ms)

## Testing

See `tests/WizardSlideOver.test.tsx` for comprehensive test examples covering:
- Open/close behavior
- Step navigation
- Form inputs
- Validation
- Auto-save
- Keyboard navigation
- Mobile responsiveness

Run tests with:
```bash
npm test -- WizardSlideOver.test.tsx
```

## Customization

To add more steps or customize step content, modify the step rendering logic in the component's JSX section (around line 300+).

## Integration Example

See `views/PreEnrollment.tsx` for a complete integration example showing:
- Loading draft from localStorage
- Opening wizard from a button
- Handling completion
- Stubbing API calls

