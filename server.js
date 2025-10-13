/**
 * Simple Express server for local development
 * Redirects all routes to index.html for client-side routing
 */

const express = require('express');
const path = require('path');
const app = express();

const PORT = 8080;

// Serve static files from root directory
app.use(express.static(__dirname));

// Redirect ALL routes to index.html
// This is necessary for client-side routing to work
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
    console.log(`📁 Serving files from: ${__dirname}`);
    console.log(`✅ All routes redirect to index.html for client-side routing`);
});
