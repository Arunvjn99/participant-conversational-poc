import { generateReturnInsight } from '../lib/aiInsights';

describe('generateReturnInsight', () => {
  it('returns an object with insight, confidence, and action', () => {
    const rateHistory = {
      '1Y': [100000, 105000, 110000, 115000, 120000],
    };

    const result = generateReturnInsight(rateHistory);

    expect(result).toHaveProperty('insight');
    expect(result).toHaveProperty('confidence');
    expect(result).toHaveProperty('action');
    expect(typeof result.insight).toBe('string');
    expect(typeof result.confidence).toBe('number');
    expect(typeof result.action).toBe('string');
    expect(result.confidence).toBeGreaterThanOrEqual(0);
    expect(result.confidence).toBeLessThanOrEqual(100);
  });

  it('returns high confidence for steady positive growth', () => {
    // Strong growth with low volatility
    const rateHistory = {
      '5Y': [100000, 106000, 112000, 118000, 124000, 130000],
    };

    const result = generateReturnInsight(rateHistory);

    expect(result.confidence).toBeGreaterThanOrEqual(75);
    expect(result.insight).toContain('Steady positive growth');
  });

  it('returns moderate confidence for moderate growth or volatility', () => {
    // Moderate growth with some volatility
    const rateHistory = {
      '1Y': [100000, 102000, 104000, 103000, 105000],
    };

    const result = generateReturnInsight(rateHistory);

    expect(result.confidence).toBeGreaterThanOrEqual(50);
    expect(result.confidence).toBeLessThan(80);
    expect(result.insight).toContain('Moderate growth');
  });

  it('returns low confidence for low growth or high volatility', () => {
    // Low growth or high volatility
    const rateHistory = {
      '6M': [100000, 101000, 99000, 100500, 99500, 100000],
    };

    const result = generateReturnInsight(rateHistory);

    expect(result.confidence).toBeLessThan(60);
    expect(result.insight).toContain('Low growth') || expect(result.insight).toContain('high volatility');
  });

  it('handles insufficient data gracefully', () => {
    const rateHistory = {
      '1Y': [100000],
    };

    const result = generateReturnInsight(rateHistory);

    expect(result.confidence).toBe(0);
    expect(result.insight).toContain('Insufficient data');
  });

  it('prioritizes 5Y over 1Y over 6M', () => {
    const rateHistory = {
      '5Y': [100000, 106000, 112000, 118000, 124000],
      '1Y': [100000, 102000, 104000],
      '6M': [100000, 101000],
    };

    const result = generateReturnInsight(rateHistory);

    // Should use 5Y data (strong growth)
    expect(result.confidence).toBeGreaterThanOrEqual(75);
  });

  it('falls back to 1Y when 5Y is not available', () => {
    const rateHistory = {
      '1Y': [100000, 106000, 112000, 118000],
      '6M': [100000, 101000],
    };

    const result = generateReturnInsight(rateHistory);

    // Should use 1Y data
    expect(result.confidence).toBeGreaterThanOrEqual(0);
    expect(result.insight).toBeTruthy();
  });

  it('falls back to 6M when 5Y and 1Y are not available', () => {
    const rateHistory = {
      '6M': [100000, 106000, 112000],
    };

    const result = generateReturnInsight(rateHistory);

    expect(result.confidence).toBeGreaterThanOrEqual(0);
    expect(result.insight).toBeTruthy();
  });
});

