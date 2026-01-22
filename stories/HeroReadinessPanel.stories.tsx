/**
 * Storybook Stories for HeroReadinessPanel
 */

import type { Meta, StoryObj } from '@storybook/react';
import { HeroReadinessPanel } from '../components/HeroReadinessPanel';

const meta: Meta<typeof HeroReadinessPanel> = {
  title: 'Components/HeroReadinessPanel',
  component: HeroReadinessPanel,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['ontrack', 'attention', 'atrisk'],
    },
    readinessScore: {
      control: { type: 'range', min: 0, max: 100, step: 1 },
    },
    goalProgressPct: {
      control: { type: 'range', min: 0, max: 100, step: 1 },
    },
    projectedBalance: {
      control: { type: 'number', min: 0, max: 5000000, step: 10000 },
    },
    monthlyIncome: {
      control: { type: 'number', min: 0, max: 10000, step: 100 },
    },
    replacementRate: {
      control: { type: 'number', min: 0, max: 100, step: 1 },
    },
  },
};

export default meta;
type Story = StoryObj<typeof HeroReadinessPanel>;

// OnTrack Variant
export const OnTrack: Story = {
  args: {
    projectedBalance: 1250000,
    monthlyIncome: 4200,
    replacementRate: 59,
    readinessScore: 72,
    goalProgressPct: 72,
    variant: 'ontrack',
    onSimulateClick: () => console.log('Simulate clicked'),
    onDownloadClick: () => console.log('Download clicked'),
  },
};

// Needs Attention Variant
export const NeedsAttention: Story = {
  args: {
    projectedBalance: 800000,
    monthlyIncome: 2800,
    replacementRate: 45,
    readinessScore: 55,
    goalProgressPct: 55,
    variant: 'attention',
  },
};

// At Risk Variant
export const AtRisk: Story = {
  args: {
    projectedBalance: 500000,
    monthlyIncome: 1800,
    replacementRate: 30,
    readinessScore: 35,
    goalProgressPct: 35,
    variant: 'atrisk',
  },
};

// High Performance
export const HighPerformance: Story = {
  args: {
    projectedBalance: 2500000,
    monthlyIncome: 8500,
    replacementRate: 95,
    readinessScore: 95,
    goalProgressPct: 95,
    variant: 'ontrack',
  },
};

// Low Performance
export const LowPerformance: Story = {
  args: {
    projectedBalance: 300000,
    monthlyIncome: 1200,
    replacementRate: 25,
    readinessScore: 25,
    goalProgressPct: 25,
    variant: 'atrisk',
  },
};

