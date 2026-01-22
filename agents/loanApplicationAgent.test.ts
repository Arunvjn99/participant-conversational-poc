/**
 * Quick Test for Loan Amount Parsing Fix
 * 
 * Tests the parseLoanAmount function to verify it handles various input formats correctly.
 */

import {
  createInitialLoanState,
  getLoanResponse,
} from './loanApplicationAgent';

/**
 * Test parseLoanAmount functionality through getLoanResponse
 */
export function testLoanAmountParsing() {
  console.log('=== Testing Loan Amount Parsing Fix ===\n');
  
  // Create initial state and move to AMOUNT step
  let state = createInitialLoanState();
  state = getLoanResponse(state, "yes").nextState; // ELIGIBILITY
  state = getLoanResponse(state, "yes").nextState; // RULES
  state = getLoanResponse(state, "yes").nextState; // AMOUNT
  
  console.log('Current step:', state.step);
  console.log('Max loan:', state.maxLoan);
  console.log('');
  
  // Test cases that should be ACCEPTED
  const validInputs = [
    "5000",
    "$10,000",
    "10000$",
    "  7500  ",
    "20000",
    "$40,000", // Max amount
  ];
  
  console.log('✅ Testing VALID inputs (should advance to PURPOSE):');
  validInputs.forEach(input => {
    const response = getLoanResponse(state, input);
    const advanced = response.nextState.step === 'PURPOSE';
    const status = advanced ? '✅ ACCEPTED' : '❌ REJECTED';
    console.log(`  "${input}" => ${status} (Step: ${response.nextState.step})`);
    if (advanced) {
      console.log(`    Amount: $${response.nextState.loanAmount?.toLocaleString()}`);
    }
  });
  
  console.log('');
  
  // Test cases that should be REJECTED
  const invalidInputs = [
    "999",      // Below minimum
    "abc",      // Non-numeric
    "",         // Empty
    "50000",    // Above max
    "invalid",  // Invalid text
  ];
  
  console.log('❌ Testing INVALID inputs (should stay on AMOUNT):');
  invalidInputs.forEach(input => {
    const testState = { ...state }; // Reset to AMOUNT step
    const response = getLoanResponse(testState, input);
    const stayed = response.nextState.step === 'AMOUNT';
    const status = stayed ? '✅ REJECTED (correct)' : '❌ ACCEPTED (wrong!)';
    console.log(`  "${input}" => ${status} (Step: ${response.nextState.step})`);
  });
  
  console.log('\n=== Test Complete ===');
}

// Uncomment to run:
// testLoanAmountParsing();
