import React from 'react';
import { DollarSign, Shield, TrendingUp } from 'lucide-react';
import { Card } from './UIComponents';

export const AdvantageTilesGrid: React.FC = () => {
  const advantages = [
    {
      icon: DollarSign,
      title: 'Employer Match',
      desc: 'Get free money. We match 100% up to 6% of your salary.',
      color: 'text-blue-600',
      bg: 'bg-blue-50',
    },
    {
      icon: Shield,
      title: 'Tax Advantages',
      desc: 'Lower your taxable income now or enjoy tax-free withdrawals later.',
      color: 'text-teal-600',
      bg: 'bg-teal-50',
    },
    {
      icon: TrendingUp,
      title: 'Compound Growth',
      desc: 'Start early. Even small contributions grow significantly over time.',
      color: 'text-purple-600',
      bg: 'bg-purple-50',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {advantages.map((item, i) => (
        <Card key={i} className="group hover:border-primary/30 transition-colors">
          <div className={`w-12 h-12 ${item.bg} ${item.color} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
            <item.icon size={24} />
          </div>
          <h3 className="text-xl font-display font-bold mb-2">{item.title}</h3>
          <p className="text-gray-600 leading-relaxed">{item.desc}</p>
        </Card>
      ))}
    </div>
  );
};

