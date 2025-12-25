// src/components/RepoDashboard.jsx - FAVORITES BUTTONS REMOVED

import React, { useState } from 'react';
import { FaChartPie, FaHeartbeat, FaUsers } from 'react-icons/fa';

import RepoCard from './RepoCard';
import StarsChart from './StarsChart';
import LanguagesChart from './LanguagesChart';
import ContributorsTable from './ContributorsTable';
import CompareRepos from './CompareRepos';
import HealthScore from './HealthScore';
import CodeVelocity from './CodeVelocity';
import IssueChart from './IssueChart';
import ActivityHeatmap from './ActivityHeatmap';
import RiskAnalysis from './RiskAnalysis';

export default function RepoDashboard({
  selectedRepo,
  currentUser,
  healthData,
  healthLoading,
  healthError,
  snapshotsData,
  contributorsData
}) {
  const [activeTab, setActiveTab] = useState('overview');

  const TabButton = ({ id, label, icon: Icon }) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
        activeTab === id
          ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30 scale-105'
          : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'
      }`}
    >
      <Icon className="w-4 h-4" />
      {label}
    </button>
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Repo Card - NO FAVORITE BUTTONS */}
      <div className="flex flex-col gap-4">
        <RepoCard repo={selectedRepo} />
        {/* ✅ Favorites buttons completely removed */}
      </div>

      {/* TAB NAVIGATION */}
      <div className="flex flex-wrap justify-center gap-4 border-b border-gray-800 pb-6">
        <TabButton id="overview" label="Overview" icon={FaChartPie} />
        <TabButton id="health" label="Health & Risk" icon={FaHeartbeat} />
        <TabButton id="community" label="Community" icon={FaUsers} />
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-300">
          {healthData?.getRepoHealth && !healthLoading && !healthError && (
            <HealthScore healthData={healthData.getRepoHealth} />
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {snapshotsData?.getRepoSnapshots?.length > 0 && (
              <StarsChart snapshots={snapshotsData.getRepoSnapshots} />
            )}
            {selectedRepo?.languages?.length > 0 && (
              <LanguagesChart languages={selectedRepo.languages} />
            )}
          </div>
        </div>
      )}

      {/* TAB 2: HEALTH & RISK */}
      {activeTab === 'health' && (
        <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-300">
          {healthData?.getRepoHealth && (
            <>
              {healthData.getRepoHealth.codeVelocity && (
                <CodeVelocity
                  velocityData={healthData.getRepoHealth.codeVelocity}
                />
              )}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {healthData.getRepoHealth.riskAnalysis && (
                  <RiskAnalysis
                    riskData={healthData.getRepoHealth.riskAnalysis}
                  />
                )}
                {selectedRepo?.issueDistribution?.length > 0 && (
                  <IssueChart issues={selectedRepo.issueDistribution} />
                )}
                {selectedRepo?.commitActivity?.length > 0 && (
                  <ActivityHeatmap activity={selectedRepo.commitActivity} />
                )}
              </div>
            </>
          )}
          {healthLoading && (
            <p className="text-center text-gray-400">
              Loading health metrics...
            </p>
          )}
        </div>
      )}

      {/* TAB 3: COMMUNITY */}
      {activeTab === 'community' && (
        <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-300">
          {contributorsData?.getContributors?.length > 0 && (
            <ContributorsTable contributors={contributorsData.getContributors} />
          )}
          <CompareRepos />
        </div>
      )}
    </div>
  );
}
