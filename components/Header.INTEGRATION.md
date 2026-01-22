# Header Component Integration Guide

## Quick Start

### Basic Usage

```tsx
import { Header, NavItem } from './components/Header';

function App() {
  const [activeKey, setActiveKey] = useState('dashboard');

  const navItems: NavItem[] = [
    { key: 'plan', label: 'Plan' },
    { key: 'contribution', label: 'Contribution' },
    { key: 'investments', label: 'Investments' },
    { key: 'review', label: 'Review' },
    { key: 'dashboard', label: 'Dashboard' },
  ];

  return (
    <div>
      <Header
        platformLogo="/logo-retireready.svg"
        clientLogo="/logo-client.svg"
        clientName="ACME Corp Retirement Program"
        showNav={true}
        navItems={navItems}
        activeKey={activeKey}
        onNavChange={(key) => setActiveKey(key)}
      />
      <main className="pt-[72px]">
        {/* Your page content */}
      </main>
    </div>
  );
}
```

## Props Reference

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `platformLogo` | `string` | Yes | - | URL/path to platform logo |
| `clientLogo` | `string` | Yes | - | URL/path to client logo |
| `clientName` | `string` | No | - | Optional subtitle below client logo (11px grey) |
| `showNav` | `boolean` | No | `true` | If `false`, hides navigation completely |
| `navItems` | `NavItem[]` | No | Default items | Array of navigation items |
| `activeKey` | `string` | No | - | Key of currently active nav item |
| `onNavChange` | `(key: string) => void` | No | - | Callback when nav item is clicked |
| `className` | `string` | No | `''` | Additional CSS classes for header |
| `userName` | `string` | No | `'User'` | User's full name for dropdown |
| `userInitials` | `string` | No | `'U'` | User's initials for avatar |
| `logoGap` | `number` | No | `12` | Gap between logos in pixels (8-16px) |
| `onProfileClick` | `() => void` | No | - | Handler for profile menu item |
| `onSettingsClick` | `() => void` | No | - | Handler for settings menu item |
| `onSwitchEmployerClick` | `() => void` | No | - | Handler for switch employer |
| `onLogoutClick` | `() => void` | No | - | Handler for logout |
| `onNotificationClick` | `() => void` | No | - | Handler for notification bell |
| `onHelpClick` | `() => void` | No | - | Handler for help icon |

## Wiring activeKey and onNavChange

### Option 1: State-based (Simple)

```tsx
const [activeKey, setActiveKey] = useState('dashboard');

<Header
  activeKey={activeKey}
  onNavChange={(key) => {
    setActiveKey(key);
    // Add your navigation logic here
  }}
/>
```

### Option 2: React Router Integration

```tsx
import { useNavigate, useLocation } from 'react-router-dom';

function App() {
  const navigate = useNavigate();
  const location = useLocation();
  
  // Extract active key from URL path
  const activeKey = location.pathname.slice(1) || 'dashboard';
  
  const handleNavChange = (key: string) => {
    navigate(`/${key}`);
    // activeKey will update automatically from location
  };

  return (
    <Header
      activeKey={activeKey}
      onNavChange={handleNavChange}
      // ... other props
    />
  );
}
```

### Option 3: Context-based (Global State)

```tsx
// In your context/store
const { currentPage, setCurrentPage } = useAppContext();

<Header
  activeKey={currentPage}
  onNavChange={(key) => {
    setCurrentPage(key);
    // Update global state, trigger side effects, etc.
  }}
/>
```

## Navigation Items Structure

```typescript
interface NavItem {
  key: string;      // Unique identifier (used for activeKey matching)
  label: string;     // Display text
  path?: string;     // Optional path (not used by component, but useful for routing)
}
```

### Default Navigation Items

If `navItems` is not provided, the component uses:

```tsx
[
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'plan', label: 'Plan' },
  { key: 'contribution', label: 'Contribution' },
  { key: 'investments', label: 'Investments' },
  { key: 'review', label: 'Review' },
]
```

## Layout Behavior

### Desktop (≥1024px)
- **Left**: Platform logo + Client logo (with gap)
- **Center**: Navigation menu (horizontally centered)
- **Right**: Notification bell, Help icon, User avatar with dropdown

### Mobile (<1024px)
- **Left**: Platform logo + Client logo (always visible)
- **Center**: Hamburger menu button (when `showNav=true`)
- **Right**: Notification bell, User avatar (Help moves to mobile menu)
- **Mobile Menu**: Bottom sheet/drawer with navigation items

### When showNav=false
- **Left**: Platform logo + Client logo
- **Center**: Blank (no navigation rendered)
- **Right**: Notification bell, Help icon, User avatar

## Styling Details

- **Height**: Fixed 72px
- **Background**: White (#ffffff)
- **Border**: 1px bottom border (#E5E7EB)
- **Shadow**: `0 2px 8px rgba(0,0,0,0.04)`
- **Active Nav**: 2px underline in primary color (#0A2B6B)
- **Hover**: Darker text color on nav items
- **Focus**: Ring with primary color for accessibility

## Accessibility Features

- All interactive elements are keyboard focusable
- Focus states use ring with primary color
- ARIA labels on buttons and menus
- `aria-expanded` on dropdowns
- `aria-current="page"` on active nav items
- Keyboard navigation (Enter/Space to activate)

## Logo Handling

### Logo Paths
- Use absolute paths from public folder: `/logo-retireready.svg`
- Or full URLs: `https://example.com/logo.svg`
- Or relative imports if using bundler: `import logo from './assets/logo.svg'`

### Fallback Behavior
- If platform logo fails to load: Shows "P" icon
- If client logo fails to load: Shows client name in grey box
- Both logos remain visible at all screen sizes

## Mobile Menu Behavior

- Opens as bottom sheet/drawer
- Backdrop blur overlay
- Closes on:
  - Clicking outside
  - Selecting a nav item
  - Clicking close button
- Prevents body scroll when open
- Smooth animations

## Common Patterns

### Conditional Navigation

```tsx
<Header
  showNav={user.isEnrolled} // Hide nav for pre-enrollment users
  activeKey={currentStep}
  onNavChange={handleStepChange}
/>
```

### Dynamic Navigation Items

```tsx
const navItems = useMemo(() => {
  const base = [
    { key: 'dashboard', label: 'Dashboard' },
    { key: 'plan', label: 'Plan' },
  ];
  
  if (user.hasInvestments) {
    base.push({ key: 'investments', label: 'Investments' });
  }
  
  return base;
}, [user.hasInvestments]);
```

### Logo Gap Customization

```tsx
<Header
  logoGap={8}  // Tighter spacing
  // or
  logoGap={16} // Wider spacing
/>
```

## Troubleshooting

### Navigation not centering
- Ensure `showNav={true}` is set
- Check that center nav has `flex-1` class (already included)

### Active state not showing
- Verify `activeKey` matches one of the `navItems[].key` values exactly
- Check for typos or case sensitivity

### Mobile menu not opening
- Ensure `showNav={true}` (menu button only shows when nav is enabled)
- Check z-index conflicts (header is z-50, menu is z-40)

### Logos not displaying
- Verify paths are correct
- Check browser console for 404 errors
- Fallback icons/text will show if images fail to load

## TypeScript Types

```typescript
export interface NavItem {
  key: string;
  label: string;
  path?: string;
}

export interface HeaderProps {
  platformLogo: string;
  clientLogo: string;
  clientName?: string;
  showNav?: boolean;
  navItems?: NavItem[];
  activeKey?: string;
  onNavChange?: (key: string) => void;
  className?: string;
  // ... other props
}
```

