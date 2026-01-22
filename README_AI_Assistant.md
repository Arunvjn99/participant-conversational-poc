# AI Assistant Integration Guide

## Overview

The Central AI Assistant Search component provides a floating search interface accessible from every dashboard screen. It supports text input, voice input (Web Speech API), and opens either as a top search bar or a right-side panel based on user preference.

## Components

### CentralAiSearch.tsx
Main component that manages three view states:
- **Pill**: Floating button (bottom-right, 48px)
- **Search Bar**: Expanded full-width search at top (max 880px)
- **Panel**: Right-side slide-over chat interface (480px desktop, full-width mobile)

### AiAssistantPanel.tsx
Right-side slide-over panel with:
- Conversation history
- Quick action buttons (Simulate, Save Insight, Copy)
- Voice input support
- Source filtering (All / AI Only / Calculated)
- Download conversation feature

## Hooks

### useAiAssistant.ts
Mock AI service hook with three main functions:
- `getSuggestions(query: string)`: Returns search suggestions
- `queryAssistant(query: string)`: Processes full queries and returns answers
- `explainAnswer(answerId: string)`: Provides extended explanations

**Current Implementation**: Mock functions with deterministic calculations for numeric queries and static text for explanatory queries.

### useKeyboardShortcuts.ts
Handles global keyboard shortcuts:
- `/` - Opens search (when not typing in inputs)
- `Esc` - Closes any open assistant UI

## Integration

### Basic Usage

```tsx
import { CentralAiSearch } from './components/CentralAiSearch';

function Dashboard() {
  const handleSimulate = (data: Record<string, number>) => {
    // Update charts/simulation with data
    console.log('Simulate with:', data);
  };

  const handleApplyInsight = (insight: AIQueryResult) => {
    // Save insight to user's insights list
    console.log('Apply insight:', insight);
  };

  return (
    <div>
      {/* Your dashboard content */}
      <CentralAiSearch 
        onSimulate={handleSimulate}
        onApplyInsight={handleApplyInsight}
      />
    </div>
  );
}
```

### Wiring to Real AI Endpoints

1. **Update `hooks/useAiAssistant.ts`**:

```typescript
// Add environment variables
const AI_API_URL = process.env.REACT_APP_AI_API_URL || 'https://api.example.com/ai';
const AI_API_KEY = process.env.REACT_APP_AI_API_KEY || '';

const queryAssistant = async (query: string): Promise<AIQueryResult> => {
  // Replace mock with real API call
  const response = await fetch(`${AI_API_URL}/query`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${AI_API_KEY}`,
    },
    body: JSON.stringify({ query }),
  });

  if (!response.ok) {
    throw new Error('AI query failed');
  }

  return await response.json();
};
```

2. **Security Considerations**:
   - **Never send PII** (SSN, account numbers, etc.) to LLM endpoints
   - Sanitize user inputs before sending
   - Use deterministic calculations for sensitive numeric queries
   - Implement rate limiting on client side
   - Consider using a proxy endpoint to hide API keys

3. **Example Sanitization**:
```typescript
const sanitizeQuery = (query: string): string => {
  // Remove potential PII patterns
  return query
    .replace(/\d{3}-\d{2}-\d{4}/g, '[SSN]') // SSN pattern
    .replace(/\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}/g, '[CARD]'); // Credit card
};
```

## Design Tokens

All design tokens are defined in `styles/assistant-tokens.ts`:

- **Colors**: Primary (#0A2B6B), Accent (#00B37E), Background gradients
- **Shadows**: Pill hover, panel, dropdown shadows
- **Spacing**: Pill size (48px), panel width (480px desktop), search bar max width (880px)
- **Animations**: Panel slide (280ms), pill hover (200ms)
- **Z-index**: Pill (50), search bar (40), panel (60), dropdown (45)

### Customizing Tokens

To change colors, spacing, or animations, update `assistant-tokens.ts`:

```typescript
export const assistantTokens = {
  colors: {
    primary: '#YOUR_COLOR', // Change primary color
    // ...
  },
  // ...
};
```

## Accessibility Checklist

- ✅ All interactive elements are keyboard accessible
- ✅ Visible focus rings on all focusable elements
- ✅ ARIA labels on buttons and inputs
- ✅ `aria-autocomplete="list"` on search input
- ✅ `role="listbox"` and `role="option"` on suggestions
- ✅ `aria-expanded` and `aria-controls` for dropdowns
- ✅ Screen reader announcements for state changes
- ✅ Keyboard shortcuts documented and discoverable

## Analytics Events

The component emits analytics events (mock implementation uses `window.dataLayer`):

- `ai.open` - When assistant is opened (source: 'pill' | 'shortcut')
- `ai.suggestion_click` - When a suggestion is selected
- `ai.query_sent` - When a query is submitted
- `ai.simulate_called` - When "Simulate" action is clicked
- `ai.insight_saved` - When "Save Insight" is clicked

To integrate with real analytics:

```typescript
// Replace mock implementation in components
if (window && window.gtag) {
  window.gtag('event', 'ai.open', {
    source: 'pill',
    mode: 'panel',
  });
}
```

## Testing

Run tests with:
```bash
npm test -- CentralAiSearch.test.tsx
```

Test coverage includes:
- Rendering pill by default
- Expanding to search bar on click
- Opening with '/' keyboard shortcut
- Showing suggestions on input
- Navigating suggestions with arrow keys
- Opening panel on Enter
- Closing with Escape

## Browser Compatibility

- **Voice Input**: Requires Chrome/Edge (WebKit Speech Recognition API)
- **Fallback**: Voice button shows alert if not supported
- **All other features**: Work in all modern browsers

## Local Storage

The component uses localStorage for:
- `ai_transcripts_v1` - Conversation history
- `ai_search_preference` - User preference ('panel' | 'searchBar')

To clear data:
```javascript
localStorage.removeItem('ai_transcripts_v1');
localStorage.removeItem('ai_search_preference');
```

## Troubleshooting

### Search bar doesn't open with '/'
- Ensure no input/textarea is focused (shortcut is disabled when typing)
- Check that `useKeyboardShortcuts` hook is enabled

### Voice input not working
- Requires Chrome or Edge browser
- Check browser permissions for microphone access
- Fallback alert will show if API is unavailable

### Panel doesn't slide in
- Check CSS animations are enabled
- Verify z-index values don't conflict with other components

### Suggestions don't appear
- Check network tab for API calls (if using real endpoints)
- Verify debounce delay (300ms) isn't too short
- Check console for errors in `getSuggestions`

## Future Enhancements

- [ ] Add support for multiple languages
- [ ] Implement conversation context/memory
- [ ] Add export to PDF option
- [ ] Support for custom AI models per query type
- [ ] Integration with real-time data sources
- [ ] Multi-user conversation sharing

