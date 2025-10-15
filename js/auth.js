/**
 * Authentication Module
 * Handles login, logout, and JWT token management
 */

// API Endpoints
const AUTH_URL = 'https://learn.reboot01.com/api/auth/signin';

/**
 * Login with username/email and password
 * @param {string} identifier - Username or email
 * @param {string} password - Password
 * @returns {Promise<void>}
 */
async function login(identifier, password) {
    console.log('🔑 Attempting login...');

    try {
        // Validate inputs
        if (!identifier || !password) {
            throw new Error('Username and password are required');
        }

        // Encode credentials to Base64 for Basic Authentication
        const credentials = btoa(`${identifier}:${password}`);
        console.log('📝 Credentials encoded');

        // Make login request
        const response = await fetch(AUTH_URL, {
            method: 'POST',
            headers: {
                'Authorization': `Basic ${credentials}`,
                'Content-Type': 'application/json'
            }
        });

        console.log('📡 Login response status:', response.status);

        // Check if request was successful
        if (!response.ok) {
            if (response.status === 401) {
                throw new Error('Invalid username or password');
            } else if (response.status === 403) {
                throw new Error('Access forbidden');
            } else {
                throw new Error(`Login failed with status: ${response.status}`);
            }
        }

        // Get JWT token from response
        const token = await response.json();

        // Store token in localStorage
        localStorage.setItem('jwt-token', token);
        console.log('✅ Login successful! Token stored.');

        // Navigate to page1 after successful login
        if (typeof navigateTo === 'function') {
            navigateTo('/page1');
        } else {
            console.warn('⚠️ Router not loaded yet, waiting...');
            // Fallback: show app and wait for router
            setTimeout(() => {
                if (typeof navigateTo === 'function') {
                    navigateTo('/page1');
                }
            }, 100);
        }

    } catch (error) {
        console.error('❌ Login failed:', error);
        throw error;
    }
}

/**
 * Logout - Clear token and redirect to login
 */
function logout() {
    console.log('👋 Logging out...');

    // Remove JWT token from localStorage
    localStorage.removeItem('jwt-token');

    // Clear any cached data (optional)
    sessionStorage.clear();

    console.log('✅ Logged out successfully');

    // Navigate to login page
    if (typeof navigateTo === 'function') {
        navigateTo('/');
    } else {
        // Fallback: reload page
        window.location.href = '/';
    }
}

/**
 * Check if user is authenticated
 * @returns {boolean} True if user has valid token
 */
function isAuthenticated() {
    const token = localStorage.getItem('jwt-token');

    if (!token) {
        return false;
    }

    // Optional: Check if token is expired
    try {
        // JWT tokens are base64 encoded and have 3 parts separated by dots
        const payload = JSON.parse(atob(token.split('.')[1]));
        const expiry = payload.exp;

        // Check if token is expired (exp is in seconds, Date.now() is in milliseconds)
        if (expiry && Date.now() >= expiry * 1000) {
            console.log('⚠️ Token expired');
            localStorage.removeItem('jwt-token');
            return false;
        }

        return true;
    } catch (error) {
        // If token parsing fails, assume it's invalid
        console.warn('⚠️ Invalid token format:', error);
        return !!token; // Still return true if token exists, let API validate it
    }
}

/**
 * Get the current JWT token
 * @returns {string|null} JWT token or null
 */
function getToken() {
    return localStorage.getItem('jwt-token');
}

/**
 * Get user ID from JWT token
 * @returns {number|null} User ID or null
 */
function getUserIdFromToken() {
    const token = getToken();

    if (!token) {
        return null;
    }

    try {
        // Decode JWT payload
        const payload = JSON.parse(atob(token.split('.')[1]));

        // JWT from this API contains user info
        // Common fields: sub (subject/user ID), userId, user_id
        return payload.sub || payload.userId || payload.user_id || null;
    } catch (error) {
        console.error('❌ Failed to decode token:', error);
        return null;
    }
}

/**
 * Initialize authentication system
 */
function initAuth() {
    console.log('🔐 Initializing authentication...');

    // Setup login form submission
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const usernameInput = document.getElementById('username');
            const passwordInput = document.getElementById('password');
            const errorElement = document.getElementById('login-error');

            const username = usernameInput.value.trim();
            const password = passwordInput.value;

            // Clear previous errors
            if (errorElement) {
                errorElement.textContent = '';
            }

            try {
                // Disable form while logging in
                loginForm.querySelector('button[type="submit"]').disabled = true;
                loginForm.querySelector('button[type="submit"]').textContent = 'Logging in...';

                // Attempt login
                await login(username, password);

            } catch (error) {
                // Display error message
                if (errorElement) {
                    errorElement.textContent = error.message;
                }

                // Re-enable form
                loginForm.querySelector('button[type="submit"]').disabled = false;
                loginForm.querySelector('button[type="submit"]').textContent = 'Login';

                // Clear password field
                passwordInput.value = '';
                passwordInput.focus();
            }
        });

        console.log('✅ Login form handler attached');
    }

    // Setup logout button
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();

            // Confirm logout
            if (confirm('Are you sure you want to logout?')) {
                logout();
            }
        });

        console.log('✅ Logout button handler attached');
    }
}

// Initialize auth when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAuth);
} else {
    // DOM already loaded
    initAuth();
}

// Export functions to window for use in other files
window.login = login;
window.logout = logout;
window.isAuthenticated = isAuthenticated;
window.getToken = getToken;
window.getUserIdFromToken = getUserIdFromToken;

console.log('📦 Auth module loaded');
