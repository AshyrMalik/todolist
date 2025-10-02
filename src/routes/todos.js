import { Router } from 'express';
import Todo from '../models/Todo.js';

const router = Router();

// GET /api/todos - list user's todos
router.get('/', async (req, res) => {
  try {
    const todos = await Todo.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(todos);
  } catch (err) {
    console.error('Get todos error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/todos - create todo
router.post('/', async (req, res) => {
  try {
    const { title } = req.body;
    if (!title) return res.status(400).json({ message: 'Title is required' });
    const todo = await Todo.create({ title, user: req.user.id });
    res.status(201).json(todo);
  } catch (err) {
    console.error('Create todo error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// PUT /api/todos/:id - update todo (title/completed)
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, completed } = req.body;

    const todo = await Todo.findOneAndUpdate(
      { _id: id, user: req.user.id },
      { $set: { ...(title !== undefined && { title }), ...(completed !== undefined && { completed }) } },
      { new: true }
    );

    if (!todo) return res.status(404).json({ message: 'Todo not found' });
    res.json(todo);
  } catch (err) {
    console.error('Update todo error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE /api/todos/:id - delete todo
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await Todo.findOneAndDelete({ _id: id, user: req.user.id });
    if (!result) return res.status(404).json({ message: 'Todo not found' });
    res.json({ message: 'Deleted' });
  } catch (err) {
    console.error('Delete todo error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
