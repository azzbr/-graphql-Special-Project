/**
 * Page 1: Profile & Basic Information
 * Displays user profile data, XP, and audit information
 */

/**
 * Load and display all profile data
 */
async function loadProfilePage() {
    console.log('📄 Loading Profile Page...');

    try {
        // Step 1: Get authenticated user's ID
        console.log('1️⃣ Fetching user ID...');
        const userIdData = await graphqlRequest(GET_USER_ID);

        if (!userIdData || !userIdData.user || userIdData.user.length === 0) {
            throw new Error('Failed to get user information');
        }

        const userId = userIdData.user[0].id;
        console.log('✅ User ID:', userId);

        // Step 2: Fetch user basic information (BASIC QUERY)
        console.log('2️⃣ Fetching basic user info...');
        const basicData = await graphqlRequest(GET_USER_BASIC);
        const user = basicData.user[0];
        console.log('✅ Basic data received:', user);

        // Step 3: Fetch user with audit data (NESTED QUERY)
        console.log('3️⃣ Fetching audit data...');
        const auditData = await graphqlRequest(GET_USER_WITH_AUDIT);
        const userWithAudit = auditData.user[0];
        console.log('✅ Audit data received');

        // Step 4: Fetch total XP (QUERY WITH ARGUMENTS + AGGREGATE)
        console.log('4️⃣ Fetching total XP...');
        const xpData = await graphqlRequest(GET_XP_AGGREGATE, { userId: userId });
        const totalXP = xpData.transaction_aggregate.aggregate.sum.amount || 0;
        console.log('✅ Total XP:', totalXP);

        // Display all data
        displayProfileData(user, userWithAudit, totalXP);

        console.log('✅ Profile page loaded successfully!');

    } catch (error) {
        console.error('❌ Error loading profile:', error);
        displayProfileError(error);
    }
}

/**
 * Display profile data in the HTML
 * @param {object} user - Basic user data
 * @param {object} userWithAudit - User data with audit info
 * @param {number} totalXP - Total XP amount
 */
function displayProfileData(user, userWithAudit, totalXP) {
    console.log('🎨 Displaying profile data...');

    // Basic Information Section
    setElementText('user-id', user.id);
    setElementText('user-login', user.login);
    setElementText('user-email', user.email || 'Not available');

    // Full name
    const fullName = [user.firstName, user.lastName]
        .filter(name => name) // Remove null/undefined
        .join(' ') || 'Not available';
    setElementText('user-name', fullName);

    // Campus (you might need to fetch this from another query based on your schema)
    // For now, we'll set a default
    setElementText('user-campus', 'Bahrain');

    // Progress Section
    // Level calculation (you may need to fetch this differently based on your schema)
    const level = calculateLevel(totalXP);
    setElementText('user-level', level);

    // Format XP to KB (divide by 1000)
    const xpInKB = (totalXP / 1000).toFixed(2);
    setElementText('user-xp', `${xpInKB} KB`);

    // Audit Information Section
    const auditRatio = userWithAudit.auditRatio || 0;
    setElementText('audit-ratio', auditRatio.toFixed(2));

    // Convert bytes to MB
    const auditDone = ((userWithAudit.totalUp || 0) / 1000000).toFixed(2);
    const auditReceived = ((userWithAudit.totalDown || 0) / 1000000).toFixed(2);

    setElementText('audit-done', `${auditDone} MB`);
    setElementText('audit-received', `${auditReceived} MB`);

    console.log('✅ Profile data displayed successfully');
}

/**
 * Display error message on profile page
 * @param {Error} error - Error object
 */
function displayProfileError(error) {
    const errorMessage = handleApiError(error);

    // Display error in all info sections
    const errorHTML = `
        <div style="color: var(--error); text-align: center; padding: 20px;">
            <p style="font-size: 1.2rem; margin-bottom: 10px;">⚠️ Error Loading Profile</p>
            <p>${errorMessage}</p>
            <button onclick="loadProfilePage()" style="margin-top: 15px; padding: 10px 20px; cursor: pointer;">
                Retry
            </button>
        </div>
    `;

    // Show error in the first card
    const firstCard = document.querySelector('#profile-section .card-body');
    if (firstCard) {
        firstCard.innerHTML = errorHTML;
    }
}

/**
 * Helper function to safely set element text content
 * @param {string} elementId - ID of the element
 * @param {string} text - Text to set
 */
function setElementText(elementId, text) {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = text;
    } else {
        console.warn(`⚠️ Element not found: ${elementId}`);
    }
}

/**
 * Calculate user level based on total XP
 * This is a basic calculation - adjust based on your school's level formula
 * @param {number} xp - Total XP
 * @returns {number} - User level
 */
function calculateLevel(xp) {
    // Basic level calculation: level = sqrt(xp / 1000)
    // Adjust this formula based on your school's actual level calculation
    const level = Math.floor(Math.sqrt(xp / 1000));
    return level;
}

/**
 * Format number with thousand separators
 * @param {number} num - Number to format
 * @returns {string} - Formatted number
 */
function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/**
 * Calculate percentage
 * @param {number} value - Current value
 * @param {number} total - Total value
 * @returns {number} - Percentage (0-100)
 */
function calculatePercentage(value, total) {
    if (total === 0) return 0;
    return Math.round((value / total) * 100);
}

/**
 * Get audit ratio status message
 * @param {number} ratio - Audit ratio
 * @returns {string} - Status message
 */
function getAuditStatus(ratio) {
    if (ratio < 0.5) {
        return '⚠️ Low - Do more audits!';
    } else if (ratio < 1.0) {
        return '📊 Fair - Keep going!';
    } else if (ratio < 1.5) {
        return '✅ Good - Well balanced!';
    } else {
        return '🌟 Excellent - Great job!';
    }
}

/**
 * Refresh profile data
 */
async function refreshProfile() {
    console.log('🔄 Refreshing profile data...');
    await loadProfilePage();
}

// Export functions to window for global access
window.loadProfilePage = loadProfilePage;
window.refreshProfile = refreshProfile;

console.log('📦 Page1 module loaded');
