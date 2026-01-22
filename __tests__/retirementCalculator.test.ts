/**
 * Unit tests for retirement calculator
 */

import { projectRetirement, round } from '../lib/retirementCalculator';

describe('retirementCalculator', () => {
  describe('round', () => {
    it('should round to 2 decimal places by default', () => {
      expect(round(123.456)).toBe(123.46);
      expect(round(123.454)).toBe(123.45);
    });

    it('should round to specified decimal places', () => {
      expect(round(123.456, 1)).toBe(123.5);
      expect(round(123.456, 0)).toBe(123);
    });
  });

  describe('projectRetirement', () => {
    const baseInputs = {
      currentAge: 32,
      retirementAge: 65,
      currentBalance: 50000,
      salary: 75000,
      contributionPct: 6,
      expectedReturnRate: 0.06,
    };

    it('should calculate projection for 6% contribution', () => {
      const result = projectRetirement(baseInputs);

      expect(result.projectedBalance).toBeGreaterThan(50000);
      expect(result.projectedAnnualIncome).toBeGreaterThan(0);
      expect(result.replacementRate).toBeGreaterThan(0);
      expect(result.totalContributions).toBeGreaterThan(0);
      expect(result.totalGrowth).toBeGreaterThan(0);
    });

    it('should calculate projection for 10% contribution', () => {
      const result = projectRetirement({
        ...baseInputs,
        contributionPct: 10,
      });

      expect(result.projectedBalance).toBeGreaterThan(
        projectRetirement(baseInputs).projectedBalance
      );
      expect(result.totalContributions).toBeGreaterThan(
        projectRetirement(baseInputs).totalContributions
      );
    });

    it('should handle edge case: retirement age <= current age', () => {
      const result = projectRetirement({
        ...baseInputs,
        retirementAge: 30,
      });

      expect(result.projectedBalance).toBe(baseInputs.currentBalance);
      expect(result.projectedAnnualIncome).toBe(baseInputs.currentBalance * 0.04);
      expect(result.totalContributions).toBe(0);
      expect(result.totalGrowth).toBe(0);
    });

    it('should handle retirement age equal to current age', () => {
      const result = projectRetirement({
        ...baseInputs,
        retirementAge: 32,
      });

      expect(result.projectedBalance).toBe(baseInputs.currentBalance);
    });

    it('should include employer match in calculations', () => {
      const result = projectRetirement({
        ...baseInputs,
        employerMatchPct: 0.5,
        employerMatchLimit: 0.06,
      });

      expect(result.projectedBalance).toBeGreaterThan(
        projectRetirement({
          ...baseInputs,
          employerMatchPct: 0,
        }).projectedBalance
      );
    });

    it('should account for salary growth', () => {
      const result = projectRetirement({
        ...baseInputs,
        salaryGrowthRate: 0.03,
      });

      expect(result.finalSalary).toBeGreaterThan(baseInputs.salary);
    });

    it('should return valid replacement rate', () => {
      const result = projectRetirement(baseInputs);

      expect(result.replacementRate).toBeGreaterThan(0);
      expect(result.replacementRate).toBeLessThanOrEqual(200); // Reasonable upper bound
    });
  });
});

