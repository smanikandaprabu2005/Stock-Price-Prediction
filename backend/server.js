const express = require('express');
const path = require('path');
const cors = require('cors');

const app = express();
const port = 5001; // Changed port to 5001 to avoid conflict with app.py

// Enable CORS for all routes
app.use(cors());

// Serve the CSV file
app.get('/data', (req, res) => {
  res.sendFile(path.join(__dirname, 'combined_file_preprocessed.csv'));
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});