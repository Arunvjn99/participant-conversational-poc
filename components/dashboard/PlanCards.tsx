import React from 'react';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';
import { IconArrowRight } from './Icons';

interface Plan {
  id: string;
  name: string;
  type: string;
  totalBalance: number;
  vestedBalance: number;
  returns: {
    '5Y'?: number[];
    '1Y'?: number[];
    '6M'?: number[];
  };
  contributionPct?: number;
  employerMatch?: string;
}

interface PlanCardsProps {
  plans: Plan[];
  onViewDetails: (planId: string) => void;
}

const PlanCard = ({ plan, onViewDetails }: { plan: Plan; onViewDetails: (id: string) => void }) => {
  const sparklineData = plan.returns['6M'] || plan.returns['1Y'] || plan.returns['5Y'] || [];
  const chartData = sparklineData.map((val, idx) => ({ val, index: idx }));
  
  // Color schemes based on plan type
  const colorSchemes: Record<string, { gradient: string; accent: string }> = {
    '401(k)': { gradient: 'from-blue-500 to-cyan-400', accent: '#3B82F6' },
    'Roth 401(k)': { gradient: 'from-purple-500 to-pink-400', accent: '#A855F7' },
    'HSA': { gradient: 'from-teal-500 to-emerald-400', accent: '#10B981' },
  };
  
  const scheme = colorSchemes[plan.type] || colorSchemes['401(k)'];
  const contributionType = plan.type.includes('Roth') ? 'Roth' : plan.type.includes('HSA') ? 'HSA' : 'Pre-Tax';

  return (
    <div 
      className="min-w-[340px] bg-white/60 backdrop-blur-lg rounded-2xl border border-white/50 shadow-sm p-6 flex flex-col relative overflow-hidden group hover:shadow-[0_10px_40px_rgba(0,0,0,0.08)] hover:-translate-y-1 transition-all duration-300 cursor-pointer"
      onClick={() => onViewDetails(plan.id)}
    >
      {/* Gradient Border Line */}
      <div className={`absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r ${scheme.gradient}`}></div>
      
      <div className="flex justify-between items-start mb-5 relative z-10">
        <div className="flex flex-col gap-1">
          <h3 className="text-base font-bold text-gray-900 leading-tight">{plan.name}</h3>
          <span className="text-[10px] font-bold tracking-wide text-gray-500 uppercase bg-gray-100/80 px-2 py-0.5 rounded-md w-fit">{plan.type}</span>
        </div>
        <button 
          className="w-8 h-8 rounded-full bg-white border border-gray-100 flex items-center justify-center text-gray-400 hover:text-blue-600 hover:border-blue-200 transition-colors shadow-sm"
          onClick={(e) => {
            e.stopPropagation();
            onViewDetails(plan.id);
          }}
        >
          <IconArrowRight className="w-4 h-4"/>
        </button>
      </div>

      <div className="flex justify-between items-end relative z-10 mt-2 mb-4">
        <div>
          <div className="text-2xl font-bold text-gray-900 tracking-tight">${plan.vestedBalance.toLocaleString()}</div>
          <div className="text-xs font-semibold text-gray-500 mt-0.5">Vested Balance</div>
        </div>
        <div className="text-right">
          <div className="text-base font-bold text-gray-400">${plan.totalBalance.toLocaleString()}</div>
          <div className="text-[10px] font-semibold text-gray-400 uppercase">Total</div>
        </div>
      </div>

      <div className="flex items-center gap-4 relative z-10 mt-1">
        <div className="px-2 py-1 bg-white/50 rounded-md border border-gray-100 text-[10px] font-medium text-gray-500">
          Type: {contributionType}
        </div>
        {plan.employerMatch && (
          <div className="px-2 py-1 bg-green-50/50 rounded-md border border-green-100 text-[10px] font-medium text-green-700">
            Match: {plan.employerMatch}
          </div>
        )}
      </div>

      {/* Sparkline */}
      {chartData.length > 0 && (
        <div className="absolute bottom-0 left-0 right-0 h-20 opacity-20 pointer-events-none translate-y-3">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id={`gradient-${plan.id}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={scheme.accent} stopOpacity={0.8}/>
                  <stop offset="100%" stopColor={scheme.accent} stopOpacity={0}/>
                </linearGradient>
              </defs>
              <Area type="monotone" dataKey="val" stroke={scheme.accent} strokeWidth={2} fill={`url(#gradient-${plan.id})`} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export const PlanCards: React.FC<PlanCardsProps> = ({ plans, onViewDetails }) => {
  return (
    <div className="w-full flex gap-3 sm:gap-4 overflow-x-auto pb-2 scrollbar-hide -mx-4 sm:mx-0 px-4 sm:px-0">
        {plans.map((plan) => (
          <PlanCard key={plan.id} plan={plan} onViewDetails={onViewDetails} />
        ))}
        {/* Add Plan Button */}
        <div className="min-w-[100px] flex items-center justify-center flex-shrink-0">
          <button className="w-14 h-14 rounded-full border-2 border-dashed border-gray-300 flex items-center justify-center text-gray-400 hover:border-blue-400 hover:text-blue-500 transition-colors bg-white/40">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"/>
            </svg>
          </button>
        </div>
    </div>
  );
};
