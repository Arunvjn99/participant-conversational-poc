/**
 * Deterministic AI Insights Generator
 * 
 * Generates textual insights and confidence scores from rate history data.
 * This is a deterministic, client-side implementation for POC purposes.
 * In production, replace with actual AI/ML model integration.
 */

interface RateHistory {
  '5Y'?: number[];
  '1Y'?: number[];
  '6M'?: number[];
}

interface ReturnInsight {
  insight: string;
  confidence: number;
  action: string;
}

/**
 * Generates an AI insight based on rate history analysis
 * @param rateHistory - Object containing rate arrays for different timeframes
 * @param userContext - Optional user context (not used in deterministic version)
 * @returns Object with insight text, confidence score (0-100), and suggested action
 */
export function generateReturnInsight(
  rateHistory: RateHistory,
  userContext?: any
): ReturnInsight {
  // Priority: 5Y -> 1Y -> 6M
  const series = rateHistory['5Y'] || rateHistory['1Y'] || rateHistory['6M'] || [];
  
  if (series.length < 2) {
    return {
      insight: 'Insufficient data to generate insight. Please check back later.',
      confidence: 0,
      action: 'View account details',
    };
  }

  // Calculate average annualized growth rate
  const firstValue = series[0];
  const lastValue = series[series.length - 1];
  const periods = series.length;
  
  // Annualized growth: (last/first)^(1/periods) - 1
  // For simplicity, we'll use linear approximation for periods
  const totalGrowth = (lastValue - firstValue) / firstValue;
  const avgGrowth = totalGrowth / periods; // Simplified annualized growth
  
  // Calculate volatility (standard deviation of percent changes)
  const percentChanges: number[] = [];
  for (let i = 1; i < series.length; i++) {
    const change = (series[i] - series[i - 1]) / series[i - 1];
    percentChanges.push(change);
  }
  
  const meanChange = percentChanges.reduce((a, b) => a + b, 0) / percentChanges.length;
  const variance = percentChanges.reduce((sum, change) => {
    return sum + Math.pow(change - meanChange, 2);
  }, 0) / percentChanges.length;
  const volatility = Math.sqrt(variance);

  // Deterministic logic based on thresholds
  if (avgGrowth >= 0.06 && volatility < 0.08) {
    return {
      insight: 'Steady positive growth; your portfolio is performing well.',
      confidence: 82,
      action: 'Consider maintaining your allocation.',
    };
  } else if (
    (avgGrowth >= 0.02 && avgGrowth < 0.06) ||
    (volatility >= 0.08 && volatility < 0.14)
  ) {
    return {
      insight: 'Moderate growth with some volatility; consider small rebalancing or contribution increase.',
      confidence: 65,
      action: 'View rebalancing suggestions.',
    };
  } else if (avgGrowth < 0.02 || volatility >= 0.14) {
    return {
      insight: 'Low growth or high volatility detected; consider reviewing allocation or increasing contributions.',
      confidence: 48,
      action: 'Open AI suggestion.',
    };
  }

  // Default fallback
  return {
    insight: 'Portfolio performance analysis available. Review your investment strategy.',
    confidence: 55,
    action: 'View portfolio details.',
  };
}

export default generateReturnInsight;

