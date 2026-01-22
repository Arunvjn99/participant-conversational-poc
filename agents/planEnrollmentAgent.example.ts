/**
 * Example Usage of Plan Enrollment Agent
 * 
 * This demonstrates how to use the deterministic enrollment flow
 * in a Voice Assistant context.
 */

import {
  createInitialEnrollmentState,
  getEnrollmentResponse,
  EnrollmentState,
} from './planEnrollmentAgent';

/**
 * Example: Complete Enrollment Flow
 */
export function exampleEnrollmentFlow() {
  // Start with initial state
  let state = createInitialEnrollmentState();
  
  // Simulate user inputs
  const userInputs = [
    "I want to enroll for the first time",
    "Yes, I'm eligible",
    "Traditional 401(k)",
    "6 percent",
    "Default",
    "Yes, that looks correct",
  ];
  
  console.log("=== Enrollment Flow Example ===\n");
  
  userInputs.forEach((input, index) => {
    console.log(`Step ${index + 1}: User says: "${input}"`);
    console.log(`Current state: ${state.step}`);
    
    const response = getEnrollmentResponse(state, input);
    
    console.log(`Assistant: ${response.message}`);
    console.log(`Next state: ${response.nextState.step}`);
    console.log(`Complete: ${response.isComplete}\n`);
    
    state = response.nextState;
  });
}

/**
 * Example: Handling Invalid Input
 */
export function exampleInvalidInput() {
  let state = createInitialEnrollmentState();
  
  // Move to CONTRIBUTION step
  state = getEnrollmentResponse(state, "first time").nextState;
  state = getEnrollmentResponse(state, "yes").nextState;
  state = getEnrollmentResponse(state, "traditional").nextState;
  
  console.log("=== Invalid Input Example ===\n");
  console.log(`Current state: ${state.step}`);
  
  // Try invalid input
  const response = getEnrollmentResponse(state, "I don't know");
  
  console.log(`User says: "I don't know"`);
  console.log(`Assistant: ${response.message}`);
  console.log(`State remains: ${response.nextState.step} (no progression)\n`);
}

/**
 * Example: Handling Unrelated Questions
 */
export function exampleUnrelatedQuestion() {
  let state = createInitialEnrollmentState();
  
  // Move to CONTRIBUTION step
  state = getEnrollmentResponse(state, "first time").nextState;
  state = getEnrollmentResponse(state, "yes").nextState;
  state = getEnrollmentResponse(state, "traditional").nextState;
  
  console.log("=== Unrelated Question Example ===\n");
  console.log(`Current state: ${state.step}`);
  
  // Ask unrelated question
  const response = getEnrollmentResponse(state, "What is a 401(k)?");
  
  console.log(`User asks: "What is a 401(k)?"`);
  console.log(`Assistant: ${response.message}`);
  console.log(`State remains: ${response.nextState.step} (redirected back to enrollment)\n`);
}

/**
 * Example: Integration with Voice Assistant
 * 
 * This shows how you would integrate the agent in a real voice assistant
 */
export function exampleVoiceAssistantIntegration() {
  let enrollmentState: EnrollmentState | null = null;
  let isEnrolling = false;
  
  function handleUserInput(input: string): string {
    // Check if user wants to start enrollment
    if (!isEnrolling && /enroll|start enrollment|begin enrollment/i.test(input)) {
      isEnrolling = true;
      enrollmentState = createInitialEnrollmentState();
      const response = getEnrollmentResponse(enrollmentState, "first time");
      enrollmentState = response.nextState;
      return response.message;
    }
    
    // If already enrolling, process through enrollment flow
    if (isEnrolling && enrollmentState) {
      const response = getEnrollmentResponse(enrollmentState, input);
      enrollmentState = response.nextState;
      
      // Check if enrollment is complete
      if (response.isComplete) {
        isEnrolling = false;
        enrollmentState = null;
      }
      
      return response.message;
    }
    
    // Not in enrollment flow - handle other queries
    return "I can help you with enrollment. Say 'I want to enroll' to get started.";
  }
  
  // Example usage
  console.log("=== Voice Assistant Integration Example ===\n");
  console.log(handleUserInput("I want to enroll"));
  console.log(handleUserInput("Yes"));
  console.log(handleUserInput("Traditional"));
  console.log(handleUserInput("6 percent"));
  console.log(handleUserInput("Default"));
  console.log(handleUserInput("Yes"));
}

// Uncomment to run examples:
// exampleEnrollmentFlow();
// exampleInvalidInput();
// exampleUnrelatedQuestion();
// exampleVoiceAssistantIntegration();
