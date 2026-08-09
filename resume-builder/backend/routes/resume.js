const express = require('express');
const Resume = require('../models/Resume');
const requireAuth = require('../middleware/auth');

const router = express.Router();

// Every route below requires a valid JWT
router.use(requireAuth);

// GET /api/resumes  -> list current user's resumes
router.get('/', (req, res) => {
  const resumes = Resume.findAllByUser(req.user.id);
  res.json({ resumes });
});

// POST /api/resumes -> create a new resume
router.post('/', (req, res) => {
  const { title, data } = req.body;
  if (!data) return res.status(400).json({ message: 'Resume data is required.' });

  const resume = Resume.create({
    userId: req.user.id,
    title: title && title.trim() ? title.trim() : 'Untitled Resume',
    data
  });
  res.status(201).json({ resume });
});

// GET /api/resumes/:id -> fetch one resume (only if it belongs to the user)
router.get('/:id', (req, res) => {
  const resume = Resume.findById(req.params.id);
  if (!resume || resume.userId !== req.user.id) {
    return res.status(404).json({ message: 'Resume not found.' });
  }
  res.json({ resume });
});

// PUT /api/resumes/:id -> update a resume
router.put('/:id', (req, res) => {
  const existing = Resume.findById(req.params.id);
  if (!existing || existing.userId !== req.user.id) {
    return res.status(404).json({ message: 'Resume not found.' });
  }
  const { title, data } = req.body;
  const updated = Resume.update(req.params.id, {
    title: title && title.trim() ? title.trim() : existing.title,
    data: data || existing.data
  });
  res.json({ resume: updated });
});

// DELETE /api/resumes/:id -> delete a resume
router.delete('/:id', (req, res) => {
  const existing = Resume.findById(req.params.id);
  if (!existing || existing.userId !== req.user.id) {
    return res.status(404).json({ message: 'Resume not found.' });
  }
  Resume.delete(req.params.id);
  res.json({ message: 'Resume deleted.' });
});

module.exports = router;
