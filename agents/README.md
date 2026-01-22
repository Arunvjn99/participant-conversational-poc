# Plan Enrollment & Loan Application Agents

Deterministic, state-driven flows for Voice Assistant. These are **NOT** free chat - they follow strict workflows with state transitions.

## Agents

1. **Plan Enrollment Agent** (`planEnrollmentAgent.ts`) - Guides users through retirement plan enrollment
2. **Loan Application Agent** (`loanApplicationAgent.ts`) - Guides users through 401(k) loan applications

## Overview

The `planEnrollmentAgent.ts` provides a pure business logic implementation for guiding users through retirement plan enrollment. It uses a state machine pattern with no AI dependencies.

## Key Features

✅ **Deterministic State Machine** - Fixed workflow with no step skipping  
✅ **Input Validation** - Validates user input at each step  
✅ **Unrelated Question Handling** - Politely redirects off-topic questions  
✅ **No AI Dependencies** - Pure TypeScript business logic  
✅ **Type-Safe** - Full TypeScript support with interfaces  

## Enrollment Workflow

The enrollment follows this strict sequence:

1. **START** → Ask if first-time or updating
2. **ELIGIBILITY** → Confirm eligibility (mocked as eligible)
3. **PLAN_SELECTION** → Choose 401(k) or Roth 401(k)
4. **CONTRIBUTION** → Enter percentage or dollar amount
5. **INVESTMENT** → Choose DEFAULT, MANUAL, or ADVISOR
6. **REVIEW** → Summarize and confirm
7. **CONFIRMED** → Final success message

## Usage

### Basic Example

```typescript
import {
  createInitialEnrollmentState,
  getEnrollmentResponse,
} from './agents/planEnrollmentAgent';

// Initialize state
let state = createInitialEnrollmentState();

// Process user input
const response = getEnrollmentResponse(state, "I want to enroll for the first time");

// Get next state and message
state = response.nextState;
const message = response.message; // "Great! Let's check your eligibility..."
```

### Integration with Voice Assistant

```typescript
let enrollmentState: EnrollmentState | null = null;
let isEnrolling = false;

function handleUserInput(input: string): string {
  // Start enrollment
  if (!isEnrolling && /enroll/i.test(input)) {
    isEnrolling = true;
    enrollmentState = createInitialEnrollmentState();
    const response = getEnrollmentResponse(enrollmentState, "first time");
    enrollmentState = response.nextState;
    return response.message;
  }
  
  // Continue enrollment
  if (isEnrolling && enrollmentState) {
    const response = getEnrollmentResponse(enrollmentState, input);
    enrollmentState = response.nextState;
    
    if (response.isComplete) {
      isEnrolling = false;
      enrollmentState = null;
    }
    
    return response.message;
  }
  
  return "Say 'I want to enroll' to get started.";
}
```

## API Reference

### `createInitialEnrollmentState()`

Creates a new enrollment state starting at the `START` step.

**Returns:** `EnrollmentState`

### `getEnrollmentResponse(state, userInput)`

Processes user input and returns the next state and message.

**Parameters:**
- `state: EnrollmentState` - Current enrollment state
- `userInput: string` - User's voice/text input

**Returns:** `EnrollmentResponse`
- `nextState: EnrollmentState` - Updated state after processing
- `message: string` - Message to speak/display
- `isComplete: boolean` - Whether enrollment is finished

## State Transitions

### START → ELIGIBILITY
- User says: "first time", "new", "enroll", "yes"
- Or: "update", "change", "existing"

### ELIGIBILITY → PLAN_SELECTION
- User confirms eligibility: "yes", "eligible", "correct"

### PLAN_SELECTION → CONTRIBUTION
- User chooses: "Traditional 401(k)" or "Roth 401(k)"

### CONTRIBUTION → INVESTMENT
- User provides: percentage (1-100%) or dollar amount

### INVESTMENT → REVIEW
- User chooses: "DEFAULT", "MANUAL", or "ADVISOR"

### REVIEW → CONFIRMED
- User confirms: "yes", "correct", "confirm"

## Input Validation

### Contribution Step
- Accepts: "6%", "6 percent", "six percent", "10%"
- Validates: Must be between 1% and 100%
- Rejects: Invalid percentages, non-numeric input

### Investment Step
- Accepts: "DEFAULT", "MANUAL", "ADVISOR"
- Also accepts: "automatic", "myself", "advisor", etc.
- Rejects: Any other input

## Handling Edge Cases

### Unrelated Questions
If user asks unrelated questions (e.g., "What is a 401(k)?"), the agent:
- Keeps current state (no progression)
- Politely redirects back to enrollment
- Provides context-appropriate message

### Invalid Input
If input doesn't match expected patterns:
- State remains unchanged
- Provides helpful guidance
- Repeats the question with examples

### Step Skipping Prevention
The agent **never** skips steps. Each step must be completed before moving to the next.

## Type Definitions

### `EnrollmentStep`
```typescript
type EnrollmentStep =
  | 'START'
  | 'ELIGIBILITY'
  | 'PLAN_SELECTION'
  | 'CONTRIBUTION'
  | 'INVESTMENT'
  | 'REVIEW'
  | 'CONFIRMED';
```

### `EnrollmentState`
```typescript
interface EnrollmentState {
  step: EnrollmentStep;
  isFirstTime?: boolean;
  isEligible?: boolean;
  planType?: '401(k)' | 'Roth 401(k)';
  contributionPercentage?: number;
  contributionAmount?: number;
  investmentStrategy?: 'DEFAULT' | 'MANUAL' | 'ADVISOR';
  collectedData: {
    isFirstTime?: boolean;
    planType?: string;
    contributionPercentage?: number;
    contributionAmount?: number;
    investmentStrategy?: string;
  };
}
```

## Testing

See `planEnrollmentAgent.example.ts` for complete usage examples including:
- Complete enrollment flow
- Invalid input handling
- Unrelated question handling
- Voice assistant integration

## Rules & Constraints

1. **No Step Skipping** - Must complete each step in order
2. **Deterministic** - Same input always produces same output
3. **No AI** - Pure business logic, no LLM calls
4. **Validation** - All input validated before state transition
5. **Polite Rejection** - Unrelated questions handled gracefully

## Integration Notes

- This agent is designed to work **alongside** (not replace) your LLM-based voice assistant
- Use this for enrollment-specific flows
- Use LLM for general retirement questions
- Switch between agents based on user intent

## Example Flow

```
User: "I want to enroll"
Agent: "Great! Let's check your eligibility. Are you currently employed and eligible for the 401(k) plan?"

User: "Yes"
Agent: "Perfect! You're eligible. Now, which plan would you like? We offer Traditional 401(k) and Roth 401(k)..."

User: "Traditional"
Agent: "Excellent! Traditional 401(k) contributions are pre-tax... What percentage of your salary would you like to contribute?"

User: "6 percent"
Agent: "Perfect! You're contributing 6% of your salary... Now, how would you like to invest? DEFAULT, MANUAL, or ADVISOR?"

User: "Default"
Agent: "Great! You've chosen the default automatic allocation. Let me review your selections with you..."

User: "Yes, that looks correct"
Agent: "Perfect! Your enrollment has been submitted successfully..."
```

---

## Loan Application Agent

The `loanApplicationAgent.ts` provides a pure business logic implementation for guiding users through 401(k) loan applications. It uses a state machine pattern with no AI dependencies.

### Key Features

✅ **Deterministic State Machine** - Fixed workflow with no step skipping  
✅ **Input Validation** - Validates loan amounts and repayment terms  
✅ **Financial Advice Guardrails** - Rejects financial advice requests  
✅ **Unrelated Question Handling** - Politely redirects off-topic questions  
✅ **No AI Dependencies** - Pure TypeScript business logic  
✅ **Type-Safe** - Full TypeScript support with interfaces  

### Loan Application Workflow

The loan application follows this strict sequence:

1. **START** → Confirm user wants to apply
2. **ELIGIBILITY** → Confirm eligibility
3. **RULES** → Explain loan rules (50% of vested, max $50k)
4. **AMOUNT** → Validate requested loan amount
5. **PURPOSE** → Capture purpose (no validation)
6. **TERM** → Validate repayment term (1-5 years)
7. **REVIEW** → Summarize loan details
8. **CONFIRMED** → Success message

### Default Values

- **Vested Balance**: $80,000
- **Max Loan**: min(vestedBalance * 0.5, 50000) = $40,000
- **Min Loan**: $1,000
- **Repayment Term**: 1-5 years

### Usage

```typescript
import {
  createInitialLoanState,
  getLoanResponse,
} from './agents/loanApplicationAgent';

// Initialize state
let state = createInitialLoanState();

// Process user input
const response = getLoanResponse(state, "I want to apply for a loan");

// Get next state and message
state = response.nextState;
const message = response.message;
```

### Validation Rules

#### Loan Amount
- **Minimum**: $1,000
- **Maximum**: 50% of vested balance or $50,000 (whichever is less)
- **Rejects**: Amounts above max or below min
- **Accepts**: Dollar amounts, "maximum", "max"

#### Repayment Term
- **Valid Range**: 1-5 years
- **Rejects**: Terms outside 1-5 years
- **Accepts**: "1 year", "5 years", "maximum", etc.

#### Loan Purpose
- **No Validation**: Accepts any input
- **Optional**: User can skip or provide any purpose

### Guardrails

#### Financial Advice Rejection
If user asks for financial advice (e.g., "Should I take this loan?"), the agent:
- Keeps current state (no progression)
- Responds: "I can help you apply for a loan, but I cannot provide financial advice."
- Redirects back to loan application

#### Unrelated Questions
If user asks unrelated questions, the agent:
- Keeps current state (no progression)
- Politely redirects back to current step
- Provides context-appropriate message

### Example Flow

```
User: "I want to apply for a loan"
Agent: "Great! Let's start your loan application. First, I need to confirm your eligibility..."

User: "Yes"
Agent: "Perfect! You're eligible. Let me explain the loan rules. You can borrow up to 50% of your vested balance, with a maximum of $50,000..."

User: "Yes, that sounds good"
Agent: "Great! How much would you like to borrow? You can request any amount up to $40,000."

User: "$20,000"
Agent: "Perfect! You're requesting a loan of $20,000. What will you use this loan for?"

User: "Home improvement"
Agent: "Thank you. Now, how many years would you like to repay this loan? You can choose between 1 and 5 years..."

User: "5 years"
Agent: "Perfect! You've chosen a 5-year repayment term. Let me review your loan application with you..."

User: "Yes, that looks correct"
Agent: "Perfect! Your loan application has been submitted successfully..."
```

### API Reference

#### `createInitialLoanState()`

Creates a new loan application state starting at the `START` step.

**Returns:** `LoanState`
- `vestedBalance`: 80000
- `maxLoan`: min(80000 * 0.5, 50000) = 40000

#### `getLoanResponse(state, userInput)`

Processes user input and returns the next state and message.

**Parameters:**
- `state: LoanState` - Current loan application state
- `userInput: string` - User's voice/text input

**Returns:** `LoanResponse`
- `nextState: LoanState` - Updated state after processing
- `message: string` - Message to speak/display
- `isComplete: boolean` - Whether application is finished

### Type Definitions

#### `LoanStep`
```typescript
type LoanStep =
  | 'START'
  | 'ELIGIBILITY'
  | 'RULES'
  | 'AMOUNT'
  | 'PURPOSE'
  | 'TERM'
  | 'REVIEW'
  | 'CONFIRMED';
```

#### `LoanState`
```typescript
interface LoanState {
  step: LoanStep;
  vestedBalance: number;
  maxLoan: number;
  isEligible?: boolean;
  loanAmount?: number;
  loanPurpose?: string;
  repaymentTerm?: number;
  collectedData: {
    loanAmount?: number;
    loanPurpose?: string;
    repaymentTerm?: number;
  };
}
```

### Rules & Constraints

1. **No Step Skipping** - Must complete each step in order
2. **Deterministic** - Same input always produces same output
3. **No AI** - Pure business logic, no LLM calls
4. **No Financial Advice** - Rejects all advice requests
5. **Validation** - All input validated before state transition
6. **Polite Rejection** - Unrelated questions handled gracefully

---

**Built for deterministic, state-driven enrollment and loan application flows** 🎯
