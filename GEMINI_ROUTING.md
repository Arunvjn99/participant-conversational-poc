# Gemini Routing Implementation

The Voice Assistant now uses a strict routing system that prioritizes deterministic scripted flows over Gemini AI.

## 🎯 Core Principle

**Gemini is fallback-only** - It's only used when no scripted flow is active.

## 📋 Routing Logic

### Active Mode Enum

```typescript
type ActiveMode = 'NONE' | 'LOAN' | 'ENROLLMENT';
```

### Routing Rules

1. **If `activeMode === 'LOAN'`** → Route to loan agent ONLY
   - Never call Gemini
   - All inputs go to deterministic loan agent
   - Agent handles unrelated questions internally

2. **If `activeMode === 'ENROLLMENT'`** → Route to enrollment agent ONLY
   - Never call Gemini
   - All inputs go to deterministic enrollment agent
   - Agent handles unrelated questions internally

3. **If `activeMode === 'NONE'`** → Route to Gemini API
   - Only when no scripted flow is active
   - For general retirement information questions
   - Cannot modify application state

## 🔒 Guardrails

### Scripted Flows Always Take Priority

- When a scripted flow is active, Gemini is **never** called
- All user input goes to the deterministic agent
- Agents handle unrelated questions and redirect back to flow

### Unrelated Questions During Active Flows

When users ask unrelated questions during an active flow:
- **Do NOT call Gemini**
- Agent handles the question internally
- Agent responds with context-appropriate redirect message
- Example: "Let's focus on your loan application. How much would you like to borrow?"

### Gemini System Prompt Restrictions

Gemini has a strict system prompt that:
- ✅ Allows: Informational questions ("What is a 401(k)?")
- ❌ Prohibits: Financial advice ("Should I take a loan?")
- ❌ Prohibits: Transaction guidance ("Apply now", "Skip this step")
- ❌ Prohibits: Modifying workflows or processes

## 🔄 Flow Examples

### Example 1: Loan Application Flow

```
User: "I want to apply for a loan"
→ activeMode: 'NONE' → Check intent → Start loan flow
→ activeMode: 'LOAN' → All inputs route to loan agent

User: "What is a 401(k)?" (unrelated question)
→ activeMode: 'LOAN' → Route to loan agent (NOT Gemini)
→ Agent: "Let's focus on your loan application. How much would you like to borrow?"

User: "$20,000"
→ activeMode: 'LOAN' → Route to loan agent
→ Agent: "Perfect! You're requesting a loan of $20,000..."
```

### Example 2: General Question (No Active Flow)

```
User: "What is a 401(k)?"
→ activeMode: 'NONE' → Route to Gemini API
→ Gemini: "A 401(k) is a retirement savings plan..."
```

### Example 3: Enrollment Flow

```
User: "I want to enroll"
→ activeMode: 'NONE' → Check intent → Start enrollment flow
→ activeMode: 'ENROLLMENT' → All inputs route to enrollment agent

User: "Can I take a loan?" (unrelated question)
→ activeMode: 'ENROLLMENT' → Route to enrollment agent (NOT Gemini)
→ Agent: "Let's continue with your enrollment. What percentage would you like to contribute?"
```

## 🛡️ Why This Architecture?

### Why Scripted Flows Must Remain Deterministic

1. **Regulatory Compliance**
   - Enrollment and loan processes have strict requirements
   - Must collect specific information in fixed order
   - Cannot allow AI to skip steps or modify workflow

2. **Data Accuracy**
   - Ensures all required fields are collected
   - Validates input at each step
   - Prevents incomplete or invalid submissions

3. **User Experience**
   - Predictable, guided experience
   - Clear progress indicators
   - No confusion from AI-generated variations

### Why Gemini is Fallback-Only

1. **State Safety**
   - Gemini cannot modify application state
   - Cannot interfere with active workflows
   - Prevents workflow corruption

2. **Deterministic Guarantee**
   - Scripted flows must produce same output for same input
   - Gemini responses are non-deterministic
   - Would break workflow consistency

3. **Compliance**
   - Financial transactions require deterministic processes
   - AI cannot provide financial advice
   - Only informational questions allowed

## 📊 Implementation Details

### Code Structure

```typescript
// Active mode determination
const getActiveMode = (): ActiveMode => {
  if (isApplyingForLoan) return 'LOAN';
  if (isEnrolling) return 'ENROLLMENT';
  return 'NONE';
};

// Main routing function
const getAIResponse = async (input, history) => {
  const activeMode = getActiveMode();
  
  // Route to scripted agent if active
  if (activeMode === 'LOAN') return loanAgent(input);
  if (activeMode === 'ENROLLMENT') return enrollmentAgent(input);
  
  // Only call Gemini when no scripted flow is active
  if (activeMode === 'NONE') return callGeminiAPI(input, history);
};
```

### Gemini System Prompt

```
You are a retirement information assistant for a US 401(k) participant portal.

CRITICAL RESTRICTIONS:
- Do NOT provide financial advice
- Do NOT guide transactions or applications
- Answer ONLY high-level informational questions
- Do NOT modify application state
- Do NOT suggest skipping steps in any process
```

## ✅ Verification Checklist

- [x] Active mode enum defined
- [x] Routing logic prioritizes scripted flows
- [x] Gemini only called when activeMode === 'NONE'
- [x] Unrelated questions handled by agents (not Gemini)
- [x] Strict Gemini system prompt
- [x] No state modification by Gemini
- [x] Clear comments explaining architecture

---

**Architecture ensures scripted flows remain deterministic while providing Gemini as a safe fallback for informational questions.** 🎯
