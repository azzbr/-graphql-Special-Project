/**
 * GraphQL Queries
 * All queries needed for the application
 * Demonstrates: Basic queries, Nested queries, and Queries with Arguments
 */

// ============================================
// BASIC QUERY - Simple user data (no nesting, no arguments)
// Requirement: "normal query"
// ============================================
const GET_USER_BASIC = `
  query {
    user {
      id
      login
      email
      firstName
      lastName
    }
  }
`;

// ============================================
// NESTED QUERY - User with audit data (related data)
// Requirement: "nested query"
// ============================================
const GET_USER_WITH_AUDIT = `
  query {
    user {
      id
      login
      email
      firstName
      lastName
      auditRatio
      totalUp
      totalDown
    }
  }
`;

// ============================================
// QUERY WITH ARGUMENTS - Filter transactions by user and type
// Requirement: "using arguments"
// ============================================
const GET_USER_TRANSACTIONS = `
  query GetTransactions($userId: Int!, $type: String!) {
    transaction(
      where: {
        userId: { _eq: $userId }
        type: { _eq: $type }
      }
      order_by: { createdAt: asc }
    ) {
      id
      amount
      createdAt
      type
      object {
        name
      }
    }
  }
`;

// ============================================
// QUERY WITH ARGUMENTS - Get all XP transactions
// Used for charts and project history
// ============================================
const GET_XP_TRANSACTIONS = `
  query GetXPTransactions($userId: Int!) {
    transaction(
      where: {
        userId: { _eq: $userId }
        type: { _eq: "xp" }
      }
      order_by: { createdAt: asc }
    ) {
      id
      amount
      createdAt
      object {
        name
        type
      }
      path
    }
  }
`;

// ============================================
// AGGREGATE QUERY - Get total XP sum
// ============================================
const GET_XP_AGGREGATE = `
  query GetTotalXP($userId: Int!) {
    transaction_aggregate(
      where: {
        userId: { _eq: $userId }
        type: { _eq: "xp" }
      }
    ) {
      aggregate {
        sum {
          amount
        }
        count
      }
    }
  }
`;

// ============================================
// QUERY WITH ARGUMENTS - Get user skills
// ============================================
const GET_SKILLS = `
  query GetSkills($userId: Int!) {
    transaction(
      where: {
        userId: { _eq: $userId }
        type: { _like: "skill_%" }
      }
      order_by: [{ type: asc }, { amount: desc }]
      distinct_on: [type]
    ) {
      type
      amount
    }
  }
`;

// ============================================
// NESTED QUERY WITH ARGUMENTS - Get user with progress data
// ============================================
const GET_USER_PROGRESS = `
  query GetUserProgress($userId: Int!) {
    user(where: { id: { _eq: $userId } }) {
      id
      login
      progresses(
        order_by: { updatedAt: desc }
        limit: 50
      ) {
        id
        grade
        isDone
        path
        createdAt
        updatedAt
        object {
          name
          type
        }
      }
    }
  }
`;

// ============================================
// QUERY FOR USER ID - Get authenticated user's ID
// ============================================
const GET_USER_ID = `
  query {
    user {
      id
    }
  }
`;

// ============================================
// NESTED QUERY - Get results with user info
// Demonstrates nested querying as per requirements
// ============================================
const GET_RESULTS_WITH_USER = `
  query GetResults($userId: Int!) {
    result(
      where: { userId: { _eq: $userId } }
      order_by: { createdAt: desc }
      limit: 50
    ) {
      id
      grade
      type
      path
      createdAt
      user {
        id
        login
      }
      object {
        name
        type
      }
    }
  }
`;

// ============================================
// QUERY WITH MULTIPLE FILTERS - Advanced filtering
// ============================================
const GET_FILTERED_TRANSACTIONS = `
  query GetFilteredTransactions(
    $userId: Int!
    $types: [String!]!
    $startDate: timestamptz
    $endDate: timestamptz
  ) {
    transaction(
      where: {
        userId: { _eq: $userId }
        type: { _in: $types }
        createdAt: { _gte: $startDate, _lte: $endDate }
      }
      order_by: { createdAt: desc }
    ) {
      id
      type
      amount
      createdAt
      object {
        name
      }
    }
  }
`;

// ============================================
// QUERY FOR AUDIT STATS - Get audit information
// ============================================
const GET_AUDIT_STATS = `
  query GetAuditStats($userId: Int!) {
    user(where: { id: { _eq: $userId } }) {
      id
      auditRatio
      totalUp
      totalDown
    }

    up: transaction_aggregate(
      where: {
        userId: { _eq: $userId }
        type: { _eq: "up" }
      }
    ) {
      aggregate {
        sum {
          amount
        }
      }
    }

    down: transaction_aggregate(
      where: {
        userId: { _eq: $userId }
        type: { _eq: "down" }
      }
    ) {
      aggregate {
        sum {
          amount
        }
      }
    }
  }
`;

// ============================================
// QUERY WITH ARGUMENTS - Get object details
// Example from requirements: object(where: { id: { _eq: 3323 }})
// ============================================
const GET_OBJECT_BY_ID = `
  query GetObject($objectId: Int!) {
    object(where: { id: { _eq: $objectId } }) {
      id
      name
      type
      attrs
    }
  }
`;

// ============================================
// COMPLEX NESTED QUERY - Get user with all related data
// ============================================
const GET_USER_COMPLETE = `
  query GetUserComplete($userId: Int!) {
    user(where: { id: { _eq: $userId } }) {
      id
      login
      progresses(
        where: { isDone: { _eq: true } }
        order_by: { updatedAt: desc }
        limit: 10
      ) {
        grade
        path
        object {
          name
          type
        }
      }
    }
  }
`;

// ============================================
// QUERY FOR PASS/FAIL STATS
// ============================================
const GET_PASS_FAIL_STATS = `
  query GetPassFailStats($userId: Int!) {
    passed: transaction_aggregate(
      where: {
        userId: { _eq: $userId }
        type: { _eq: "xp" }
        amount: { _gt: 0 }
      }
    ) {
      aggregate {
        count
      }
    }

    progresses: progress_aggregate(
      where: {
        userId: { _eq: $userId }
        grade: { _gte: 1 }
      }
    ) {
      aggregate {
        count
      }
    }

    failed: progress_aggregate(
      where: {
        userId: { _eq: $userId }
        grade: { _eq: 0 }
      }
    ) {
      aggregate {
        count
      }
    }
  }
`;

// ============================================
// SIMPLE TEST QUERY - For testing connection
// ============================================
const TEST_QUERY = `
  query {
    user {
      id
    }
  }
`;

// Export all queries to window for global access
window.GET_USER_BASIC = GET_USER_BASIC;
window.GET_USER_WITH_AUDIT = GET_USER_WITH_AUDIT;
window.GET_USER_TRANSACTIONS = GET_USER_TRANSACTIONS;
window.GET_XP_TRANSACTIONS = GET_XP_TRANSACTIONS;
window.GET_XP_AGGREGATE = GET_XP_AGGREGATE;
window.GET_SKILLS = GET_SKILLS;
window.GET_USER_PROGRESS = GET_USER_PROGRESS;
window.GET_USER_ID = GET_USER_ID;
window.GET_RESULTS_WITH_USER = GET_RESULTS_WITH_USER;
window.GET_FILTERED_TRANSACTIONS = GET_FILTERED_TRANSACTIONS;
window.GET_AUDIT_STATS = GET_AUDIT_STATS;
window.GET_OBJECT_BY_ID = GET_OBJECT_BY_ID;
window.GET_USER_COMPLETE = GET_USER_COMPLETE;
window.GET_PASS_FAIL_STATS = GET_PASS_FAIL_STATS;
window.TEST_QUERY = TEST_QUERY;

console.log('📦 Queries module loaded');
console.log('✅ Available queries:');
console.log('  - GET_USER_BASIC (basic query)');
console.log('  - GET_USER_WITH_AUDIT (nested query)');
console.log('  - GET_USER_TRANSACTIONS (query with arguments)');
console.log('  - GET_XP_AGGREGATE');
console.log('  - GET_SKILLS');
console.log('  - GET_PASS_FAIL_STATS');
console.log('  - And more...');
