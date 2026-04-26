const express = require('express');
const router = express.Router();

const prisma = require('../prismaClient');

// GET /api/papers — list all saved papers
router.get('/', async (req, res, next) => {
  try {
    const userId = req.user.id;
    const rows = await prisma.paper.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      select: { id: true, subject: true, examType: true, totalMarks: true, createdAt: true, title: true, paperJson: true }
    });

    const papers = rows.map((p) => {
      const json = p.paperJson || {};
      return {
        id: p.id,
        paperTitle: json.paperTitle || p.title,
        subject: p.subject,
        examType: p.examType,
        totalMarks: p.totalMarks,
        createdAt: p.createdAt
      };
    });

    return res.json({ success: true, papers });
  } catch (err) {
    return next(err);
  }
});

// GET /api/papers/:id — get one paper
router.get('/:id', async (req, res, next) => {
  try {
    const userId = req.user.id;
    const id = String(req.params.id);

    const row = await prisma.paper.findFirst({
      where: { id, userId },
      select: { id: true, paperJson: true, createdAt: true }
    });

    if (!row) return res.status(404).json({ success: false, error: 'Paper not found.' });
    const paper = { ...(row.paperJson || {}), id: row.id, createdAt: row.createdAt };
    return res.json({ success: true, paper });
  } catch (err) {
    return next(err);
  }
});

// POST /api/papers — save a paper
router.post('/', async (req, res, next) => {
  try {
    const userId = req.user.id;
    const paper = req.body || {};
    const subject = String(paper.subject || '').trim();

    if (!subject) return res.status(400).json({ success: false, error: 'Subject is required.' });

    const title = String(paper.paperTitle || paper.title || `${subject} Examination`).trim();
    const examType = paper.examType ? String(paper.examType) : null;
    const totalMarks = Number.isFinite(paper.totalMarks) ? paper.totalMarks : null;

    const created = await prisma.paper.create({
      data: {
        userId,
        title,
        subject,
        examType,
        totalMarks,
        paperJson: paper
      },
      select: { id: true, paperJson: true, createdAt: true }
    });

    const saved = { ...(created.paperJson || {}), id: created.id, createdAt: created.createdAt };
    return res.json({ success: true, paper: saved });
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/papers/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const userId = req.user.id;
    const id = String(req.params.id);

    const row = await prisma.paper.findFirst({ where: { id, userId }, select: { id: true } });
    if (!row) return res.status(404).json({ success: false, error: 'Paper not found.' });

    await prisma.paper.delete({ where: { id } });
    return res.json({ success: true, message: 'Paper deleted.' });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
