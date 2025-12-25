import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { FaTags } from 'react-icons/fa';

export default function IssueChart({ issues }) {
  // Agar data nahi hai ya empty array hai toh render mat karo
  if (!issues || issues.length === 0) return null;

  // Custom tooltip for better UI
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="glass-effect rounded-xl p-3 border border-white/20 shadow-xl backdrop-blur-md bg-black/60">
          <p className="font-bold text-white">{payload[0].name}</p>
          <p className="text-sm text-gray-300">Count: {payload[0].value}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="card h-full min-h-[400px] flex flex-col">
      {/* Header Section */}
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-gradient-to-br from-orange-500 to-red-500 rounded-lg shadow-lg">
          <FaTags className="w-5 h-5 text-white" />
        </div>
        <div>
          <h3 className="text-2xl font-bold text-white">Issue Analysis</h3>
          <p className="text-sm text-gray-400">Top labels in open issues</p>
        </div>
      </div>

      {/* Chart Section */}
      <div className="flex-1 w-full">
        <ResponsiveContainer width="100%" height="100%" minHeight={300}>
          <PieChart>
            <Pie
              data={issues}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
              paddingAngle={5}
              dataKey="count"
              stroke="none"
            >
              {issues.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={entry.color || '#8884d8'} // Fallback color
                  style={{ filter: 'drop-shadow(0px 0px 4px rgba(0,0,0,0.5))' }}
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend 
              layout="vertical" 
              verticalAlign="middle" 
              align="right"
              iconType="circle"
              wrapperStyle={{ color: '#9ca3af', fontSize: '12px', paddingLeft: '10px' }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Insight Text Footer */}
      <div className="mt-4 p-3 rounded-xl bg-white/5 border border-white/10 text-center">
        <p className="text-sm text-gray-300">
          Most common label: <span className="font-bold text-white" style={{ color: issues[0]?.color }}>{issues[0]?.name}</span>
        </p>
      </div>
    </div>
  );
}
