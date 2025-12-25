import React from 'react';
import { FaTachometerAlt, FaCodeBranch, FaCheckCircle, FaHistory, FaExchangeAlt } from 'react-icons/fa';

export default function CodeVelocity({ velocityData }) {
  if (!velocityData) return null;

  const metrics = [
    {
      label: 'Avg PR Merge Time',
      value: `${Math.round(velocityData.avgPRMergeTime)} hrs`,
      desc: 'Time to merge code',
      icon: <FaCodeBranch className="w-5 h-5 text-blue-400" />,
      color: 'from-blue-500/20 to-blue-600/5'
    },
    {
      label: 'Avg Issue Close Time',
      value: `${Math.round(velocityData.avgIssueCloseTime)} days`,
      desc: 'Time to resolve issues',
      icon: <FaCheckCircle className="w-5 h-5 text-green-400" />,
      color: 'from-green-500/20 to-green-600/5'
    },
    {
      label: 'Commit Frequency',
      value: `${Math.round(velocityData.commitFrequency)}/week`,
      desc: 'Active coding pace',
      icon: <FaHistory className="w-5 h-5 text-purple-400" />,
      color: 'from-purple-500/20 to-purple-600/5'
    },
    {
      label: 'PR Throughput',
      value: velocityData.prThroughput,
      desc: 'Merged PRs count',
      icon: <FaExchangeAlt className="w-5 h-5 text-pink-400" />,
      color: 'from-pink-500/20 to-pink-600/5'
    }
  ];

  return (
    <div className="card animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-gradient-to-br from-orange-400 to-red-500 rounded-lg shadow-lg">
          <FaTachometerAlt className="w-5 h-5 text-white" />
        </div>
        <div>
          <h3 className="text-2xl font-bold text-white">Code Velocity</h3>
          <p className="text-sm text-gray-400">Development speed & efficiency metrics</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((metric, index) => (
          <div 
            key={index}
            className={`p-4 rounded-xl bg-gradient-to-br ${metric.color} border border-white/5 hover:border-white/10 transition-all hover:-translate-y-1`}
          >
            <div className="flex justify-between items-start mb-2">
              <span className="text-gray-400 text-sm font-medium">{metric.label}</span>
              {metric.icon}
            </div>
            <div className="text-2xl font-bold text-white mb-1">
              {metric.value}
            </div>
            <div className="text-xs text-gray-500">
              {metric.desc}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
