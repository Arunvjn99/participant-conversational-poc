/**
 * Example Usage of Loan Application Agent
 * 
 * This demonstrates how to use the deterministic loan application flow
 * in a Voice Assistant context.
 */

import {
  createInitialLoanState,
  getLoanResponse,
  LoanState,
} from './loanApplicationAgent';

/**
 * Example: Complete Loan Application Flow
 */
export function exampleLoanApplicationFlow() {
  // Start with initial state
  let state = createInitialLoanState();
  
  console.log(`Initial state - Max loan: $${state.maxLoan.toLocaleString()}`);
  
  // Simulate user inputs
  const userInputs = [
    "I want to apply for a loan",
    "Yes, I'm eligible",
    "Yes, that sounds good",
    "$20,000",
    "Home improvement",
    "5 years",
    "Yes, that looks correct",
  ];
  
  console.log("\n=== Loan Application Flow Example ===\n");
  
  userInputs.forEach((input, index) => {
    console.log(`Step ${index + 1}: User says: "${input}"`);
    console.log(`Current state: ${state.step}`);
    
    const response = getLoanResponse(state, input);
    
    console.log(`Assistant: ${response.message}`);
    console.log(`Next state: ${response.nextState.step}`);
    console.log(`Complete: ${response.isComplete}\n`);
    
    state = response.nextState;
  });
}

/**
 * Example: Handling Invalid Loan Amount
 */
export function exampleInvalidAmount() {
  let state = createInitialLoanState();
  
  // Move to AMOUNT step
  state = getLoanResponse(state, "yes").nextState;
  state = getLoanResponse(state, "yes").nextState;
  state = getLoanResponse(state, "yes").nextState;
  
  console.log("=== Invalid Amount Example ===\n");
  console.log(`Current state: ${state.step}`);
  console.log(`Max loan: $${state.maxLoan.toLocaleString()}`);
  
  // Try invalid amount (above max)
  const response = getLoanResponse(state, "$50,000");
  
  console.log(`User says: "$50,000"`);
  console.log(`Assistant: ${response.message}`);
  console.log(`State remains: ${response.nextState.step} (no progression)\n`);
}

/**
 * Example: Handling Financial Advice Request
 */
export function exampleFinancialAdviceRejection() {
  let state = createInitialLoanState();
  
  // Move to AMOUNT step
  state = getLoanResponse(state, "yes").nextState;
  state = getLoanResponse(state, "yes").nextState;
  state = getLoanResponse(state, "yes").nextState;
  
  console.log("=== Financial Advice Rejection Example ===\n");
  console.log(`Current state: ${state.step}`);
  
  // Ask for financial advice
  const response = getLoanResponse(state, "Should I take this loan?");
  
  console.log(`User asks: "Should I take this loan?"`);
  console.log(`Assistant: ${response.message}`);
  console.log(`State remains: ${response.nextState.step} (no progression)\n`);
}

/**
 * Example: Handling Invalid Repayment Term
 */
export function exampleInvalidTerm() {
  let state = createInitialLoanState();
  
  // Move to TERM step
  state = getLoanResponse(state, "yes").nextState;
  state = getLoanResponse(state, "yes").nextState;
  state = getLoanResponse(state, "yes").nextState;
  state = getLoanResponse(state, "$20,000").nextState;
  state = getLoanResponse(state, "Home improvement").nextState;
  
  console.log("=== Invalid Term Example ===\n");
  console.log(`Current state: ${state.step}`);
  
  // Try invalid term
  const response = getLoanResponse(state, "10 years");
  
  console.log(`User says: "10 years"`);
  console.log(`Assistant: ${response.message}`);
  console.log(`State remains: ${response.nextState.step} (no progression)\n`);
}

/**
 * Example: Integration with Voice Assistant
 * 
 * This shows how you would integrate the agent in a real voice assistant
 */
export function exampleVoiceAssistantIntegration() {
  let loanState: LoanState | null = null;
  let isApplying = false;
  
  function handleUserInput(input: string): string {
    // Check if user wants to start loan application
    if (!isApplying && /loan|borrow|apply for loan/i.test(input)) {
      isApplying = true;
      loanState = createInitialLoanState();
      const response = getLoanResponse(loanState, "yes");
      loanState = response.nextState;
      return response.message;
    }
    
    // If already applying, process through loan flow
    if (isApplying && loanState) {
      const response = getLoanResponse(loanState, input);
      loanState = response.nextState;
      
      // Check if application is complete
      if (response.isComplete) {
        isApplying = false;
        loanState = null;
      }
      
      return response.message;
    }
    
    // Not in loan flow - handle other queries
    return "I can help you apply for a loan. Say 'I want to apply for a loan' to get started.";
  }
  
  // Example usage
  console.log("=== Voice Assistant Integration Example ===\n");
  console.log(handleUserInput("I want to apply for a loan"));
  console.log(handleUserInput("Yes"));
  console.log(handleUserInput("Yes"));
  console.log(handleUserInput("$20,000"));
  console.log(handleUserInput("Home improvement"));
  console.log(handleUserInput("5 years"));
  console.log(handleUserInput("Yes"));
}

// Uncomment to run examples:
// exampleLoanApplicationFlow();
// exampleInvalidAmount();
// exampleFinancialAdviceRejection();
// exampleInvalidTerm();
// exampleVoiceAssistantIntegration();
