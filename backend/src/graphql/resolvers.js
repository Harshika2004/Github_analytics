// // Auth imports
// import bcrypt from 'bcrypt';
// import jwt from 'jsonwebtoken';
// import User from '../models/User.js';

// const JWT_SECRET = process.env.JWT_SECRET || 'supersecret';

// // Existing imports
// import Repo from '../models/Repo.js';
// import RepoSnapshot from '../models/RepoSnapshot.js';
// import Contributor from '../models/Contributor.js';
// import {
//   fetchRepoDetails,
//   fetchContributors,
//   fetchIssuesAndPRs,
//   fetchRepoHealthMetrics,
//   fetchCommitActivity
// } from '../services/githubService.js';

// export const resolvers = {
//   Query: {
//     searchRepo: async (_, { owner, name }) => {
//       try {
//         let repo = await Repo.findOne({ owner, name });
//         const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);

//         if (!repo || !repo.lastFetched || repo.lastFetched < oneHourAgo) {
//           console.log('🔄 Fetching fresh data from GitHub...');
//           const repoData = await fetchRepoDetails(owner, name);
//           const activity = await fetchCommitActivity(owner, name);
//           repoData.commitActivity = activity;

//           if (repo) {
//             Object.assign(repo, repoData);
//             repo.lastFetched = new Date();
//             await repo.save();
//           } else {
//             repo = await Repo.create(repoData);
//           }

//           const contributors = await fetchContributors(owner, name);
//           await Contributor.deleteMany({ repoId: repo._id });
//           if (contributors.length > 0) {
//             await Contributor.insertMany(
//               contributors.map(c => ({
//                 repoId: repo._id,
//                 fullName: `${owner}/${name}`,
//                 ...c
//               }))
//             );
//           }
//         }

//         const todayStart = new Date();
//         todayStart.setHours(0, 0, 0, 0);

//         const existingSnapshot = await RepoSnapshot.findOne({
//           fullName: `${owner}/${name}`,
//           timestamp: { $gte: todayStart }
//         });

//         if (!existingSnapshot) {
//           await RepoSnapshot.create({
//             repoId: repo._id,
//             fullName: repo.fullName,
//             stars: repo.stars,
//             forks: repo.forks,
//             openIssues: repo.openIssues,
//             timestamp: new Date()
//           });
//           console.log('✅ New Daily Snapshot Saved!');
//         }

//         return repo;
//       } catch (error) {
//         throw new Error(`Failed to fetch repo: ${error.message}`);
//       }
//     },

//     getRepo: async (_, { id }) => {
//       return await Repo.findById(id);
//     },

//     getRepoSnapshots: async (_, { fullName, days = 30 }) => {
//       const startDate = new Date();
//       startDate.setDate(startDate.getDate() - days);

//       return await RepoSnapshot.find({
//         fullName,
//         timestamp: { $gte: startDate }
//       }).sort({ timestamp: 1 });
//     },

//     getContributors: async (_, { fullName, limit = 20 }) => {
//       const repo = await Repo.findOne({ fullName });
//       if (!repo) throw new Error('Repository not found');

//       return await Contributor.find({ repoId: repo._id })
//         .sort({ contributions: -1 })
//         .limit(limit);
//     },

//     compareRepos: async (_, { repos }) => {
//       const results = [];

//       for (const fullName of repos) {
//         const [owner, name] = fullName.split('/');
//         let repo = await Repo.findOne({ owner, name });
//         if (!repo) {
//           const repoData = await fetchRepoDetails(owner, name);
//           repo = await Repo.create(repoData);
//         }
//         results.push(repo);
//       }

//       return results;
//     },

//     getRepoHealth: async (_, { owner, name }) => {
//       try {
//         const metrics = await fetchRepoHealthMetrics(owner, name);
//         if (!metrics) throw new Error('No metrics returned');
//         return metrics;
//       } catch (error) {
//         console.error('Health Error (Falling back to dummy data):', error.message);

//         return {
//           score: 0,
//           grade: 'N/A',
//           breakdown: {
//             prManagement: 0,
//             issueManagement: 0,
//             codeActivity: 0,
//             documentation: 0,
//             security: 0,
//             maintenance: 0
//           },
//           codeVelocity: {
//             avgPRMergeTime: 0,
//             avgIssueCloseTime: 0,
//             avgIssueResponseTime: 0,
//             commitFrequency: 0,
//             codeChurnRate: 0,
//             prThroughput: 0,
//             issueResolutionRate: 0
//           },
//           qualityMetrics: {
//             prReviewRate: 0,
//             documentationScore: 0,
//             securityScore: 0,
//             maintenanceScore: 0
//           },
//           insights: ['Data unavailable due to error']
//         };
//       }
//     }
//   },

//   Mutation: {
//     // ✅ NEW: Signup resolver
//     signup: async (_, { name, email, password }) => {
//       const existing = await User.findOne({ email });
//       if (existing) {
//         throw new Error('User already exists with this email');
//       }

//       const saltRounds = 10;
//       const passwordHash = await bcrypt.hash(password, saltRounds); // password hashing best practice [web:176][web:182]

//       const user = await User.create({ name, email, passwordHash });

//       const token = jwt.sign(
//         { userId: user._id },
//         JWT_SECRET,
//         { expiresIn: '7d' } // typical JWT expiry [web:174]
//       );

//       return {
//         token,
//         user: {
//           id: user._id.toString(),
//           name: user.name,
//           email: user.email
//         }
//       };
//     },

//     // ✅ NEW: Login resolver
//     login: async (_, { email, password }) => {
//       const user = await User.findOne({ email });
//       if (!user) throw new Error('No user found with this email');

//       const valid = await bcrypt.compare(password, user.passwordHash); // bcrypt compare for verification [web:179]
//       if (!valid) throw new Error('Invalid password');

//       const token = jwt.sign(
//         { userId: user._id },
//         JWT_SECRET,
//         { expiresIn: '7d' }
//       );

//       return {
//         token,
//         user: {
//           id: user._id.toString(),
//           name: user.name,
//           email: user.email
//         }
//       };
//     },

//     // Existing refreshRepo
//     refreshRepo: async (_, { owner, name }) => {
//       try {
//         const repoData = await fetchRepoDetails(owner, name);
//         const activity = await fetchCommitActivity(owner, name);
//         repoData.commitActivity = activity;

//         let repo = await Repo.findOne({ owner, name });

//         if (repo) {
//           Object.assign(repo, repoData);
//           repo.lastFetched = new Date();
//           await repo.save();
//         } else {
//           repo = await Repo.create(repoData);
//         }

//         const contributors = await fetchContributors(owner, name);
//         await Contributor.deleteMany({ repoId: repo._id });
//         await Contributor.insertMany(
//           contributors.map(c => ({
//             repoId: repo._id,
//             fullName: `${owner}/${name}`,
//             ...c
//           }))
//         );

//         await RepoSnapshot.create({
//           repoId: repo._id,
//           fullName: repo.fullName,
//           stars: repo.stars,
//           forks: repo.forks,
//           openIssues: repo.openIssues,
//           timestamp: new Date()
//         });

//         return repo;
//       } catch (error) {
//         throw new Error(`Failed to refresh repo: ${error.message}`);
//       }
//     }
//   }
// };
// backend/src/graphql/resolvers.js

// Auth imports
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const JWT_SECRET = process.env.JWT_SECRET || 'supersecret';

// Existing imports
import Repo from '../models/Repo.js';
import RepoSnapshot from '../models/RepoSnapshot.js';
import Contributor from '../models/Contributor.js';
import {
  fetchRepoDetails,
  fetchContributors,
  fetchIssuesAndPRs,
  fetchRepoHealthMetrics,
  fetchCommitActivity
} from '../services/githubService.js';

export const resolvers = {
  Query: {
    // ⭐ NEW: current user favourites (login required)
    myFavorites: async (_, __, { userId }) => {
      if (!userId) {
        throw new Error('Not authenticated');
      }

      const user = await User.findById(userId).populate('favorites');
      if (!user) {
        throw new Error('User not found');
      }

      return user.favorites || [];
    },

    searchRepo: async (_, { owner, name }) => {
      try {
        let repo = await Repo.findOne({ owner, name });
        const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);

        if (!repo || !repo.lastFetched || repo.lastFetched < oneHourAgo) {
          console.log('🔄 Fetching fresh data from GitHub...');
          const repoData = await fetchRepoDetails(owner, name);
          const activity = await fetchCommitActivity(owner, name);
          repoData.commitActivity = activity;

          if (repo) {
            Object.assign(repo, repoData);
            repo.lastFetched = new Date();
            await repo.save();
          } else {
            repo = await Repo.create(repoData);
          }

          const contributors = await fetchContributors(owner, name);
          await Contributor.deleteMany({ repoId: repo._id });
          if (contributors.length > 0) {
            await Contributor.insertMany(
              contributors.map(c => ({
                repoId: repo._id,
                fullName: `${owner}/${name}`,
                ...c
              }))
            );
          }
        }

        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);

        const existingSnapshot = await RepoSnapshot.findOne({
          fullName: `${owner}/${name}`,
          timestamp: { $gte: todayStart }
        });

        if (!existingSnapshot) {
          await RepoSnapshot.create({
            repoId: repo._id,
            fullName: repo.fullName,
            stars: repo.stars,
            forks: repo.forks,
            openIssues: repo.openIssues,
            timestamp: new Date()
          });
          console.log('✅ New Daily Snapshot Saved!');
        }

        return repo;
      } catch (error) {
        throw new Error(`Failed to fetch repo: ${error.message}`);
      }
    },

    getRepo: async (_, { id }) => {
      return await Repo.findById(id);
    },

    getRepoSnapshots: async (_, { fullName, days = 30 }) => {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      return await RepoSnapshot.find({
        fullName,
        timestamp: { $gte: startDate }
      }).sort({ timestamp: 1 });
    },

    getContributors: async (_, { fullName, limit = 20 }) => {
      const repo = await Repo.findOne({ fullName });
      if (!repo) throw new Error('Repository not found');

      return await Contributor.find({ repoId: repo._id })
        .sort({ contributions: -1 })
        .limit(limit);
    },

    compareRepos: async (_, { repos }) => {
      const results = [];

      for (const fullName of repos) {
        const [owner, name] = fullName.split('/');
        let repo = await Repo.findOne({ owner, name });
        if (!repo) {
          const repoData = await fetchRepoDetails(owner, name);
          repo = await Repo.create(repoData);
        }
        results.push(repo);
      }

      return results;
    },

    getRepoHealth: async (_, { owner, name }) => {
      try {
        const metrics = await fetchRepoHealthMetrics(owner, name);
        if (!metrics) throw new Error('No metrics returned');
        return metrics;
      } catch (error) {
        console.error(
          'Health Error (Falling back to dummy data):',
          error.message
        );

        return {
          score: 0,
          grade: 'N/A',
          breakdown: {
            prManagement: 0,
            issueManagement: 0,
            codeActivity: 0,
            documentation: 0,
            security: 0,
            maintenance: 0
          },
          codeVelocity: {
            avgPRMergeTime: 0,
            avgIssueCloseTime: 0,
            avgIssueResponseTime: 0,
            commitFrequency: 0,
            codeChurnRate: 0,
            prThroughput: 0,
            issueResolutionRate: 0
          },
          qualityMetrics: {
            prReviewRate: 0,
            documentationScore: 0,
            securityScore: 0,
            maintenanceScore: 0
          },
          insights: ['Data unavailable due to error']
        };
      }
    }
  },

  Mutation: {
    // ✅ Signup resolver
    signup: async (_, { name, email, password }) => {
      const existing = await User.findOne({ email });
      if (existing) {
        throw new Error('User already exists with this email');
      }

      const saltRounds = 10;
      const passwordHash = await bcrypt.hash(password, saltRounds);

      const user = await User.create({ name, email, passwordHash });

      const token = jwt.sign(
        { userId: user._id },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      return {
        token,
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email
        }
      };
    },

    // ✅ Login resolver
    login: async (_, { email, password }) => {
      const user = await User.findOne({ email });
      if (!user) throw new Error('No user found with this email');

      const valid = await bcrypt.compare(password, user.passwordHash);
      if (!valid) throw new Error('Invalid password');

      const token = jwt.sign(
        { userId: user._id },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      return {
        token,
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email
        }
      };
    },

    // ⭐ NEW: add repo to favourites (login required)
    addFavorite: async (_, { repoId }, { userId }) => {
      if (!userId) {
        throw new Error('Not authenticated');
      }

      const user = await User.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      const repoExists = await Repo.findById(repoId);
      if (!repoExists) {
        throw new Error('Repository not found');
      }

      const already = user.favorites?.some(
        favId => favId.toString() === repoId.toString()
      );
      if (!already) {
        user.favorites.push(repoId);
        await user.save();
      }

      await user.populate('favorites');

      return {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        favorites: user.favorites
      };
    },

    // ⭐ NEW: remove repo from favourites (login required)
    removeFavorite: async (_, { repoId }, { userId }) => {
      if (!userId) {
        throw new Error('Not authenticated');
      }

      const user = await User.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      user.favorites = (user.favorites || []).filter(
        favId => favId.toString() !== repoId.toString()
      );
      await user.save();
      await user.populate('favorites');

      return {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        favorites: user.favorites
      };
    },

    // Existing refreshRepo
    refreshRepo: async (_, { owner, name }) => {
      try {
        const repoData = await fetchRepoDetails(owner, name);
        const activity = await fetchCommitActivity(owner, name);
        repoData.commitActivity = activity;

        let repo = await Repo.findOne({ owner, name });

        if (repo) {
          Object.assign(repo, repoData);
          repo.lastFetched = new Date();
          await repo.save();
        } else {
          repo = await Repo.create(repoData);
        }

        const contributors = await fetchContributors(owner, name);
        await Contributor.deleteMany({ repoId: repo._id });
        await Contributor.insertMany(
          contributors.map(c => ({
            repoId: repo._id,
            fullName: `${owner}/${name}`,
            ...c
          }))
        );

        await RepoSnapshot.create({
          repoId: repo._id,
          fullName: repo.fullName,
          stars: repo.stars,
          forks: repo.forks,
          openIssues: repo.openIssues,
          timestamp: new Date()
        });

        return repo;
      } catch (error) {
        throw new Error(`Failed to refresh repo: ${error.message}`);
      }
    }
  }
};
