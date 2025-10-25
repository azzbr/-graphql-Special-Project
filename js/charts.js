/**
 * SVG Chart Generator
 * Creates charts using PURE SVG (no libraries!)
 * Demonstrates SVG creation as required by project
 */

/**
 * Create SVG Line Chart for XP over time
 * @param {Array} data - Array of transaction objects
 * @param {string} containerId - Container element ID
 */
function createLineChart(data, containerId) {
    console.log('📈 Creating line chart...');

    const container = document.getElementById(containerId);
    if (!container) {
        console.error(`❌ Container not found: ${containerId}`);
        return;
    }

    // Clear container
    container.innerHTML = '';

    if (!data || data.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">No data available</p>';
        return;
    }

    // Chart dimensions
    const width = 600;
    const height = 350;
    const padding = 60;
    const chartWidth = width - (padding * 2);
    const chartHeight = height - (padding * 2);

    // Calculate cumulative XP
    let cumulative = 0;
    const chartData = data.map(item => {
        cumulative += item.amount;
        return {
            date: new Date(item.createdAt),
            xp: cumulative / 1000, // Convert to KB
            name: item.object?.name || 'Unknown'
        };
    });

    // Find min/max values
    const maxXP = Math.max(...chartData.map(d => d.xp));
    const minDate = chartData[0].date;
    const maxDate = chartData[chartData.length - 1].date;
    const dateRange = maxDate - minDate;

    // Create SVG element
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("width", "100%");
    svg.setAttribute("height", height);
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    svg.style.maxWidth = "100%";

    // Create background
    const background = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    background.setAttribute("width", width);
    background.setAttribute("height", height);
    background.setAttribute("fill", "#ffffff");
    svg.appendChild(background);

    // Create grid lines
    const gridGroup = document.createElementNS("http://www.w3.org/2000/svg", "g");
    for (let i = 0; i <= 5; i++) {
        const y = padding + (chartHeight / 5) * i;
        const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
        line.setAttribute("x1", padding);
        line.setAttribute("y1", y);
        line.setAttribute("x2", width - padding);
        line.setAttribute("y2", y);
        line.setAttribute("stroke", "#e2e8f0");
        line.setAttribute("stroke-width", "1");
        gridGroup.appendChild(line);
    }
    svg.appendChild(gridGroup);

    // Create path for line
    const pathData = chartData.map((point, index) => {
        const x = padding + (chartWidth * (point.date - minDate) / dateRange);
        const y = height - padding - (chartHeight * point.xp / maxXP);
        return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
    }).join(' ');

    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", pathData);
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", "#667eea");
    path.setAttribute("stroke-width", "3");
    path.setAttribute("stroke-linecap", "round");
    path.setAttribute("stroke-linejoin", "round");
    svg.appendChild(path);

    // Add area fill
    const areaPath = pathData + ` L ${width - padding} ${height - padding} L ${padding} ${height - padding} Z`;
    const area = document.createElementNS("http://www.w3.org/2000/svg", "path");
    area.setAttribute("d", areaPath);
    area.setAttribute("fill", "url(#gradient)");
    area.setAttribute("opacity", "0.3");

    // Create gradient
    const defs = document.createElementNS("http://www.w3.org/2000/svg", "defs");
    const gradient = document.createElementNS("http://www.w3.org/2000/svg", "linearGradient");
    gradient.setAttribute("id", "gradient");
    gradient.setAttribute("x1", "0%");
    gradient.setAttribute("y1", "0%");
    gradient.setAttribute("x2", "0%");
    gradient.setAttribute("y2", "100%");

    const stop1 = document.createElementNS("http://www.w3.org/2000/svg", "stop");
    stop1.setAttribute("offset", "0%");
    stop1.setAttribute("style", "stop-color:#667eea;stop-opacity:0.8");

    const stop2 = document.createElementNS("http://www.w3.org/2000/svg", "stop");
    stop2.setAttribute("offset", "100%");
    stop2.setAttribute("style", "stop-color:#667eea;stop-opacity:0");

    gradient.appendChild(stop1);
    gradient.appendChild(stop2);
    defs.appendChild(gradient);
    svg.appendChild(defs);
    svg.appendChild(area);

    // Add data points
    chartData.forEach((point, index) => {
        const x = padding + (chartWidth * (point.date - minDate) / dateRange);
        const y = height - padding - (chartHeight * point.xp / maxXP);

        const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        circle.setAttribute("cx", x);
        circle.setAttribute("cy", y);
        circle.setAttribute("r", "4");
        circle.setAttribute("fill", "#667eea");
        circle.setAttribute("stroke", "#ffffff");
        circle.setAttribute("stroke-width", "2");

        // Add hover effect
        circle.style.cursor = "pointer";
        circle.addEventListener('mouseenter', () => {
            circle.setAttribute("r", "6");
            showTooltip(x, y, point.name, point.xp);
        });
        circle.addEventListener('mouseleave', () => {
            circle.setAttribute("r", "4");
            hideTooltip();
        });

        svg.appendChild(circle);
    });

    // Y-axis labels
    for (let i = 0; i <= 5; i++) {
        const value = (maxXP / 5) * i;
        const y = height - padding - (chartHeight / 5) * i;

        const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
        text.setAttribute("x", padding - 10);
        text.setAttribute("y", y + 5);
        text.setAttribute("text-anchor", "end");
        text.setAttribute("font-size", "12");
        text.setAttribute("fill", "#718096");
        text.textContent = `${value.toFixed(0)} KB`;
        svg.appendChild(text);
    }

    // X-axis label
    const xLabel = document.createElementNS("http://www.w3.org/2000/svg", "text");
    xLabel.setAttribute("x", width / 2);
    xLabel.setAttribute("y", height - 10);
    xLabel.setAttribute("text-anchor", "middle");
    xLabel.setAttribute("font-size", "14");
    xLabel.setAttribute("fill", "#2d3748");
    xLabel.setAttribute("font-weight", "600");
    xLabel.textContent = "Project Timeline";
    svg.appendChild(xLabel);

    // Y-axis label
    const yLabel = document.createElementNS("http://www.w3.org/2000/svg", "text");
    yLabel.setAttribute("x", -height / 2);
    yLabel.setAttribute("y", 20);
    yLabel.setAttribute("text-anchor", "middle");
    yLabel.setAttribute("font-size", "14");
    yLabel.setAttribute("fill", "#2d3748");
    yLabel.setAttribute("font-weight", "600");
    yLabel.setAttribute("transform", `rotate(-90)`);
    yLabel.textContent = "Total XP (KB)";
    svg.appendChild(yLabel);

    container.appendChild(svg);
    console.log('✅ Line chart created');
}

/**
 * Create SVG Radar Chart for skills
 * @param {Array} skills - Array of skill objects
 * @param {string} containerId - Container element ID
 */
function createRadarChart(skills, containerId) {
    console.log('🎯 Creating radar chart...');

    const container = document.getElementById(containerId);
    if (!container) {
        console.error(`❌ Container not found: ${containerId}`);
        return;
    }

    container.innerHTML = '';

    if (!skills || skills.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">No skills data available</p>';
        return;
    }

    // Filter for specific skills: prog, go, front-end, back-end, html, js
    const desiredSkills = ['skill_prog', 'skill_go', 'skill_front-end', 'skill_back-end', 'skill_html', 'skill_js'];

    const topSkills = skills
        .filter(skill => desiredSkills.includes(skill.type))
        .sort((a, b) => desiredSkills.indexOf(a.type) - desiredSkills.indexOf(b.type)); // Keep desired order

    const maxValue = Math.max(...topSkills.map(s => s.amount));

    // Chart dimensions
    const size = 350;
    const center = size / 2;
    const radius = 120;
    const levels = 5;

    // Create SVG
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("width", "100%");
    svg.setAttribute("height", size);
    svg.setAttribute("viewBox", `0 0 ${size} ${size}`);
    svg.style.maxWidth = "100%";

    // Background
    const background = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    background.setAttribute("width", size);
    background.setAttribute("height", size);
    background.setAttribute("fill", "#ffffff");
    svg.appendChild(background);

    // Draw level circles (grid)
    for (let i = 1; i <= levels; i++) {
        const r = (radius / levels) * i;
        const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        circle.setAttribute("cx", center);
        circle.setAttribute("cy", center);
        circle.setAttribute("r", r);
        circle.setAttribute("fill", "none");
        circle.setAttribute("stroke", "#e2e8f0");
        circle.setAttribute("stroke-width", "1");
        svg.appendChild(circle);
    }

    // Draw axis lines
    const angleStep = (Math.PI * 2) / topSkills.length;
    topSkills.forEach((skill, index) => {
        const angle = angleStep * index - Math.PI / 2;
        const x = center + Math.cos(angle) * radius;
        const y = center + Math.sin(angle) * radius;

        const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
        line.setAttribute("x1", center);
        line.setAttribute("y1", center);
        line.setAttribute("x2", x);
        line.setAttribute("y2", y);
        line.setAttribute("stroke", "#cbd5e0");
        line.setAttribute("stroke-width", "1");
        svg.appendChild(line);
    });

    // Draw data polygon
    const points = topSkills.map((skill, index) => {
        const angle = angleStep * index - Math.PI / 2;
        const value = (skill.amount / maxValue) * radius;
        const x = center + Math.cos(angle) * value;
        const y = center + Math.sin(angle) * value;
        return `${x},${y}`;
    }).join(' ');

    const polygon = document.createElementNS("http://www.w3.org/2000/svg", "polygon");
    polygon.setAttribute("points", points);
    polygon.setAttribute("fill", "#667eea");
    polygon.setAttribute("fill-opacity", "0.3");
    polygon.setAttribute("stroke", "#667eea");
    polygon.setAttribute("stroke-width", "2");
    svg.appendChild(polygon);

    // Add data points and labels
    topSkills.forEach((skill, index) => {
        const angle = angleStep * index - Math.PI / 2;
        const value = (skill.amount / maxValue) * radius;
        const x = center + Math.cos(angle) * value;
        const y = center + Math.sin(angle) * value;

        // Data point
        const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        circle.setAttribute("cx", x);
        circle.setAttribute("cy", y);
        circle.setAttribute("r", "5");
        circle.setAttribute("fill", "#667eea");
        circle.setAttribute("stroke", "#ffffff");
        circle.setAttribute("stroke-width", "2");
        svg.appendChild(circle);

        // Label
        const labelDistance = radius + 30;
        const labelX = center + Math.cos(angle) * labelDistance;
        const labelY = center + Math.sin(angle) * labelDistance;

        const skillName = skill.type.replace('skill_', '');

        const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
        text.setAttribute("x", labelX);
        text.setAttribute("y", labelY);
        text.setAttribute("text-anchor", "middle");
        text.setAttribute("font-size", "12");
        text.setAttribute("fill", "#2d3748");
        text.setAttribute("font-weight", "600");
        text.textContent = `${skillName} (${skill.amount}%)`;
        svg.appendChild(text);
    });

    container.appendChild(svg);
    console.log('✅ Radar chart created');
}

/**
 * Create SVG Pie Chart for pass/fail ratio
 * @param {object} data - Object with passed and failed counts
 * @param {string} containerId - Container element ID
 */
function createPieChart(data, containerId) {
    console.log('🥧 Creating pie chart...');

    const container = document.getElementById(containerId);
    if (!container) {
        console.error(`❌ Container not found: ${containerId}`);
        return;
    }

    container.innerHTML = '';

    const passed = data.passed || 0;
    const failed = data.failed || 0;
    const total = passed + failed;

    if (total === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">No project data available</p>';
        return;
    }

    // Chart dimensions
    const size = 300;
    const center = size / 2;
    const radius = 100;

    // Create SVG
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("width", "100%");
    svg.setAttribute("height", size);
    svg.setAttribute("viewBox", `0 0 ${size} ${size}`);
    svg.style.maxWidth = "100%";

    // Background
    const background = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    background.setAttribute("width", size);
    background.setAttribute("height", size);
    background.setAttribute("fill", "#ffffff");
    svg.appendChild(background);

    // Calculate percentages
    const passedPercent = (passed / total) * 100;
    const failedPercent = (failed / total) * 100;

    // Calculate angles
    const passedAngle = (passed / total) * 360;

    // Draw passed slice
    if (passed > 0) {
        const path = createPieSlice(center, center, radius, 0, passedAngle, "#48bb78");
        svg.appendChild(path);
    }

    // Draw failed slice
    if (failed > 0) {
        const path = createPieSlice(center, center, radius, passedAngle, 360, "#f56565");
        svg.appendChild(path);
    }

    // Center circle (donut effect)
    const centerCircle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    centerCircle.setAttribute("cx", center);
    centerCircle.setAttribute("cy", center);
    centerCircle.setAttribute("r", radius * 0.6);
    centerCircle.setAttribute("fill", "#ffffff");
    svg.appendChild(centerCircle);

    // Center text
    const totalText = document.createElementNS("http://www.w3.org/2000/svg", "text");
    totalText.setAttribute("x", center);
    totalText.setAttribute("y", center - 10);
    totalText.setAttribute("text-anchor", "middle");
    totalText.setAttribute("font-size", "24");
    totalText.setAttribute("font-weight", "700");
    totalText.setAttribute("fill", "#2d3748");
    totalText.textContent = total;
    svg.appendChild(totalText);

    const totalLabel = document.createElementNS("http://www.w3.org/2000/svg", "text");
    totalLabel.setAttribute("x", center);
    totalLabel.setAttribute("y", center + 15);
    totalLabel.setAttribute("text-anchor", "middle");
    totalLabel.setAttribute("font-size", "14");
    totalLabel.setAttribute("fill", "#718096");
    totalLabel.textContent = "Projects";
    svg.appendChild(totalLabel);

    // Legend
    const legendY = size - 40;

    // Passed legend
    const passedRect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    passedRect.setAttribute("x", 20);
    passedRect.setAttribute("y", legendY);
    passedRect.setAttribute("width", 15);
    passedRect.setAttribute("height", 15);
    passedRect.setAttribute("fill", "#48bb78");
    svg.appendChild(passedRect);

    const passedText = document.createElementNS("http://www.w3.org/2000/svg", "text");
    passedText.setAttribute("x", 40);
    passedText.setAttribute("y", legendY + 12);
    passedText.setAttribute("font-size", "12");
    passedText.setAttribute("fill", "#2d3748");
    passedText.textContent = `Passed: ${passed} (${passedPercent.toFixed(1)}%)`;
    svg.appendChild(passedText);

    // Failed legend
    const failedRect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    failedRect.setAttribute("x", 180);
    failedRect.setAttribute("y", legendY);
    failedRect.setAttribute("width", 15);
    failedRect.setAttribute("height", 15);
    failedRect.setAttribute("fill", "#f56565");
    svg.appendChild(failedRect);

    const failedText = document.createElementNS("http://www.w3.org/2000/svg", "text");
    failedText.setAttribute("x", 200);
    failedText.setAttribute("y", legendY + 12);
    failedText.setAttribute("font-size", "12");
    failedText.setAttribute("fill", "#2d3748");
    failedText.textContent = `Failed: ${failed} (${failedPercent.toFixed(1)}%)`;
    svg.appendChild(failedText);

    container.appendChild(svg);
    console.log('✅ Pie chart created');
}

/**
 * Helper function to create pie slice path
 * @param {number} cx - Center X
 * @param {number} cy - Center Y
 * @param {number} radius - Radius
 * @param {number} startAngle - Start angle in degrees
 * @param {number} endAngle - End angle in degrees
 * @param {string} color - Fill color
 * @returns {SVGElement} - Path element
 */
function createPieSlice(cx, cy, radius, startAngle, endAngle, color) {
    const startRad = (startAngle - 90) * Math.PI / 180;
    const endRad = (endAngle - 90) * Math.PI / 180;

    const x1 = cx + radius * Math.cos(startRad);
    const y1 = cy + radius * Math.sin(startRad);
    const x2 = cx + radius * Math.cos(endRad);
    const y2 = cy + radius * Math.sin(endRad);

    const largeArc = endAngle - startAngle > 180 ? 1 : 0;

    const pathData = [
        `M ${cx} ${cy}`,
        `L ${x1} ${y1}`,
        `A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2}`,
        'Z'
    ].join(' ');

    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", pathData);
    path.setAttribute("fill", color);
    path.setAttribute("stroke", "#ffffff");
    path.setAttribute("stroke-width", "2");

    return path;
}

/**
 * Show tooltip (for hover effects)
 */
function showTooltip(x, y, name, value) {
    // Simple tooltip implementation
    const tooltip = document.createElement('div');
    tooltip.id = 'chart-tooltip';
    tooltip.style.position = 'fixed';
    tooltip.style.background = 'rgba(0, 0, 0, 0.8)';
    tooltip.style.color = 'white';
    tooltip.style.padding = '8px 12px';
    tooltip.style.borderRadius = '4px';
    tooltip.style.fontSize = '12px';
    tooltip.style.pointerEvents = 'none';
    tooltip.style.zIndex = '10000';
    tooltip.innerHTML = `<strong>${name}</strong><br>${value.toFixed(2)} KB`;

    document.body.appendChild(tooltip);
}

/**
 * Hide tooltip
 */
function hideTooltip() {
    const tooltip = document.getElementById('chart-tooltip');
    if (tooltip) {
        tooltip.remove();
    }
}

// Export functions to window
window.createLineChart = createLineChart;
window.createRadarChart = createRadarChart;
window.createPieChart = createPieChart;

console.log('📦 Charts module loaded');
