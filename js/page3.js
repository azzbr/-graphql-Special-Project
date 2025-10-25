/**
 * Page 3: Projects & Achievements
 * Displays completed projects table and pass/fail ratio chart
 */

/**
 * Load and display projects page
 */
async function loadProjectsPage() {
    console.log('🏆 Loading Projects Page...');

    try {
        // Step 1: Get authenticated user's ID
        console.log('1️⃣ Fetching user ID...');
        const userIdData = await graphqlRequest(GET_USER_ID);

        if (!userIdData || !userIdData.user || userIdData.user.length === 0) {
            throw new Error('Failed to get user information');
        }

        const userId = userIdData.user[0].id;
        console.log('✅ User ID:', userId);

        // Step 2: Fetch XP transactions (completed projects)
        console.log('2️⃣ Fetching project transactions...');
        const projectsData = await graphqlRequest(GET_XP_TRANSACTIONS, { userId: userId });

        if (!projectsData || !projectsData.transaction) {
            throw new Error('Failed to fetch projects data');
        }

        const projects = projectsData.transaction;
        console.log('✅ Projects received:', projects.length);

        // Step 3: Fetch pass/fail statistics
        console.log('3️⃣ Calculating pass/fail statistics...');
        const passFailStats = calculatePassFailStats(projects);
        console.log('✅ Pass/Fail stats:', passFailStats);

        // Display data
        displayProjectsTable(projects);
        displayPassFailChart(passFailStats);

        console.log('✅ Projects page loaded successfully!');

    } catch (error) {
        console.error('❌ Error loading projects:', error);
        displayProjectsError(error);
    }
}

/**
 * Display projects in a table
 * @param {Array} projects - Array of project transaction objects
 */
function displayProjectsTable(projects) {
    console.log('📋 Displaying projects table...');

    const container = document.getElementById('projects-table');
    if (!container) {
        console.error('❌ Projects table container not found');
        return;
    }

    if (!projects || projects.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 40px; color: var(--text-secondary);">
                <p style="font-size: 3rem; margin-bottom: 10px;">📚</p>
                <p style="font-size: 1.1rem;">No completed projects found</p>
            </div>
        `;
        return;
    }

    // Sort projects by date (most recent first)
    const sortedProjects = [...projects].sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );

    // Create table HTML
    let tableHTML = `
        <table>
            <thead>
                <tr>
                    <th>#</th>
                    <th>Project Name</th>
                    <th>XP Earned</th>
                    <th>Type</th>
                    <th>Date Completed</th>
                    <th>Status</th>
                </tr>
            </thead>
            <tbody>
    `;

    sortedProjects.forEach((project, index) => {
        const date = formatDate(project.createdAt);
        const xpKB = (project.amount / 1000).toFixed(1);
        const projectName = project.object?.name || 'Unknown Project';
        const projectType = project.object?.type || 'project';
        const status = project.amount > 0 ? 'PASSED' : 'FAILED';
        const statusColor = project.amount > 0 ? 'var(--success)' : 'var(--error)';

        tableHTML += `
            <tr>
                <td style="font-weight: 600; color: var(--text-secondary);">${index + 1}</td>
                <td style="font-weight: 600;">${escapeHtml(projectName)}</td>
                <td style="color: var(--primary-color); font-weight: 600;">${xpKB} KB</td>
                <td style="text-transform: capitalize;">${escapeHtml(projectType)}</td>
                <td style="color: var(--text-secondary);">${date}</td>
                <td>
                    <span style="
                        display: inline-block;
                        padding: 4px 12px;
                        border-radius: 12px;
                        font-size: 0.85rem;
                        font-weight: 600;
                        background: ${statusColor}22;
                        color: ${statusColor};
                    ">
                        ${status}
                    </span>
                </td>
            </tr>
        `;
    });

    tableHTML += `
            </tbody>
        </table>
    `;

    container.innerHTML = tableHTML;

    // Add summary info
    const totalXP = sortedProjects.reduce((sum, p) => sum + p.amount, 0);
    const summaryHTML = `
        <div style="
            margin-top: 20px;
            padding: 15px;
            background: var(--background);
            border-radius: 8px;
            display: flex;
            justify-content: space-around;
            text-align: center;
        ">
            <div>
                <p style="color: var(--text-secondary); font-size: 0.9rem;">Total Projects</p>
                <p style="font-size: 1.5rem; font-weight: 700; color: var(--primary-color);">
                    ${sortedProjects.length}
                </p>
            </div>
            <div>
                <p style="color: var(--text-secondary); font-size: 0.9rem;">Total XP</p>
                <p style="font-size: 1.5rem; font-weight: 700; color: var(--primary-color);">
                    ${(totalXP / 1000).toFixed(2)} KB
                </p>
            </div>
            <div>
                <p style="color: var(--text-secondary); font-size: 0.9rem;">Average XP</p>
                <p style="font-size: 1.5rem; font-weight: 700; color: var(--primary-color);">
                    ${(totalXP / sortedProjects.length / 1000).toFixed(2)} KB
                </p>
            </div>
        </div>
    `;

    container.innerHTML += summaryHTML;

    console.log('✅ Projects table displayed');
}

/**
 * Calculate pass/fail statistics
 * @param {Array} projects - Array of project objects
 * @returns {object} - Pass/fail statistics
 */
function calculatePassFailStats(projects) {
    if (!projects || projects.length === 0) {
        return { passed: 0, failed: 0, total: 0 };
    }

    // Count projects with positive XP as passed
    const passed = projects.filter(p => p.amount > 0).length;
    const failed = projects.filter(p => p.amount <= 0).length;
    const total = projects.length;

    return {
        passed,
        failed,
        total,
        passRate: total > 0 ? ((passed / total) * 100).toFixed(1) : 0
    };
}

/**
 * Display pass/fail pie chart
 * @param {object} stats - Pass/fail statistics
 */
function displayPassFailChart(stats) {
    console.log('🥧 Displaying pass/fail chart...');

    if (stats.total === 0) {
        const container = document.getElementById('passfail-chart');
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
                    <p style="font-size: 1.1rem;">No project data available</p>
                </div>
            `;
        }
        return;
    }

    // Create pie chart
    createPieChart(stats, 'passfail-chart');
    console.log('✅ Pass/fail chart displayed');
}

/**
 * Display error message on projects page
 * @param {Error} error - Error object
 */
function displayProjectsError(error) {
    const errorMessage = handleApiError(error);

    const errorHTML = `
        <div style="color: var(--error); text-align: center; padding: 40px;">
            <p style="font-size: 1.5rem; margin-bottom: 15px;">⚠️ Error Loading Projects</p>
            <p style="margin-bottom: 20px;">${errorMessage}</p>
            <button onclick="loadProjectsPage()" style="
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

    const tableContainer = document.getElementById('projects-table');
    const chartContainer = document.getElementById('passfail-chart');

    if (tableContainer) tableContainer.innerHTML = errorHTML;
    if (chartContainer) chartContainer.innerHTML = errorHTML;
}

/**
 * Format date to readable string
 * @param {string} dateString - ISO date string
 * @returns {string} - Formatted date
 */
function formatDate(dateString) {
    const date = new Date(dateString);

    const options = {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };

    return date.toLocaleDateString('en-US', options);
}

/**
 * Escape HTML to prevent XSS
 * @param {string} text - Text to escape
 * @returns {string} - Escaped text
 */
function escapeHtml(text) {
    if (!text) return '';

    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}



// Export functions to window
window.loadProjectsPage = loadProjectsPage;

console.log('📦 Page3 module loaded');
