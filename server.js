require('dotenv').config();
const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const ELASTIC_BASE_URL = process.env.ELASTIC_BASE_URL;
const ELASTIC_API_KEY = process.env.ELASTIC_API_KEY;

app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/approve/:executionId', async (req, res) => {
  const { executionId } = req.params;

  if (!executionId) {
    return res.status(400).json({ error: 'executionId is required' });
  }

  const url = `${ELASTIC_BASE_URL}:${process.env.KIBANA_PORT}/api/workflows/executions/${executionId}/resume`;
  console.log(url);
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `ApiKey ${ELASTIC_API_KEY}`,
        'Content-Type': 'application/json',
        'kbn-xsrf': 'true',
      },
      body: JSON.stringify({ input: { approved: true } }),
    });

    if (!response.ok) {
      const text = await response.text();
      return res.status(response.status).json({ error: text });
    }

    const data = await response.json().catch(() => ({}));
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
