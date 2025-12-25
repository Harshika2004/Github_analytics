import React, { useState, useEffect } from 'react';
import { useLazyQuery, useQuery } from '@apollo/client';
import Layout from './components/Layout';
import SearchBar from './components/SearchBar';
import RepoDashboard from './components/RepoDashboard';
import AuthForm from './components/AuthForm';
import {
  SEARCH_REPO,
  GET_REPO_SNAPSHOTS,
  GET_CONTRIBUTORS,
  GET_REPO_HEALTH
} from './graphql/queries';
import { MY_FAVORITES } from './graphql/favorites';
import { FaRocket, FaGithub, FaExclamationCircle, FaLock } from 'react-icons/fa';

export default function App() {
  const [selectedRepo, setSelectedRepo] = useState(null);
  const [error, setError] = useState(null);

  // 🔐 Auth state
  const [showAuth, setShowAuth] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [currentUser, setCurrentUser] = useState(() => {
    const stored = localStorage.getItem('user');
    return stored ? JSON.parse(stored) : null;
  });

  // mode switch event
  useEffect(() => {
    const handler = e => setAuthMode(e.detail);
    window.addEventListener('switch-auth-mode', handler);
    return () => window.removeEventListener('switch-auth-mode', handler);
  }, []);

  // ⭐ My favourites
  const { data: favData } = useQuery(MY_FAVORITES, {
    skip: !localStorage.getItem('token')
  });

  // Queries (same as before)
  const [getSnapshots, { data: snapshotsData }] = useLazyQuery(
    GET_REPO_SNAPSHOTS,
    { onError: err => console.error('Snapshots error:', err) }
  );

  const [getContributors, { data: contributorsData }] = useLazyQuery(
    GET_CONTRIBUTORS,
    { onError: err => console.error('Contributors error:', err) }
  );

  const [
    getHealth,
    { data: healthData, loading: healthLoading, error: healthError }
  ] = useLazyQuery(GET_REPO_HEALTH, {
    onError: err => console.error('⚠️ Health score fetch failed:', err.message),
    fetchPolicy: 'network-only'
  });

  const [searchRepo, { loading: repoLoading }] = useLazyQuery(SEARCH_REPO, {
    onCompleted: data => {
      console.log('✅ Search completed:', data);
      if (data && data.searchRepo) {
        setSelectedRepo(data.searchRepo);
        setError(null);
        const { fullName, owner, name } = data.searchRepo;
        getSnapshots({ variables: { fullName, days: 30 } });
        getContributors({ variables: { fullName, limit: 10 } });
        getHealth({ variables: { owner, name } });
      } else {
        setError('Repository not found or private');
      }
    },
    onError: err => {
      console.error('❌ Search error:', err);
      setError(err.message);
    }
  });

  const handleSearch = (owner, name) => {
    console.log('🔍 Searching for:', owner, '/', name);
    setError(null);
    setSelectedRepo(null);
    searchRepo({ variables: { owner, name } });
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setCurrentUser(null);
    setSelectedRepo(null); // 👈 Clear repo on logout
  };

  return (
    <Layout>
      {/* Top-right auth bar */}
      <div className="flex justify-end mb-4">
        {currentUser ? (
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-300">
              Logged in as <span className="font-semibold">{currentUser.name}</span>
            </span>
            <button className="btn-secondary text-sm" onClick={handleLogout}>
              Logout
            </button>
          </div>
        ) : (
          <div className="flex gap-2">
            <button
              className="btn-secondary text-sm"
              onClick={() => {
                setAuthMode('login');
                setShowAuth(true);
              }}
            >
              Login
            </button>
            <button
              className="btn-primary text-sm"
              onClick={() => {
                setAuthMode('signup');
                setShowAuth(true);
              }}
            >
              Sign up
            </button>
          </div>
        )}
      </div>

      <div className="space-y-12">
        {/* Hero + My Favourites */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 py-12 md:py-20">
          <div className="lg:col-span-2 text-center lg:text-left space-y-6">
            <div className="inline-block">
              <div className="p-4 bg-gradient-to-br from-purple-500 to-pink-500 rounded-3xl shadow-2xl animate-float">
                <FaRocket className="w-12 h-12 md:w-16 md:h-16 text-white" />
              </div>
            </div>
            <h2 className="text-5xl md:text-7xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent leading-tight">
              Analyze Any GitHub
              <br />
              Repository
            </h2>
            <p className="text-gray-400 text-xl md:text-2xl max-w-3xl leading-relaxed mx-auto lg:mx-0">
              Get deep insights on stars, forks, contributors, language distribution, and historical growth trends
            </p>
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-4">
              <div className="flex items-center gap-2 glass-effect px-4 py-2 rounded-full">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <span className="text-sm text-gray-300">Real-time Data</span>
              </div>
              <div className="flex items-center gap-2 glass-effect px-4 py-2 rounded-full">
                <FaGithub className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-300">GitHub API v4</span>
              </div>
            </div>
          </div>

          {/* My Favourites */}
          {currentUser && favData?.myFavorites?.length > 0 && (
            <div className="card h-fit">
              <h3 className="text-lg font-semibold text-white mb-3">My Favourite Repositories</h3>
              <ul className="space-y-2">
                {favData.myFavorites.map(repo => (
                  <li key={repo.id}>
                    <button
                      className="text-sm text-purple-300 hover:underline text-left"
                      onClick={() => {
                        const [owner, name] = repo.fullName.split('/');
                        handleSearch(owner, name);
                      }}
                    >
                      {repo.fullName} – ⭐ {repo.stars}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* 🔥 MAIN CHANGE: Login check for Search */}
        {currentUser ? (
          <>
            <SearchBar onSearch={handleSearch} loading={repoLoading} />
            
            {/* Error Display */}
            {error && (
              <div className="card bg-gradient-to-r from-red-500/20 to-pink-500/20 border-red-500/50">
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-red-500/20 rounded-xl">
                    <FaExclamationCircle className="w-6 h-6 text-red-400" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-red-400 mb-2">Error Occurred</h3>
                    <p className="text-white mb-4">{error}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Loading */}
            {repoLoading && (
              <div className="text-center py-20">
                <div className="inline-block relative">
                  <div className="w-16 h-16 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
                </div>
                <p className="mt-6 text-gray-400 text-lg">Loading repository data...</p>
              </div>
            )}

            {/* Repo Dashboard */}
            {selectedRepo && (
              <RepoDashboard
                selectedRepo={selectedRepo}
                currentUser={currentUser}
                healthData={healthData}
                healthLoading={healthLoading}
                healthError={healthError}
                snapshotsData={snapshotsData}
                contributorsData={contributorsData}
              />
            )}
          </>
        ) : (
          /* 👈 LOGIN REQUIRED SCREEN */
          <div className="text-center py-20">
            <FaLock className="w-24 h-24 text-gray-500 mx-auto mb-8 opacity-50" />
            <h2 className="text-4xl font-bold text-white mb-6">🔐 Login Required</h2>
            <p className="text-gray-400 text-xl mb-12 max-w-2xl mx-auto leading-relaxed">
              Please login to search and analyze GitHub repositories. 
              Unlock deep insights, health scores, and save your favorites.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                className="btn-primary px-12 py-4 text-xl"
                onClick={() => {
                  setAuthMode('login');
                  setShowAuth(true);
                }}
              >
                Login Now
              </button>
              <button
                className="btn-secondary px-12 py-4 text-xl"
                onClick={() => {
                  setAuthMode('signup');
                  setShowAuth(true);
                }}
              >
                Create Account
              </button>
            </div>
          </div>
        )}

        {/* Empty state (sirf login users ke liye) */}
        {currentUser && !selectedRepo && !repoLoading && !error && (
          <div className="text-center py-20">
            <div className="max-w-2xl mx-auto space-y-6">
              <div className="text-6xl">🔍</div>
              <h3 className="text-2xl font-bold text-white">Start Exploring Repositories</h3>
              <p className="text-gray-400 text-lg">
                Search for any public GitHub repository to see detailed analytics
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-6">
                {[
                  { owner: 'facebook', name: 'react' },
                  { owner: 'microsoft', name: 'vscode' },
                  { owner: 'vercel', name: 'next.js' }
                ].map(repo => (
                  <button
                    key={`${repo.owner}/${repo.name}`}
                    onClick={() => handleSearch(repo.owner, repo.name)}
                    className="btn-secondary text-sm"
                  >
                    {repo.owner}/{repo.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Auth modal */}
      {showAuth && (
        <AuthForm
          mode={authMode}
          onClose={() => setShowAuth(false)}
          onSuccess={user => setCurrentUser(user)}
        />
      )}
    </Layout>
  );
}
