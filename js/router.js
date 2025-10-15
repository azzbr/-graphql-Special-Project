/**
 * Custom JavaScript Router
 * Handles client-side routing without page reloads
 * Uses History API for clean URLs (no hash symbols)
 */

// Available routes in the application
const ROUTES = {
    '/': 'login',
    '/page1': 'profile',
    '/page2': 'graphs',
    '/page3': 'projects'
};

// Track current page to avoid unnecessary reloads
let currentPage = null;

/**
 * Initialize the router
 */
function initRouter() {
    console.log('🚀 Initializing custom router...');

    // Listen for browser back/forward button clicks
    window.addEventListener('popstate', (event) => {
        console.log('⬅️ Browser navigation detected');
        handleRoute();
    });

    // Intercept all navigation link clicks
    document.addEventListener('click', (event) => {
        // Check if clicked element is a navigation link with data-link attribute
        if (event.target.matches('[data-link]')) {
            event.preventDefault();
            const href = event.target.getAttribute('href');
            navigateTo(href);
        }

        // Also check if user clicked on a parent element containing data-link
        const link = event.target.closest('[data-link]');
        if (link) {
            event.preventDefault();
            const href = link.getAttribute('href');
            navigateTo(href);
        }
    });

    // Handle initial route on page load
    handleRoute();

    console.log('✅ Router initialized successfully');
}

/**
 * Navigate to a specific route
 * @param {string} path - Route path (e.g., '/page1', '/page2')
 */
function navigateTo(path) {
    console.log(`🧭 Navigating to: ${path}`);

    // Update browser URL without reloading the page
    window.history.pushState({}, '', path);

    // Handle the route
    handleRoute();
}

/**
 * Handle the current route
 * Main router logic - shows correct section based on URL
 */
function handleRoute() {
    const path = window.location.pathname;
    console.log(`📍 Current path: ${path}`);

    // Check if user is authenticated
    const authenticated = isAuthenticated();
    console.log(`🔐 Authenticated: ${authenticated}`);

    // ROUTE GUARD: If not authenticated and trying to access protected pages
    if (!authenticated && path !== '/') {
        console.log('🚫 Not authenticated, redirecting to login');
        window.history.replaceState({}, '', '/');
        showLogin();
        return;
    }

    // If authenticated and on login page, redirect to page1
    if (authenticated && path === '/') {
        console.log('✅ Already authenticated, redirecting to page1');
        navigateTo('/page1');
        return;
    }

    // Route to the correct page
    switch(path) {
        case '/':
            showLogin();
            currentPage = 'login';
            break;

        case '/page1':
            showApp();
            showPage('profile-section');
            updateNav('page1');

            // Only load data if page changed (avoid duplicate API calls)
            if (currentPage !== 'page1') {
                console.log('📄 Loading Page 1 content...');
                loadProfilePage();
                currentPage = 'page1';
            }
            break;

        case '/page2':
            showApp();
            showPage('graphs-section');
            updateNav('page2');

            if (currentPage !== 'page2') {
                console.log('📄 Loading Page 2 content...');
                loadGraphsPage();
                currentPage = 'page2';
            }
            break;

        case '/page3':
            showApp();
            showPage('projects-section');
            updateNav('page3');

            if (currentPage !== 'page3') {
                console.log('📄 Loading Page 3 content...');
                loadProjectsPage();
                currentPage = 'page3';
            }
            break;

        default:
            // Unknown route - redirect based on authentication
            console.warn(`⚠️ Unknown route: ${path}`);
            if (authenticated) {
                console.log('↪️ Redirecting to /page1');
                navigateTo('/page1');
            } else {
                console.log('↪️ Redirecting to /');
                navigateTo('/');
            }
            break;
    }
}

/**
 * Show a specific page section
 * @param {string} sectionId - ID of the section to show
 */
function showPage(sectionId) {
    console.log(`👁️ Showing section: ${sectionId}`);

    // Hide all page sections
    const allSections = document.querySelectorAll('.page-section');
    allSections.forEach(section => {
        section.classList.remove('active');
        section.classList.add('hidden');
    });

    // Show the selected section
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.remove('hidden');
        targetSection.classList.add('active');
    } else {
        console.error(`❌ Section not found: ${sectionId}`);
    }
}

/**
 * Update navigation active state
 * @param {string} page - Page identifier (page1, page2, page3)
 */
function updateNav(page) {
    console.log(`🎨 Updating nav for: ${page}`);

    // Remove active class from all nav links
    const allLinks = document.querySelectorAll('.nav-link');
    allLinks.forEach(link => {
        link.classList.remove('active');
    });

    // Add active class to current page link
    const activeLink = document.querySelector(`[href="/${page}"]`);
    if (activeLink) {
        activeLink.classList.add('active');
    }
}

/**
 * Show the main app (after login)
 */
function showApp() {
    const loginSection = document.getElementById('login-section');
    const appSection = document.getElementById('app');

    if (loginSection && appSection) {
        loginSection.classList.add('hidden');
        loginSection.classList.remove('active');

        appSection.classList.remove('hidden');
        appSection.classList.add('active');
    }
}

/**
 * Show the login page
 */
function showLogin() {
    const loginSection = document.getElementById('login-section');
    const appSection = document.getElementById('app');

    if (loginSection && appSection) {
        loginSection.classList.remove('hidden');
        loginSection.classList.add('active');

        appSection.classList.add('hidden');
        appSection.classList.remove('active');

        // Reset current page
        currentPage = null;
    }
}

/**
 * Show loading indicator
 */
function showLoading() {
    const loading = document.getElementById('loading');
    if (loading) {
        loading.classList.remove('hidden');
    }
}

/**
 * Hide loading indicator
 */
function hideLoading() {
    const loading = document.getElementById('loading');
    if (loading) {
        loading.classList.add('hidden');
    }
}

/**
 * Reload current page (useful after data updates)
 */
function reloadCurrentPage() {
    console.log('🔄 Reloading current page...');
    const temp = currentPage;
    currentPage = null; // Force reload
    handleRoute();
}

// Export functions to window for global access
window.navigateTo = navigateTo;
window.showApp = showApp;
window.showLogin = showLogin;
window.showLoading = showLoading;
window.hideLoading = hideLoading;
window.reloadCurrentPage = reloadCurrentPage;
window.initRouter = initRouter;

console.log('📦 Router module loaded');
