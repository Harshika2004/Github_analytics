import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { FaShieldAlt, FaExclamationTriangle } from 'react-icons/fa';

export default function RiskAnalysis({ riskData }) {
  if (!riskData) return null;
  const { busFactor, issueAge } = riskData;

  // Risk Level Logic
  const getRiskLevel = (score) => {
    if (score > 60) return { label: 'HIGH RISK', color: '#ef4444' }; // Red
    if (score > 30) return { label: 'MODERATE', color: '#eab308' }; // Yellow
    return { label: 'HEALTHY', color: '#22c55e' }; // Green
  };

  const risk = getRiskLevel(busFactor);

  // Gauge Data
  const gaugeData = [
    { name: 'Risk', value: busFactor },
    { name: 'Safe', value: 100 - busFactor }
  ];

  // Issue Age Data for Bar Chart
  const ageData = [
    { name: 'New (<7d)', count: issueAge.week, color: '#22c55e' },
    { name: 'Recent (1m)', count: issueAge.month, color: '#3b82f6' },
    { name: 'Stale (6m)', count: issueAge.halfYear, color: '#f59e0b' },
    { name: 'Old (1y+)', count: issueAge.yearPlus, color: '#ef4444' },
  ];

  return (
    <div className="card min-h-[350px] flex flex-col">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 bg-gradient-to-br from-red-500 to-orange-500 rounded-lg">
            {risk.label === 'HEALTHY' ? <FaShieldAlt className="w-5 h-5 text-white" /> : <FaExclamationTriangle className="w-5 h-5 text-white" />}
        </div>
        <div>
          <h3 className="text-2xl font-bold text-white">Risk & Staleness</h3>
          <p className="text-sm text-gray-400">Bus Factor & Issue Aging</p>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-6 h-full">
        
        {/* LEFT: BUS FACTOR GAUGE */}
        <div className="flex-1 flex flex-col items-center justify-center relative bg-white/5 rounded-xl p-4">
            <h4 className="text-gray-300 text-sm mb-2 font-semibold">Bus Factor (Dependency)</h4>
            <div className="w-full h-[120px] relative">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={gaugeData}
                            cx="50%"
                            cy="100%"
                            startAngle={180}
                            endAngle={0}
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={0}
                            dataKey="value"
                            stroke="none"
                        >
                            <Cell fill={risk.color} />
                            <Cell fill="#333" />
                        </Pie>
                    </PieChart>
                </ResponsiveContainer>
                <div className="absolute bottom-0 left-0 right-0 text-center pb-2">
                    <span className="text-3xl font-bold text-white">{busFactor}%</span>
                </div>
            </div>
            <p className={`text-sm font-bold mt-2`} style={{ color: risk.color }}>{risk.label}</p>
            <p className="text-xs text-gray-500 text-center mt-1">Work done by top contributor</p>
        </div>

        {/* RIGHT: ISSUE AGING BARS */}
        <div className="flex-1 bg-white/5 rounded-xl p-4 flex flex-col">
             <h4 className="text-gray-300 text-sm mb-4 font-semibold">Issue Staleness Timeline</h4>
             <div className="flex-1 w-full h-[150px]">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={ageData} layout="vertical" margin={{ left: 10, right: 10 }}>
                        <XAxis type="number" hide />
                        <YAxis dataKey="name" type="category" width={70} tick={{fontSize: 10, fill: '#9ca3af'}} interval={0} />
                        <Tooltip cursor={{fill: 'transparent'}} contentStyle={{backgroundColor: '#000', borderRadius: '8px'}} />
                        <Bar dataKey="count" barSize={15} radius={[0, 4, 4, 0]}>
                            {ageData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
             </div>
        </div>

      </div>
    </div>
  );
}
