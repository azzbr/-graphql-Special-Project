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
// QUERY WITH ARGUMENTS - Get all XP transactions (only projects and piscine)
// Used for charts and project history
// ============================================
const GET_XP_TRANSACTIONS = `
  query GetXPTransactions($userId: Int!) {
    transaction(
      where: {
        userId: { _eq: $userId }
        type: { _eq: "xp" }
        object: { type: { _in: ["project", "piscine"] } }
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
// AGGREGATE QUERY - Get total XP sum (only projects and piscine)
// ============================================
const GET_XP_AGGREGATE = `
  query GetTotalXP($userId: Int!) {
    transaction_aggregate(
      where: {
        userId: { _eq: $userId }
        type: { _eq: "xp" }
        object: { type: { _in: ["project", "piscine"] } }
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
// QUERY FOR USER ID - Get authenticated user's ID
// ============================================
const GET_USER_ID = `
  query {
    user {
      id
    }
  }
`;















// Export all queries to window for global access
window.GET_USER_BASIC = GET_USER_BASIC;
window.GET_USER_WITH_AUDIT = GET_USER_WITH_AUDIT;
window.GET_XP_TRANSACTIONS = GET_XP_TRANSACTIONS;
window.GET_XP_AGGREGATE = GET_XP_AGGREGATE;
window.GET_SKILLS = GET_SKILLS;
window.GET_USER_ID = GET_USER_ID;

console.log('📦 Queries module loaded');
console.log('✅ Available queries:');
console.log('  - GET_USER_BASIC (basic query)');
console.log('  - GET_USER_WITH_AUDIT (nested query)');
console.log('  - GET_XP_TRANSACTIONS (query with arguments)');
console.log('  - GET_XP_AGGREGATE (aggregate query)');
console.log('  - GET_SKILLS (skills query)');
console.log('  - GET_USER_ID (user ID query)');
