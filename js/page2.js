/**
 * Page 2: Statistics & Graphs
 * Displays XP progression chart and skills radar chart
 */

/**
 * Load and display statistics page with charts
 */
async function loadGraphsPage() {
    console.log('📊 Loading Statistics Page...');

    try {
        // Step 1: Get authenticated user's ID
        console.log('1️⃣ Fetching user ID...');
        const userIdData = await graphqlRequest(GET_USER_ID);

        if (!userIdData || !userIdData.user || userIdData.user.length === 0) {
            throw new Error('Failed to get user information');
        }

        const userId = userIdData.user[0].id;
        console.log('✅ User ID:', userId);

        // Step 2: Fetch XP transactions for line chart
        console.log('2️⃣ Fetching XP transactions...');
        const xpData = await graphqlRequest(GET_XP_TRANSACTIONS, { userId: userId });

        if (!xpData || !xpData.transaction) {
            throw new Error('Failed to fetch XP data');
        }

        const xpTransactions = xpData.transaction;
        console.log('✅ XP transactions received:', xpTransactions.length);

        // Step 3: Fetch skills data for radar chart
        console.log('3️⃣ Fetching skills data...');
        const skillsData = await graphqlRequest(GET_SKILLS, { userId: userId });

        if (!skillsData || !skillsData.transaction) {
            console.warn('⚠️ No skills data found');
        }

        const skills = skillsData.transaction || [];
        console.log('✅ Skills received:', skills.length);

        // Display charts
        displayCharts(xpTransactions, skills);

        console.log('✅ Statistics page loaded successfully!');

    } catch (error) {
        console.error('❌ Error loading statistics:', error);
        displayGraphsError(error);
    }
}

/**
 * Display charts on the page
 * @param {Array} xpTransactions - Array of XP transaction objects
 * @param {Array} skills - Array of skill objects
 */
function displayCharts(xpTransactions, skills) {
    console.log('🎨 Displaying charts...');

    // Create XP line chart
    if (xpTransactions && xpTransactions.length > 0) {
        createLineChart(xpTransactions, 'xp-chart');
        console.log('✅ XP line chart created');
    } else {
        displayEmptyChart('xp-chart', 'No XP data available to display');
    }

    // Create skills radar chart
    if (skills && skills.length > 0) {
        createRadarChart(skills, 'skills-chart');
        console.log('✅ Skills radar chart created');
    } else {
        displayEmptyChart('skills-chart', 'No skills data available to display');
    }
}

/**
 * Display error message on statistics page
 * @param {Error} error - Error object
 */
function displayGraphsError(error) {
    const errorMessage = handleApiError(error);

    const errorHTML = `
        <div style="color: var(--error); text-align: center; padding: 40px;">
            <p style="font-size: 1.5rem; margin-bottom: 15px;">⚠️ Error Loading Statistics</p>
            <p style="margin-bottom: 20px;">${errorMessage}</p>
            <button onclick="loadGraphsPage()" style="
                padding: 12px 24px;
                background: var(--primary-color);
                color: white;
                border: none;
                border-radius: 8px;
                cursor: pointer;
                font-size: 1rem;
                font-weight: 600;
            ">
                Retry
            </button>
        </div>
    `;

    // Display error in both chart containers
    const xpChart = document.getElementById('xp-chart');
    const skillsChart = document.getElementById('skills-chart');

    if (xpChart) xpChart.innerHTML = errorHTML;
    if (skillsChart) skillsChart.innerHTML = errorHTML;
}

/**
 * Display empty state for a chart
 * @param {string} containerId - Container element ID
 * @param {string} message - Message to display
 */
function displayEmptyChart(containerId, message) {
    const container = document.getElementById(containerId);
    if (container) {
        container.innerHTML = `
            <div style="
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                height: 100%;
                color: var(--text-secondary);
                padding: 40px;
            ">
                <p style="font-size: 3rem; margin-bottom: 10px;">📊</p>
                <p style="font-size: 1.1rem;">${message}</p>
            </div>
        `;
    }
}



// Export functions to window
window.loadGraphsPage = loadGraphsPage;

console.log('📦 Page2 module loaded');
