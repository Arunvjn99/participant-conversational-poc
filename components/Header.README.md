# Header Component Documentation

## Overview
A reusable dual-brand SaaS header component for the Retirement Readiness Portal. Features platform branding (RetireReady) on the left, client branding in the center, and navigation/user actions on the right.

## Features
- ✅ Fixed 72px height header
- ✅ Three-zone layout (Platform | Client | Navigation)
- ✅ Fully responsive with mobile hamburger menu
- ✅ Active navigation state with underline indicator
- ✅ User dropdown menu with profile, settings, switch employer, and logout
- ✅ Notification bell and help icons
- ✅ Modern SaaS aesthetic matching Betterment/Empower/Stripe style

## Props

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `platformLogo` | `string` | Yes | - | URL/path to RetireReady platform logo |
| `clientLogo` | `string` | Yes | - | URL/path to client company logo |
| `clientName` | `string` | No | - | Optional client subtext (e.g., "ACME Corp Retirement Program") |
| `activeNav` | `NavItem` | Yes | - | Currently active navigation item |
| `onNavChange` | `(value: NavItem) => void` | Yes | - | Callback when navigation item is clicked |
| `userName` | `string` | No | `'User'` | User's full name for dropdown |
| `userInitials` | `string` | No | `'U'` | User's initials for avatar |
| `onProfileClick` | `() => void` | No | - | Handler for profile menu item |
| `onSettingsClick` | `() => void` | No | - | Handler for settings menu item |
| `onSwitchEmployerClick` | `() => void` | No | - | Handler for switch employer menu item |
| `onLogoutClick` | `() => void` | No | - | Handler for logout menu item |
| `onNotificationClick` | `() => void` | No | - | Handler for notification bell click |
| `onHelpClick` | `() => void` | No | - | Handler for help icon click |

## NavItem Type
```typescript
type NavItem = 'plan' | 'contribution' | 'investments' | 'review' | 'dashboard';
```

## Basic Usage

```tsx
import { Header, NavItem } from './components/Header';

function App() {
  const [activeNav, setActiveNav] = useState<NavItem>('dashboard');

  return (
    <div>
      <Header
        platformLogo="/logo-retireready.svg"
        clientLogo="/logo-client.svg"
        clientName="ACME Corp Retirement Program"
        activeNav={activeNav}
        onNavChange={setActiveNav}
        userName="John Doe"
        userInitials="JD"
        onLogoutClick={() => console.log('Logout')}
      />
      <main className="pt-[72px]">
        {/* Your page content */}
      </main>
    </div>
  );
}
```

## Integration with Existing App

To integrate with your existing `App.tsx`, you'll need to:

1. Import the Header component
2. Map your `AppStep` enum to `NavItem` type
3. Add the Header to your render, excluding auth flows
4. Add `pt-[72px]` padding to your main content area

Example mapping:
```tsx
const stepToNav: Record<AppStep, NavItem | null> = {
  [AppStep.PLAN_SELECTION]: 'plan',
  [AppStep.CONTRIBUTION]: 'contribution',
  [AppStep.INVESTMENTS]: 'investments',
  [AppStep.REVIEW]: 'review',
  [AppStep.DASHBOARD_POST]: 'dashboard',
  // ... other steps map to null
};
```

## Responsive Behavior

- **Desktop (≥1024px)**: Full navigation items visible, help icon visible
- **Tablet/Mobile (<1024px)**: Navigation collapses into hamburger menu, help icon hidden (available in mobile menu)

Both logos remain visible at all screen sizes.

## Styling

The component uses Tailwind CSS classes and matches your existing design system:
- Primary color: `#0A2B6B`
- Border color: `#E5E7EB`
- Font: Uses your existing font stack (Open Sans, Montserrat)
- Shadows: Modern subtle shadows for dropdowns

## Notes

- The header is fixed at the top, so ensure your main content has `pt-[72px]` padding
- The user dropdown closes when clicking outside (handled automatically)
- Mobile menu closes when a navigation item is selected
- All icons are from `lucide-react` (already in your dependencies)

