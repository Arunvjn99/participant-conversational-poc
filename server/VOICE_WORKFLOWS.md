# Voice Workflows - Enrollment & Loan Processes

The AI agent can now complete **full enrollment and loan application processes** entirely through voice interaction using the LLM.

## 🎯 Capabilities

### ✅ Full Enrollment Process
The agent guides users through complete 401(k) enrollment, collecting:
1. Current age
2. Retirement age
3. Annual salary
4. Existing retirement savings
5. Contribution percentage
6. Risk profile (Conservative/Moderate/Aggressive)
7. Review and confirmation
8. Enrollment completion

### ✅ Full Loan Application Process
The agent guides users through complete loan application, collecting:
1. Current account balance
2. Desired loan amount
3. Loan purpose (optional)
4. Repayment confirmation
5. Review and confirmation
6. Application submission

## 🔄 How It Works

### Workflow States
The agent tracks progress through these states:
- `collecting_info` - Gathering required information step-by-step
- `reviewing` - Reviewing collected data with user
- `completing` - Finalizing the process
- `completed` - Process finished successfully

### Collected Data Tracking
The agent maintains a `collected_data` object that tracks all information gathered:
```json
{
  "intent": "ENROLLMENT",
  "workflow_state": "collecting_info",
  "collected_data": {
    "currentAge": 35,
    "retirementAge": 65,
    "salary": 75000
  }
}
```

## 📝 Example Conversations

### Enrollment Flow

**User:** "I want to enroll"

**Agent:** 
```json
{
  "intent": "ENROLLMENT",
  "response": "I'll guide you through enrollment step by step. This typically takes about 5 minutes. Let's start with your current age. How old are you?",
  "next_step": "collect_current_age",
  "workflow_state": "collecting_info",
  "collected_data": {}
}
```

**User:** "I'm 35"

**Agent:**
```json
{
  "intent": "ENROLLMENT",
  "response": "Great, you're 35. At what age would you like to retire? Most people retire between 65 and 70.",
  "next_step": "collect_retirement_age",
  "workflow_state": "collecting_info",
  "collected_data": {
    "currentAge": 35
  }
}
```

**User:** "65"

**Agent:**
```json
{
  "intent": "ENROLLMENT",
  "response": "Perfect, retiring at 65. What's your annual salary? This helps calculate your contribution limits and employer match.",
  "next_step": "collect_salary",
  "workflow_state": "collecting_info",
  "collected_data": {
    "currentAge": 35,
    "retirementAge": 65
  }
}
```

... continues until all data is collected, then reviews and completes enrollment.

### Loan Application Flow

**User:** "I want to take a loan"

**Agent:**
```json
{
  "intent": "LOAN",
  "response": "I'll help you apply for a 401(k) loan. For example, in a typical plan, you can borrow up to 50% of your vested balance, with a maximum of $50,000. What's your current account balance?",
  "next_step": "collect_account_balance",
  "workflow_state": "collecting_info",
  "collected_data": {}
}
```

**User:** "My balance is $100,000"

**Agent:**
```json
{
  "intent": "LOAN",
  "response": "Based on your balance of $100,000, you can borrow up to $50,000, which is 50% of your balance. How much would you like to borrow?",
  "next_step": "collect_loan_amount",
  "workflow_state": "collecting_info",
  "collected_data": {
    "accountBalance": 100000
  }
}
```

... continues until loan application is complete.

## 🔧 API Response Format

All voice API responses now include workflow tracking:

```json
{
  "success": true,
  "response": "Agent's spoken response",
  "intent": "ENROLLMENT | LOAN | etc",
  "nextStep": "collect_current_age",
  "workflowState": "collecting_info | reviewing | completing | completed",
  "collectedData": {
    "currentAge": 35,
    "retirementAge": 65
  },
  "assumptions": ["using_typical_401k_example"],
  "timestamp": "2024-12-18T12:00:00.000Z"
}
```

## 🎤 Voice Interaction Features

1. **State Persistence**: The agent remembers what information has been collected across the conversation
2. **Smart Progression**: Automatically moves to the next step after collecting each piece of information
3. **Context Awareness**: Understands where in the workflow the user is
4. **Natural Flow**: Conversations feel natural, not like filling out a form
5. **Error Recovery**: Can handle corrections and clarifications gracefully

## 🚀 Usage

The workflows are automatically triggered when users say:
- **Enrollment**: "I want to enroll", "start enrollment", "sign up", "join the plan"
- **Loan**: "I want to take a loan", "apply for a loan", "get a loan", "borrow money"

The agent will guide them through the entire process step-by-step.

## 📊 Frontend Integration

The frontend can use the workflow data to:
- Show progress indicators
- Display collected information
- Show next steps
- Handle completion states

Example:
```typescript
const response = await fetch('/api/ai/voice', {
  method: 'POST',
  body: JSON.stringify({
    message: userMessage,
    conversationHistory: history
  })
});

const data = await response.json();

// Use workflow state
if (data.workflowState === 'completed') {
  // Show success message
  // Navigate to confirmation page
}

// Display collected data
console.log('Collected:', data.collectedData);
```

## 🎯 Key Features

✅ **Complete Processes**: Full enrollment and loan applications through voice
✅ **State Tracking**: Knows exactly where in the process the user is
✅ **Data Collection**: Tracks all collected information
✅ **Natural Conversation**: Feels like talking to a helpful advisor
✅ **Error Handling**: Gracefully handles corrections and clarifications
✅ **Progress Awareness**: User always knows what's next

## 🔒 Safety Features

- Never proceeds without confirmation
- Always reviews collected data before completion
- Uses standard 401(k) assumptions when data is missing
- Never refuses or blocks the process
- Always provides clear next steps

---

**The agent is now capable of completing full enrollment and loan processes entirely through voice!** 🎉
