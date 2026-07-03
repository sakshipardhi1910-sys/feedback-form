const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 5000;
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'feedback.json');

app.use(express.json());
app.use(cors());
app.use(express.static(path.join(__dirname, '..')));

function ensureDataFile() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, '[]\n', 'utf8');
  }
}

function readFeedback() {
  ensureDataFile();
  const content = fs.readFileSync(DATA_FILE, 'utf8');

  if (!content.trim()) {
    return [];
  }

  try {
    const feedback = JSON.parse(content);
    return Array.isArray(feedback) ? feedback : [];
  } catch (error) {
    console.error('Invalid feedback data file:', error);
    return [];
  }
}

function writeFeedback(feedback) {
  ensureDataFile();
  fs.writeFileSync(DATA_FILE, `${JSON.stringify(feedback, null, 2)}\n`, 'utf8');
}

function validateFeedback(data) {
  const errors = [];
  const body = data || {};
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const feedback = typeof body.feedback === 'string' ? body.feedback.trim() : '';
  const rating = Number(body.rating);

  if (name.length < 2) {
    errors.push('Name must be at least 2 characters.');
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push('A valid email is required.');
  }

  if (feedback.length < 10) {
    errors.push('Feedback must be at least 10 characters.');
  }

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    errors.push('Rating must be between 1 and 5.');
  }

  return errors;
}

function createFeedback(data) {
  return {
    id: crypto.randomUUID(),
    name: data.name.trim(),
    email: data.email.trim(),
    feedback: data.feedback.trim(),
    rating: Number(data.rating),
    date: new Date().toISOString(),
  };
}

function submitFeedback(req, res) {
  const errors = validateFeedback(req.body);

  if (errors.length) {
    return res.status(400).json({ errors });
  }

  const newFeedback = createFeedback(req.body);

  try {
    const feedback = readFeedback();
    feedback.unshift(newFeedback);
    writeFeedback(feedback);

    return res.status(201).json({
      success: true,
      message: 'Feedback saved successfully.',
      feedback: newFeedback,
    });
  } catch (error) {
    console.error('Save error:', error);
    return res.status(500).json({ errors: ['Unable to save feedback at this time.'] });
  }
}

app.post('/submit-feedback', submitFeedback);
app.post('/api/feedback', submitFeedback);

app.get('/api/feedback', (req, res) => {
  try {
    const feedback = readFeedback();
    return res.json(feedback);
  } catch (error) {
    console.error('Fetch error:', error);
    return res.status(500).json({ error: 'Unable to fetch feedback.' });
  }
});

app.delete('/api/feedback/:id', (req, res) => {
  try {
    const feedback = readFeedback();
    const remainingFeedback = feedback.filter((item) => item.id !== req.params.id);

    if (remainingFeedback.length === feedback.length) {
      return res.status(404).json({ error: 'Feedback not found.' });
    }

    writeFeedback(remainingFeedback);
    return res.json({ message: 'Feedback deleted.' });
  } catch (error) {
    console.error('Delete error:', error);
    return res.status(500).json({ error: 'Unable to delete feedback.' });
  }
});

app.use((_, res) => {
  res.status(404).send('Not found');
});

try {
  ensureDataFile();
  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
} catch (error) {
  console.error('Failed to start server:', error);
  process.exit(1);
}
