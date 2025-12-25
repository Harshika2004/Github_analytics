import React from 'react';
import { FaHeartbeat, FaCheck, FaTimes } from 'react-icons/fa';

export default function HealthScore({ healthData }) {
  if (!healthData) return null;

  // Safe Access Helpers
  const score = healthData.score || 0;
  const grade = healthData.grade || 'N/A';
  const breakdown = healthData.breakdown || {}; // 👈 Default empty object if null

  // Color logic based on score
  const getScoreColor = (s) => {
    if (s >= 80) return 'text-green-400';
    if (s >= 50) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getGradeColor = (g) => {
    if (['A+', 'A'].includes(g)) return 'bg-green-500';
    if (['B+', 'B'].includes(g)) return 'bg-blue-500';
    if (['C+', 'C'].includes(g)) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <div className="card relative overflow-hidden">
      {/* Background Glow */}
      <div className={`absolute top-0 right-0 w-64 h-64 bg-gradient-to-br ${getScoreColor(score).replace('text-', 'from-')}/10 to-transparent rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none`}></div>

      <div className="flex flex-col md:flex-row gap-8 items-center">
        
        {/* Score Circle */}
        <div className="relative group">
          <div className="w-40 h-40 rounded-full border-8 border-white/5 flex items-center justify-center relative">
            <div className={`absolute inset-0 rounded-full border-8 border-t-${getScoreColor(score).split('-')[1]}-500 border-transparent animate-spin-slow opacity-50`}></div>
            <div className="text-center z-10">
              <span className={`text-5xl font-bold ${getScoreColor(score)}`}>
                {score}
              </span>
              <p className="text-xs text-gray-400 mt-1">HEALTH SCORE</p>
            </div>
          </div>
          <div className={`absolute -bottom-2 -right-2 w-12 h-12 rounded-full ${getGradeColor(grade)} flex items-center justify-center text-white font-bold text-xl shadow-lg border-4 border-[#0f172a]`}>
            {grade}
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="flex-1 w-full">
          <div className="flex items-center gap-3 mb-6">
            <FaHeartbeat className="w-6 h-6 text-pink-500" />
            <h3 className="text-2xl font-bold text-white">Repository Health</h3>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* 👇 Safe Access: breakdown.prManagement || 0 */}
            <MetricBar label="PR Management" score={breakdown.prManagement || 0} />
            <MetricBar label="Issue Handling" score={breakdown.issueManagement || 0} />
            <MetricBar label="Security" score={breakdown.security || 0} />
            <MetricBar label="Documentation" score={breakdown.documentation || 0} />
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricBar({ label, score }) {
  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="text-gray-400">{label}</span>
        <span className="text-white font-medium">{score}/100</span>
      </div>
      <div className="h-2 bg-white/5 rounded-full overflow-hidden">
        <div 
          className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all duration-1000 ease-out"
          style={{ width: `${score}%` }}
        ></div>
      </div>
    </div>
  );
}
