/**
 * GraphQL API Client
 * Handles all GrraphQL requests with JWT authentication
 */

// GraphQL endpoint
const GRAPHQL_URL = 'https://learn.reboot01.com/api/graphql-engine/v1/graphql';

/**
 * Make a GraphQL query with JWT authentication
 * @param {string} query - GraphQL query string
 * @param {object} variables - Query variables (optional)
 * @returns {Promise<object>} - Query result data
 */
async function graphqlRequest(query, variables = {}) {
    console.log('📡 Making GraphQL request...');
    console.log('Variables:', variables);

    // Get JWT token from localStorage
    const token = getToken();

    if (!token) {
        console.error('❌ No authentication token found');
        throw new Error('Not authenticated. Please login again.');
    }

    try {
        // Show loading indicator
        showLoading();

        // Make POST request to GraphQL endpoint
        const response = await fetch(GRAPHQL_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                query: query,
                variables: variables
            })
        });

        console.log('📡 Response status:', response.status);

        // Check if request was successful
        if (!response.ok) {
            if (response.status === 401) {
                console.error('❌ Unauthorized - Token may be invalid or expired');
                // Clear invalid token and redirect to login
                localStorage.removeItem('jwt-token');
                throw new Error('Session expired. Please login again.');
            } else if (response.status === 403) {
                throw new Error('Access forbidden');
            } else {
                throw new Error(`Request failed with status: ${response.status}`);
            }
        }

        // Parse JSON response
        const result = await response.json();
        console.log('📦 Response received');

        // Check for GraphQL errors
        if (result.errors) {
            console.error('❌ GraphQL Errors:', result.errors);

            // Check if error is related to authentication
            const authError = result.errors.some(err =>
                err.message.includes('invalid-jwt') ||
                err.message.includes('JWTExpired') ||
                err.extensions?.code === 'invalid-jwt'
            );

            if (authError) {
                console.error('❌ JWT token is invalid or expired');
                localStorage.removeItem('jwt-token');

                // Redirect to login
                if (typeof navigateTo === 'function') {
                    alert('Your session has expired. Please login again.');
                    navigateTo('/');
                }

                throw new Error('Session expired. Please login again.');
            }

            // Throw first error message
            throw new Error(result.errors[0].message);
        }

        // Hide loading indicator
        hideLoading();

        console.log('✅ GraphQL request successful');
        return result.data;

    } catch (error) {
        // Hide loading indicator
        hideLoading();

        console.error('❌ GraphQL Request Failed:', error);

        // Re-throw error for handling in calling code
        throw error;
    }
}

/**
 * Batch multiple GraphQL requests (useful for complex pages)
 * @param {Array} requests - Array of {query, variables} objects
 * @returns {Promise<Array>} - Array of results
 */
async function batchGraphqlRequests(requests) {
    console.log(`📡 Making ${requests.length} batched GraphQL requests...`);

    try {
        showLoading();

        // Execute all requests in parallel
        const promises = requests.map(req =>
            graphqlRequest(req.query, req.variables)
        );

        const results = await Promise.all(promises);

        hideLoading();
        console.log('✅ All batched requests completed');

        return results;

    } catch (error) {
        hideLoading();
        console.error('❌ Batch request failed:', error);
        throw error;
    }
}

/**
 * Test connection to GraphQL API
 * @returns {Promise<boolean>} - True if connection successful
 */
async function testConnection() {
    console.log('🧪 Testing GraphQL connection...');

    const testQuery = `
        query {
            user {
                id
            }
        }
    `;

    try {
        await graphqlRequest(testQuery);
        console.log('✅ Connection test successful');
        return true;
    } catch (error) {
        console.error('❌ Connection test failed:', error);
        return false;
    }
}

/**
 * Handle API errors with user-friendly messages
 * @param {Error} error - Error object
 * @returns {string} - User-friendly error message
 */
function handleApiError(error) {
    console.error('🔴 API Error:', error);

    // Map technical errors to user-friendly messages
    if (error.message.includes('Session expired')) {
        return 'Your session has expired. Please login again.';
    } else if (error.message.includes('Network')) {
        return 'Network error. Please check your internet connection.';
    } else if (error.message.includes('Not authenticated')) {
        return 'Please login to access this content.';
    } else if (error.message.includes('Failed to fetch')) {
        return 'Unable to connect to server. Please try again later.';
    } else {
        return error.message || 'An unexpected error occurred. Please try again.';
    }
}

/**
 * Retry a failed request
 * @param {Function} requestFn - Function that returns a Promise
 * @param {number} maxRetries - Maximum number of retries
 * @param {number} delay - Delay between retries in ms
 * @returns {Promise} - Result of successful request
 */
async function retryRequest(requestFn, maxRetries = 3, delay = 1000) {
    let lastError;

    for (let i = 0; i < maxRetries; i++) {
        try {
            console.log(`🔄 Attempt ${i + 1}/${maxRetries}`);
            return await requestFn();
        } catch (error) {
            lastError = error;

            // Don't retry authentication errors
            if (error.message.includes('Session expired') ||
                error.message.includes('invalid-jwt')) {
                throw error;
            }

            if (i < maxRetries - 1) {
                console.log(`⏳ Retrying in ${delay}ms...`);
                await new Promise(resolve => setTimeout(resolve, delay));
                delay *= 2; // Exponential backoff
            }
        }
    }

    throw lastError;
}

// Export functions to window for global access
window.graphqlRequest = graphqlRequest;
window.batchGraphqlRequests = batchGraphqlRequests;
window.testConnection = testConnection;
window.handleApiError = handleApiError;
window.retryRequest = retryRequest;

console.log('📦 API module loaded');
