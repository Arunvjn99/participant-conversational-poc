/**
 * AI Assistant Hook
 * Mock AI service for suggestions, queries, and explanations
 * 
 * TODO: Replace mock functions with real API calls:
 * - Set REACT_APP_AI_API_URL and REACT_APP_AI_API_KEY in .env
 * - Replace getSuggestions, queryAssistant, explainAnswer with fetch calls
 * - Ensure no PII is sent to LLM (sanitize user inputs)
 */

export interface AIQueryResult {
  id: string;
  answer: string;
  confidence: number;
  provenance: 'deterministic' | 'llm' | 'hybrid';
  numbers?: Record<string, number>;
  timestamp: Date;
}

export interface AISuggestion {
  text: string;
  category?: string;
}

// Mock delay to simulate network latency
const mockDelay = (ms: number = 250) =>
  new Promise((resolve) => setTimeout(resolve, ms));

// Deterministic projection calculator (no LLM)
const calculateDeterministicProjection = (
  age: number,
  retirementAge: number,
  salary: number,
  contributionPct: number
): Record<string, number> => {
  const years = retirementAge - age;
  const rate = 0.06;
  const salaryGrowth = 0.03;

  let balance = 15000; // Existing savings
  let currentSalary = salary;

  for (let i = 0; i < years; i++) {
    const annualContrib = currentSalary * (contributionPct / 100);
    const employerMatch = Math.min(currentSalary * 0.06, annualContrib);
    balance = (balance + annualContrib + employerMatch) * (1 + rate);
    currentSalary = currentSalary * (1 + salaryGrowth);
  }

  const monthlyIncome = (balance * 0.04) / 12;

  return {
    projectedBalance: Math.round(balance),
    monthlyIncome: Math.round(monthlyIncome),
    yearsToRetirement: years,
  };
};

// Popular questions for quick suggestions (from knowledge base)
const popularQuestions = [
  'What is a Roth 401(k)?',
  'How much should I contribute?',
  'What are my investment options?',
  'What is employer match?',
  'Should I choose Roth or Traditional?',
  'What is vesting?',
  'What is a retirement score?',
  'When can I withdraw?',
];

// Mock suggestions based on query
const getMockSuggestions = (query: string): string[] => {
  if (!query.trim()) {
    return popularQuestions.slice(0, 4);
  }

  const lowerQuery = query.toLowerCase();

  // Filter popular questions based on query keywords
  const keywords = lowerQuery.split(' ').filter(word => word.length > 2);
  const matched = popularQuestions.filter(q => 
    keywords.some(keyword => q.toLowerCase().includes(keyword))
  );

  if (matched.length > 0) {
    return matched.slice(0, 4);
  }

  // Fallback to keyword-based suggestions
  if (lowerQuery.includes('how much') || lowerQuery.includes('balance')) {
    return [
      'How much should I contribute?',
      'What is a retirement score?',
      'When can I withdraw?',
    ];
  }

  if (lowerQuery.includes('contribution') || lowerQuery.includes('rate')) {
    return [
      'How much should I contribute?',
      'Can I change my contribution?',
      'What is employer match?',
    ];
  }

  if (lowerQuery.includes('match') || lowerQuery.includes('employer')) {
    return [
      'What is employer match?',
      'How much should I contribute?',
      'What is vesting?',
    ];
  }

  if (lowerQuery.includes('vest') || lowerQuery.includes('vesting')) {
    return [
      'What is vesting?',
      'What is employer match?',
      'When can I withdraw?',
    ];
  }

  if (lowerQuery.includes('roth') || lowerQuery.includes('traditional')) {
    return [
      'What is a Roth 401(k)?',
      'Should I choose Roth or Traditional?',
      'What is a Traditional 401(k)?',
    ];
  }

  // Default suggestions
  return popularQuestions.slice(0, 4);
};

// Knowledge base for AI Assistant (similar to ELMO)
const knowledgeBase: Record<string, string> = {
  'what is a roth 401(k)': 'A Roth 401(k) is a retirement savings account where you contribute after-tax dollars. The major benefit is that your withdrawals in retirement are completely tax-free, including all the investment growth! This is ideal if you expect to be in a higher tax bracket in retirement.',
  'what is a traditional 401(k)': 'A Traditional 401(k) lets you contribute pre-tax dollars, which reduces your taxable income today. You\'ll pay taxes on withdrawals in retirement. This is great if you\'re in a higher tax bracket now and expect to be in a lower one when you retire.',
  'how much should i contribute': 'I recommend starting with at least 6% to capture your full employer match - that\'s free money! Ideally, aim for 10-15% of your salary including the match. You can always start smaller and increase 1% each year with our auto-increase feature.',
  'what are my investment options': 'You can choose from three portfolio strategies: Conservative (70% bonds, 30% stocks) for stability, Moderate (60% stocks, 40% bonds) for balanced growth, or Aggressive (90% stocks, 10% bonds) for maximum long-term growth. I\'ll help you pick based on your risk tolerance and time horizon!',
  'what is employer match': 'Your employer match is free money added to your 401(k)! Your company matches 50% of your contributions up to 6% of your salary. For example, if you contribute 6%, your employer adds another 3%. That\'s an instant 50% return on your investment!',
  'can i change my contribution': 'Absolutely! You can adjust your contribution percentage anytime. Many people start with the employer match amount (6%) and increase by 1% each year. Our auto-increase feature can do this automatically for you.',
  'what is a retirement score': 'Your Retirement Score (0-100) shows how well you\'re positioned for retirement based on your contributions, investment strategy, time horizon, and savings goals. Scores above 70 are considered "On Track" - the higher the better!',
  'when can i withdraw': 'You can start penalty-free withdrawals at age 59½. For Roth 401(k), withdrawals are completely tax-free. For Traditional 401(k), you\'ll pay income tax on withdrawals. There are some exceptions for hardship withdrawals, but early withdrawal generally includes a 10% penalty.',
  'what is asset allocation': 'Asset allocation is how your money is divided between stocks (higher risk, higher growth potential) and bonds (lower risk, steadier returns). A younger investor might choose 90% stocks, while someone closer to retirement might prefer 70% bonds for stability.',
  'should i choose roth or traditional': 'Great question! If you\'re younger or in a lower tax bracket now, Roth is often better - you\'ll likely be in a higher bracket later. If you\'re in a high tax bracket now and want immediate tax savings, Traditional might be better. I can analyze your specific situation!',
  'what happens if market drops': 'Market drops are temporary! History shows markets always recover and grow over time. If you have 20+ years until retirement, market dips are actually buying opportunities. Stay the course - your diversified portfolio is designed to handle volatility.',
  'how do i enroll': 'I\'m guiding you through enrollment right now! Just complete each step: Choose your plan type, set your contribution amount, select your investment strategy, and review everything. The whole process takes about 5-10 minutes.',
  'what fees do i pay': 'Your 401(k) has very low administrative fees (typically 0.1-0.5% annually) and fund expense ratios that vary by investment choice. These are built into your returns and are among the lowest in the industry. The employer match more than makes up for any fees!',
  'can i take a loan': 'Yes, most plans allow you to borrow up to 50% of your vested balance (max $50,000). You\'ll pay yourself back with interest. However, I generally recommend keeping this for true emergencies only, as it can impact your retirement savings growth.',
  'what is vesting': 'Vesting determines when you own your employer\'s matching contributions. You always own 100% of what YOU contribute. Employer contributions may vest over time (typically 3-6 years). Check your plan details for your specific vesting schedule.',
};

/**
 * Find best matching answer using fuzzy keyword matching
 * Similar to ELMO's findAnswer function
 */
function findAnswer(question: string): string {
  const normalizedQuestion = question.toLowerCase().trim();
  
  // Direct match
  if (knowledgeBase[normalizedQuestion]) {
    return knowledgeBase[normalizedQuestion];
  }
  
  // Fuzzy match based on keywords
  const keywords = normalizedQuestion.split(' ').filter(word => word.length > 3);
  let bestMatch = '';
  let highestScore = 0;
  
  Object.entries(knowledgeBase).forEach(([key, value]) => {
    const matchScore = keywords.filter(keyword => key.includes(keyword)).length;
    if (matchScore > highestScore) {
      highestScore = matchScore;
      bestMatch = value;
    }
  });
  
  if (highestScore > 0) {
    return bestMatch;
  }
  
  // Default response
  return "That's a great question! While I'm still learning, I can help with questions about: plan types (Roth vs Traditional), contribution amounts, investment options, employer match, retirement scores, vesting, and the enrollment process. Feel free to ask me anything about these topics!";
}

// Mock LLM responses (replace with real API)
const getMockLLMResponse = (query: string): string => {
  // Use knowledge base first
  const knowledgeAnswer = findAnswer(query);
  if (knowledgeAnswer && !knowledgeAnswer.startsWith("That's a great question!")) {
    return knowledgeAnswer;
  }

  // Fallback to keyword matching for edge cases
  const lowerQuery = query.toLowerCase();

  if (lowerQuery.includes('vest') || lowerQuery.includes('vesting')) {
    return knowledgeBase['what is vesting'] || `Vesting is the process by which you earn ownership of your employer's contributions to your retirement plan over time. Typically, you become fully vested after a certain number of years of service (often 3-5 years). Until you're fully vested, you may forfeit some or all of the employer match if you leave the company. Check your plan documents for your specific vesting schedule.`;
  }

  if (lowerQuery.includes('match') || lowerQuery.includes('employer')) {
    return knowledgeBase['what is employer match'] || `Employer matching is when your employer contributes money to your retirement account based on your contributions. For example, if your employer offers a 100% match up to 6% of your salary, and you contribute 6%, your employer will also contribute 6%. This is essentially free money and a key benefit of employer-sponsored retirement plans.`;
  }

  if (lowerQuery.includes('contribution') || lowerQuery.includes('rate')) {
    return knowledgeBase['how much should i contribute'] || `Most financial advisors recommend contributing at least enough to get your full employer match (typically 6% of your salary). However, contributing 10-15% of your salary is ideal for building a substantial retirement nest egg. The more you contribute now, the more you'll have in retirement due to compound growth over time.`;
  }

  // Return knowledge base default or fallback
  return knowledgeAnswer;
};

export const useAiAssistant = () => {
  /**
   * Get search suggestions based on partial query
   * @param query - Partial search query
   * @returns Array of suggestion strings
   */
  const getSuggestions = async (query: string): Promise<string[]> => {
    await mockDelay(200);

    if (!query.trim()) {
      return [
        'How much will I have at retirement?',
        'What contribution rate is recommended?',
        'Explain employer matching',
        'What is vesting?',
      ];
    }

    return getMockSuggestions(query);
  };

  /**
   * Query the AI assistant
   * @param query - Full user query
   * @returns AI response with metadata
   */
  const queryAssistant = async (query: string): Promise<AIQueryResult> => {
    await mockDelay(300);

    // Check if query requires deterministic calculation
    const needsCalculation =
      query.toLowerCase().includes('how much') ||
      query.toLowerCase().includes('balance') ||
      query.toLowerCase().includes('project') ||
      query.toLowerCase().includes('retirement');

    let numbers: Record<string, number> | undefined;
    let answer: string;
    let provenance: 'deterministic' | 'llm' | 'hybrid';

    if (needsCalculation) {
      // Use deterministic calculation for numeric queries
      numbers = calculateDeterministicProjection(32, 65, 85000, 6);
      const balance = numbers.projectedBalance;
      const monthly = numbers.monthlyIncome;

      answer = `Based on your current plan, you're projected to have approximately ${new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
      }).format(balance)} at retirement (age 65). This would provide approximately ${new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
      }).format(monthly)} per month in retirement income using the 4% withdrawal rule.`;

      provenance = 'deterministic';
    } else {
      // Use LLM for explanatory queries
      answer = getMockLLMResponse(query);
      provenance = 'llm';
    }

    // Calculate confidence (mock)
    const confidence = needsCalculation ? 0.95 : 0.85;

    return {
      id: `ai_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      answer,
      confidence,
      provenance,
      numbers,
      timestamp: new Date(),
    };
  };

  /**
   * Get extended explanation for a specific answer
   * @param answerId - ID of the answer to explain
   * @returns Extended explanation text
   */
  const explainAnswer = async (answerId: string): Promise<string> => {
    await mockDelay(400);

    // Mock extended explanation
    return `This answer is based on standard retirement planning principles and compound interest calculations. The projections assume a 6% annual return, 3% salary growth, and employer matching up to 6% of salary. Actual results may vary based on market performance, contribution changes, and other factors. For personalized advice, consult with a financial advisor.`;
  };

  return {
    getSuggestions,
    queryAssistant,
    explainAnswer,
  };
};

