const express = require('express');
const router = express.Router();

const prisma = require('../prismaClient');

const DEFAULT_TEMPLATES = [
  {
    name: 'Standard Academic (Default)',
    isDefault: true,
    bloomsDistribution: {
      Knowledge: 20,
      Understanding: 25,
      Application: 25,
      Analysis: 15,
      Evaluation: 10,
      Creation: 5
    },
    sections: [
      { name: 'Section A', questionType: 'mcq',       count: 10, marksEach: 1 },
      { name: 'Section B', questionType: 'short',      count: 5,  marksEach: 2 },
      { name: 'Section C', questionType: 'long',       count: 3,  marksEach: 10 }
    ]
  },
  {
    name: 'Unit Test Template',
    isDefault: false,
    bloomsDistribution: {
      Knowledge: 30,
      Understanding: 30,
      Application: 20,
      Analysis: 10,
      Evaluation: 5,
      Creation: 5
    },
    sections: [
      { name: 'Section A', questionType: 'truefalse',  count: 5,  marksEach: 1 },
      { name: 'Section B', questionType: 'fillblank',  count: 5,  marksEach: 1 },
      { name: 'Section C', questionType: 'short',      count: 4,  marksEach: 3 }
    ]
  }
];

async function ensureSeeded(userId) {
  const count = await prisma.criteriaTemplate.count({ where: { userId } });
  if (count > 0) return;

  await prisma.criteriaTemplate.createMany({
    data: DEFAULT_TEMPLATES.map((t) => ({
      userId,
      name: t.name,
      isDefault: t.isDefault,
      bloomsDistribution: t.bloomsDistribution,
      sections: t.sections,
    }))
  });
}

// GET /api/criteria
router.get('/', async (req, res, next) => {
  try {
    const userId = req.user.id;
    await ensureSeeded(userId);

    const rows = await prisma.criteriaTemplate.findMany({
      where: { userId },
      orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
      select: { id: true, name: true, isDefault: true, bloomsDistribution: true, sections: true, createdAt: true }
    });

    const criteria = rows.map((r) => ({
      id: r.id,
      name: r.name,
      isDefault: r.isDefault,
      bloomsDistribution: r.bloomsDistribution,
      sections: r.sections,
      createdAt: r.createdAt
    }));

    return res.json({ success: true, criteria });
  } catch (err) {
    return next(err);
  }
});

// GET /api/criteria/:id
router.get('/:id', async (req, res, next) => {
  try {
    const userId = req.user.id;
    const id = String(req.params.id);
    const row = await prisma.criteriaTemplate.findFirst({
      where: { id, userId },
      select: { id: true, name: true, isDefault: true, bloomsDistribution: true, sections: true, createdAt: true }
    });

    if (!row) return res.status(404).json({ success: false, error: 'Criteria template not found.' });

    const criteria = {
      id: row.id,
      name: row.name,
      isDefault: row.isDefault,
      bloomsDistribution: row.bloomsDistribution,
      sections: row.sections,
      createdAt: row.createdAt
    };
    return res.json({ success: true, criteria });
  } catch (err) {
    return next(err);
  }
});

// POST /api/criteria — create new template
router.post('/', async (req, res, next) => {
  try {
    const userId = req.user.id;
    const body = req.body || {};

    const name = String(body.name || '').trim();
    if (!name) return res.status(400).json({ success: false, error: 'Name is required.' });

    const created = await prisma.criteriaTemplate.create({
      data: {
        userId,
        name,
        isDefault: Boolean(body.isDefault),
        bloomsDistribution: body.bloomsDistribution || {},
        sections: body.sections || [],
      },
      select: { id: true, name: true, isDefault: true, bloomsDistribution: true, sections: true, createdAt: true }
    });

    return res.json({ success: true, criteria: created });
  } catch (err) {
    return next(err);
  }
});

// PUT /api/criteria/:id — update existing
router.put('/:id', async (req, res, next) => {
  try {
    const userId = req.user.id;
    const id = String(req.params.id);
    const row = await prisma.criteriaTemplate.findFirst({ where: { id, userId }, select: { id: true } });
    if (!row) return res.status(404).json({ success: false, error: 'Criteria template not found.' });

    const body = req.body || {};
    const updated = await prisma.criteriaTemplate.update({
      where: { id },
      data: {
        name: body.name !== undefined ? String(body.name) : undefined,
        isDefault: body.isDefault !== undefined ? Boolean(body.isDefault) : undefined,
        bloomsDistribution: body.bloomsDistribution !== undefined ? body.bloomsDistribution : undefined,
        sections: body.sections !== undefined ? body.sections : undefined,
      },
      select: { id: true, name: true, isDefault: true, bloomsDistribution: true, sections: true, createdAt: true }
    });

    return res.json({ success: true, criteria: updated });
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/criteria/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const userId = req.user.id;
    const id = String(req.params.id);
    const row = await prisma.criteriaTemplate.findFirst({ where: { id, userId }, select: { id: true, isDefault: true } });
    if (!row) return res.status(404).json({ success: false, error: 'Criteria template not found.' });
    if (row.isDefault) return res.status(400).json({ success: false, error: 'Default template cannot be deleted.' });

    await prisma.criteriaTemplate.delete({ where: { id } });
    return res.json({ success: true, message: 'Deleted.' });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
