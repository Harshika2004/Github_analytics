

export const typeDefs = `#graphql

  type Language {
    name: String!
    percentage: Float!
    color: String!
  }
    type User {
  id: ID!
  name: String!
  email: String!
  favorites: [Repo!]      # ⭐ NEW
}
  extend type Query {
  myFavorites: [Repo!]!   # current logged‑in user ke favorites
}

extend type Mutation {
  addFavorite(repoId: ID!): User!
  removeFavorite(repoId: ID!): User!
}



type AuthPayload {
  token: String!
  user: User!
}

extend type Mutation {
  signup(name: String!, email: String!, password: String!): AuthPayload!
  login(email: String!, password: String!): AuthPayload!
}


  type LabelStat {
    name: String!
    count: Int!
    color: String!
  }

  type CommitActivity {
    day: Int!
    hour: Int!
  }

  type Repo {
    id: ID
    owner: String!
    name: String!
    fullName: String!
    description: String
    url: String!
    stars: Int!
    forks: Int!
    watchers: Int!
    openIssues: Int!
    language: String
    languages: [Language!]!
    issueDistribution: [LabelStat!]
    commitActivity: [CommitActivity!]
    createdAt: String!
    updatedAt: String!
    lastFetched: String
  }

  type Snapshot {
    id: ID!
    repoId: ID!
    fullName: String!
    stars: Int!
    forks: Int!
    openIssues: Int!
    closedIssues: Int!
    openPullRequests: Int!
    closedPullRequests: Int!
    contributors: Int!
    timestamp: String!
  }

  type Contributor {
    id: ID!
    username: String!
    avatarUrl: String!
    contributions: Int!
    profileUrl: String!
  }

  # 👇 HEALTH SCORE WITH RISK ANALYSIS
  type HealthScore {
    score: Int
    breakdown: HealthBreakdown
    codeVelocity: CodeVelocity
    qualityMetrics: QualityMetrics
    grade: String
    insights: [String]
    riskAnalysis: RiskAnalysis # 👈 NEW FIELD
  }

  type HealthBreakdown {
    prManagement: Int
    issueManagement: Int
    codeActivity: Int
    documentation: Int
    security: Int
    maintenance: Int
  }

  # 👇 NEW TYPES FOR RISK & AGING
  type RiskAnalysis {
    busFactor: Int
    issueAge: IssueAge
  }

  type IssueAge {
    week: Int
    month: Int
    halfYear: Int
    yearPlus: Int
  }

  type CodeVelocity {
    avgPRMergeTime: Float
    avgIssueCloseTime: Float
    avgIssueResponseTime: Float
    commitFrequency: Float
    codeChurnRate: Float
    prThroughput: Int
    issueResolutionRate: Float
  }

  type QualityMetrics {
    prReviewRate: Float
    documentationScore: Int
    securityScore: Int
    maintenanceScore: Int
  }

  type Query {
    searchRepo(owner: String!, name: String!): Repo
    getRepo(id: ID!): Repo
    getRepoSnapshots(fullName: String!, days: Int): [Snapshot!]!
    getContributors(fullName: String!, limit: Int): [Contributor!]!
    compareRepos(repos: [String!]!): [Repo!]!
    getRepoHealth(owner: String!, name: String!): HealthScore
  }

  type Mutation {
    refreshRepo(owner: String!, name: String!): Repo
  }
`;

