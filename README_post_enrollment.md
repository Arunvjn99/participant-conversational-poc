# Post-Enrollment Dashboard

## Overview

The Post-Enrollment Dashboard is a comprehensive, marketing-grade UI for enrolled users to view and manage their retirement planning. It includes 17+ interactive widgets, AI-powered insights, and deterministic retirement projections.

## Recent Updates

### Layout Reorganization (Latest)
- **Grid-based layout** with 12-column system
- **Hero Panel**: Full width (`col-span-12`)
- **Plan Cards**: Full width horizontal scroll (`col-span-12`)
- **Main Content Row**: ReturnChart (`col-span-8`) + RetirementSimulatorCard (`col-span-4`)
- **Learning & Transactions**: LearningCards (`col-span-8`) + RecentTransactions (`col-span-4`)
- **Secondary Row**: RiskMeter, ContributionHealth, GoalProgress (each `col-span-4`)
- **Floating AI Advisor**: Absolutely positioned bottom-right (no grid span)

### Component Updates
- **Card Component**: Now accepts `colSpan` prop (1-12) for grid integration
- **ReturnChart**: Constrained container with `min-h-[300px] max-h-[380px]`, fixed chart height 260px, toggles aligned top-right
- **RetirementSimulatorCard**: Updated layout with:
  - Header block (title + subtitle)
  - KPI row (two metric tiles horizontally)
  - Centered donut chart (fixed size `w-[180px] h-[180px]`)
  - Contribution Rate slider (full width with label and numeric value)
  - Button row (Recalculate primary, Save Scenario outline)
  - `aria-live="polite"` region for dynamic projection updates
- **RecentTransactions**: New component for displaying recent transactions (`col-span-4`), shows up to 4 transactions
- **PlanCards**: Updated to use `col-span-12` with horizontal scroll (`flex gap-4 overflow-x-auto pb-2`)
- **All Components**: Wrapped with appropriate `col-span-*` classes for grid layout

### Sample Data Updates
- Added 4 plans (was 2): Traditional 401(k), Roth 401(k), HSA, 457(b)
- Added 7 transactions (was 5): Includes contributions, matches, dividends, gains, fees
- Added `matchPct` and `tag` fields to plans
- Added `description` field to transactions
- Added `contributionPct` to user object

### API Updates
- Added `getDashboard()` alias for `getDashboardData()`
- Added `simulateScenario()` alias for `simulateRetirement()`
- Both functions use client-side mocks with sample data

## File Structure

```
views/
  PostEnrollmentDashboard.tsx          # Main dashboard view

components/dashboard/
  HeroPanel.tsx                         # Hero section with readiness score
  PlanCards.tsx                         # Horizontal scrollable plan cards (col-span-12)
  RetirementSimulatorCard.tsx           # Retirement goal simulator (col-span-4)
  ReturnChart.tsx                       # Rate of return chart with time toggles (col-span-8)
  RecentTransactions.tsx                # Recent transactions widget (col-span-4)
  TransactionsList.tsx                  # Legacy transactions widget (deprecated)
  LearningCards.tsx                     # Learning resources rail (col-span-8)
  RiskMeter.tsx                          # Risk level gauge
  ContributionHealth.tsx                 # Contribution health and peer compare
  GoalProgress.tsx                       # Replacement rate progress
  TaxHelper.tsx                          # Tax strategy helper
  FeeAnalyzer.tsx                        # Fee analysis summary
  DriftDetector.tsx                      # Allocation drift widget
  EmergencySavings.tsx                   # Emergency fund indicator
  BeneficiaryStatus.tsx                  # Beneficiary quick status
  AIDigest.tsx                           # "What changed this month?" summary
  AiAdvisorPanel.tsx                    # Floating AI advisor hub

components/ui/
  Card.tsx                               # Reusable card component (accepts colSpan prop)
  Button.tsx                             # Button component with variants
  MetricTile.tsx                         # Metric display tile
  DonutChart.tsx                         # Donut chart component
  Sparkline.tsx                          # Sparkline chart component
  Toggle.tsx                             # Toggle/segmented control
  Modal.tsx                              # Modal dialog component

lib/
  retirementCalculator.ts                # Deterministic retirement projection logic

api/
  dashboard.ts                           # API helper with sample data mocks

data/sample/
  dashboard.sample.json                  # Sample dashboard data

styles/
  design-tokens.json                     # Design tokens (colors, spacing, etc.)

__tests__/
  retirementCalculator.test.ts           # Tests for retirement calculator
  HeroPanel.test.tsx                     # Tests for HeroPanel component
  GoalSimulator.test.tsx                 # Tests for RetirementSimulatorCard component
  ReturnChart.test.tsx                   # Tests for ReturnChart component
```

## Integration

### Adding to App.tsx

Add the route to your main App component:

```tsx
import { PostEnrollmentDashboard } from './views/PostEnrollmentDashboard';

// In your routing logic:
case AppStep.DASHBOARD_POST:
  return <PostEnrollmentDashboard />;
```

### Running Locally

1. **Start the dev server:**
   ```bash
   npm run dev
   ```

2. **Navigate to the dashboard:**
   - The dashboard will be available when `AppStep.DASHBOARD_POST` is active
   - Or directly import and render `<PostEnrollmentDashboard />` for testing

3. **View the dashboard:**
   - Open `http://localhost:3000` (or your configured port)
   - Navigate to the post-enrollment dashboard route

## Sample Data

The dashboard uses sample data from `data/sample/dashboard.sample.json`. To modify the data:

1. **Edit the JSON file:**
   ```json
   {
     "user": {
       "firstName": "Your Name",
       "age": 32,
       "salary": 75000,
       ...
     }
   }
   ```

2. **Or replace with real API:**
   - Update `api/dashboard.ts` to fetch from your backend
   - Replace `getDashboardData()` with actual API call

## Replacing Sample Data with Real API

### Step 1: Update API Helper

Edit `api/dashboard.ts`:

```tsx
export async function getDashboardData(): Promise<DashboardData> {
  // Replace with real API call
  const response = await fetch('/api/dashboard', {
    headers: {
      'Authorization': `Bearer ${getAuthToken()}`,
    },
  });
  return response.json();
}
```

### Step 2: Update Simulation Endpoint

```tsx
export async function simulateRetirement(
  request: SimulationRequest
): Promise<SimulationResponse> {
  const response = await fetch('/api/simulate', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${getAuthToken()}`,
    },
    body: JSON.stringify(request),
  });
  return response.json();
}
```

## AI Stubs

The AI advisor (`AiAdvisorPanel`) uses deterministic logic to provide responses. To integrate with a real AI service:

1. **Update `AiAdvisorPanel.tsx`:**
   ```tsx
   const getAIResponse = async (userMessage: string): Promise<string> => {
     const response = await fetch('/api/ai/chat', {
       method: 'POST',
       body: JSON.stringify({ message: userMessage }),
     });
     const data = await response.json();
     return data.response;
   };
   ```

2. **Replace stub responses** in `getAIResponse` function with actual API calls

## Component Responsibilities

### HeroPanel
- Displays user greeting, balances, readiness score
- Shows projected retirement metrics
- Provides primary CTAs (Improve Contribution, Optimize Investments, View Statement)
- **Props:** User data, metrics, projection results, callback functions

### GoalSimulator
- Interactive retirement goal simulator with donut chart
- Modal for simulating improvements (contribution %, equity %)
- Uses `projectRetirement` from `retirementCalculator.ts`
- **Props:** User age, retirement age, balances, contribution rates, goals

### PlanCards
- Horizontal scrollable list of retirement plans
- Shows plan details, balances, sparklines
- **Props:** Array of plan objects, `onViewDetails` callback

### ReturnChart
- Interactive line chart with time period toggles (5Y/1Y/6M)
- Uses Recharts library
- **Props:** Returns data object with time period arrays

### TransactionsList
- Recent transactions with date, type, amount
- Color-coded by transaction type
- **Props:** Array of transactions, `onViewAll` callback

### LearningCards
- Horizontal rail of learning resource cards
- Save and complete actions
- **Props:** Array of learning resources, save/complete callbacks

### RiskMeter
- Visual risk level gauge (Conservative/Moderate/Aggressive)
- **Props:** Risk level, `onEditPreferences` callback

### ContributionHealth
- Contribution rate vs peer average
- Micro-simulation preview (+1% increase)
- **Props:** Contribution rate, peer average, `onOptimize` callback

### GoalProgress
- Replacement rate progress toward target
- Shows projected vs target income
- **Props:** Replacement rate, target rate, projected/target income

### TaxHelper, FeeAnalyzer, DriftDetector, EmergencySavings, BeneficiaryStatus
- Compact actionable cards with CTAs
- **Props:** Relevant metrics and callback functions

### AIDigest
- Monthly summary of changes
- **Props:** Month string, array of highlight strings

### AiAdvisorPanel
- Floating AI advisor chat interface
- Deterministic responses (stub)
- **Props:** Optional `onSimulate` callback

## Design Tokens

Design tokens are defined in `styles/design-tokens.json`:

- **Colors:** `primary` (#0A2B6B), `accent` (#00B37E), `neutral-*`, `success` (#16A34A)
- **Spacing:** `xs` (4px), `s` (8px), `m` (16px), `l` (24px), `xl` (32px), `xxl` (48px)
- **Radius:** `card` (12px)
- **Shadow:** `card` (0 10px 40px rgba(0,0,0,0.08))

## Testing

Run tests:

```bash
npm test
```

Test files:
- `__tests__/retirementCalculator.test.ts` - Tests for retirement projection logic
- `__tests__/HeroPanel.test.tsx` - Tests for HeroPanel component
- `__tests__/GoalSimulator.test.tsx` - Tests for GoalSimulator component

## Accessibility

All components include:
- Keyboard navigation support
- ARIA labels and roles
- Focus management
- Color contrast meeting WCAG AA
- Screen reader support

## Responsive Design

The dashboard uses a responsive 12-column grid layout:
- **Desktop (lg):** Full grid with multiple columns (e.g., 8+4, 4+4+4)
- **Tablet (md):** Maintains 2-column layout where appropriate
- **Mobile (sm):** Single column, all cards collapse to `col-span-1`

### Grid Layout Structure
```
Top Row: HeroPanel (col-span-12)
Next Row: PlanCards (col-span-12, horizontal scroll)
Main Row: ReturnChart (col-span-8) + RetirementSimulatorCard (col-span-4)
Below: LearningCards (col-span-8) + RecentTransactions (col-span-4)
Secondary: RiskMeter (col-span-4) + ContributionHealth (col-span-4) + GoalProgress (col-span-4)
Floating: AiAdvisorPanel (absolute positioning, bottom-right)
```

Breakpoints:
- `lg`: 1024px and above (full grid)
- `md`: 768px and above (2-column)
- `sm`: 640px and above (single column)
- Default: Mobile-first

## Notes

- All calculations use deterministic logic in `retirementCalculator.ts`
- Sample data is provided for immediate testing
- AI responses are stubbed with deterministic logic
- All widgets are fully interactive with placeholder callbacks
- Replace console.log callbacks with actual navigation/API calls in production

## AI Insights Module

The `lib/aiInsights.ts` module provides deterministic AI insights for rate-of-return analysis. It computes textual insights and confidence scores based on portfolio performance metrics (growth rate and volatility). This is a client-side, deterministic implementation for POC purposes. In production, replace `generateReturnInsight()` with actual AI/ML model integration. The insights are educational only and should not be considered financial advice.

