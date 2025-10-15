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

/**
 * Get statistics summary
 * @param {Array} xpTransactions - XP transactions
 * @returns {object} - Statistics summary
 */
function getStatisticsSummary(xpTransactions) {
    if (!xpTransactions || xpTransactions.length === 0) {
        return {
            totalProjects: 0,
            totalXP: 0,
            averageXP: 0,
            firstProject: null,
            lastProject: null
        };
    }

    const totalProjects = xpTransactions.length;
    const totalXP = xpTransactions.reduce((sum, tx) => sum + tx.amount, 0);
    const averageXP = totalXP / totalProjects;

    const sortedByDate = [...xpTransactions].sort(
        (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
    );

    return {
        totalProjects,
        totalXP: totalXP / 1000, // Convert to KB
        averageXP: averageXP / 1000, // Convert to KB
        firstProject: sortedByDate[0],
        lastProject: sortedByDate[sortedByDate.length - 1]
    };
}

/**
 * Display statistics summary
 * @param {object} summary - Statistics summary object
 */
function displayStatisticsSummary(summary) {
    console.log('📊 Statistics Summary:', summary);

    // You can add a summary section to the HTML if needed
    // For now, just log it
}

/**
 * Filter transactions by date range
 * @param {Array} transactions - Array of transactions
 * @param {Date} startDate - Start date
 * @param {Date} endDate - End date
 * @returns {Array} - Filtered transactions
 */
function filterTransactionsByDate(transactions, startDate, endDate) {
    return transactions.filter(tx => {
        const date = new Date(tx.createdAt);
        return date >= startDate && date <= endDate;
    });
}

/**
 * Get top skills
 * @param {Array} skills - Array of skill objects
 * @param {number} count - Number of top skills to return
 * @returns {Array} - Top skills
 */
function getTopSkills(skills, count = 5) {
    if (!skills || skills.length === 0) {
        return [];
    }

    return [...skills]
        .sort((a, b) => b.amount - a.amount)
        .slice(0, count);
}

/**
 * Calculate XP growth rate
 * @param {Array} transactions - XP transactions
 * @returns {object} - Growth statistics
 */
function calculateXPGrowth(transactions) {
    if (!transactions || transactions.length < 2) {
        return { rate: 0, trend: 'stable' };
    }

    // Sort by date
    const sorted = [...transactions].sort(
        (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
    );

    // Calculate average XP per project over time
    const firstHalf = sorted.slice(0, Math.floor(sorted.length / 2));
    const secondHalf = sorted.slice(Math.floor(sorted.length / 2));

    const firstAvg = firstHalf.reduce((sum, tx) => sum + tx.amount, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((sum, tx) => sum + tx.amount, 0) / secondHalf.length;

    const growthRate = ((secondAvg - firstAvg) / firstAvg) * 100;

    let trend = 'stable';
    if (growthRate > 10) trend = 'increasing';
    else if (growthRate < -10) trend = 'decreasing';

    return {
        rate: growthRate.toFixed(1),
        trend,
        firstAverage: (firstAvg / 1000).toFixed(2),
        secondAverage: (secondAvg / 1000).toFixed(2)
    };
}

/**
 * Format skill name (remove "skill_" prefix)
 * @param {string} skillType - Skill type string
 * @returns {string} - Formatted skill name
 */
function formatSkillName(skillType) {
    if (!skillType) return 'Unknown';

    // Remove "skill_" prefix
    let name = skillType.replace('skill_', '');

    // Capitalize first letter
    name = name.charAt(0).toUpperCase() + name.slice(1);

    // Replace underscores with spaces
    name = name.replace(/_/g, ' ');

    return name;
}

/**
 * Refresh statistics page
 */
async function refreshStatistics() {
    console.log('🔄 Refreshing statistics...');
    await loadGraphsPage();
}

/**
 * Export statistics data as JSON (bonus feature)
 */
function exportStatistics() {
    console.log('💾 Exporting statistics...');
    // This could be implemented to download data as JSON
    alert('Export feature - Coming soon!');
}

// Export functions to window
window.loadGraphsPage = loadGraphsPage;
window.refreshStatistics = refreshStatistics;
window.exportStatistics = exportStatistics;

console.log('📦 Page2 module loaded');
