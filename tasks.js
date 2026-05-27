const express = require('express');
const { dbQuery } = require('../db');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Helper to broadcast changes
const broadcastTaskUpdate = (req, action, task) => {
  if (req.io) {
    const userRoom = `user_${req.user.id}`;
    req.io.to(userRoom).emit('task_change', { action, task });
    console.log(`Socket.io: Emitted '${action}' to room '${userRoom}'`);
  }
};

// GET all tasks for the logged-in user
router.get('/', authMiddleware, async (req, res) => {
  try {
    const tasks = await dbQuery.all(
      'SELECT * FROM tasks WHERE user_id = ? ORDER BY id DESC',
      [req.user.id]
    );
    res.json(tasks);
  } catch (error) {
    console.error('Fetch tasks error:', error);
    res.status(500).json({ message: 'Server error retrieving tasks' });
  }
});

// POST - Create a new task
router.post('/', authMiddleware, async (req, res) => {
  const { title, description, priority, due_date, category, status } = req.body;

  if (!title) {
    return res.status(400).json({ message: 'Task title is required' });
  }

  try {
    const result = await dbQuery.run(
      `INSERT INTO tasks (title, description, status, priority, due_date, category, user_id) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        title,
        description || '',
        status || 'todo',
        priority || 'medium',
        due_date || '',
        category || 'Personal',
        req.user.id
      ]
    );

    const newTask = {
      id: result.id,
      title,
      description: description || '',
      status: status || 'todo',
      priority: priority || 'medium',
      due_date: due_date || '',
      category: category || 'Personal',
      user_id: req.user.id
    };

    broadcastTaskUpdate(req, 'create', newTask);

    res.status(201).json(newTask);
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({ message: 'Server error creating task' });
  }
});

// PUT - Update an existing task
router.put('/:id', authMiddleware, async (req, res) => {
  const taskId = req.params.id;
  const { title, description, status, priority, due_date, category } = req.body;

  if (!title) {
    return res.status(400).json({ message: 'Task title is required' });
  }

  try {
    // Verify task ownership
    const task = await dbQuery.get('SELECT * FROM tasks WHERE id = ? AND user_id = ?', [taskId, req.user.id]);
    if (!task) {
      return res.status(404).json({ message: 'Task not found or unauthorized' });
    }

    await dbQuery.run(
      `UPDATE tasks 
       SET title = ?, description = ?, status = ?, priority = ?, due_date = ?, category = ?
       WHERE id = ? AND user_id = ?`,
      [
        title,
        description !== undefined ? description : task.description,
        status || task.status,
        priority || task.priority,
        due_date !== undefined ? due_date : task.due_date,
        category || task.category,
        taskId,
        req.user.id
      ]
    );

    const updatedTask = {
      id: parseInt(taskId),
      title,
      description: description !== undefined ? description : task.description,
      status: status || task.status,
      priority: priority || task.priority,
      due_date: due_date !== undefined ? due_date : task.due_date,
      category: category || task.category,
      user_id: req.user.id
    };

    broadcastTaskUpdate(req, 'update', updatedTask);

    res.json(updatedTask);
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({ message: 'Server error updating task' });
  }
});

// DELETE - Delete a task
router.delete('/:id', authMiddleware, async (req, res) => {
  const taskId = req.params.id;

  try {
    // Verify task ownership
    const task = await dbQuery.get('SELECT * FROM tasks WHERE id = ? AND user_id = ?', [taskId, req.user.id]);
    if (!task) {
      return res.status(404).json({ message: 'Task not found or unauthorized' });
    }

    await dbQuery.run('DELETE FROM tasks WHERE id = ? AND user_id = ?', [taskId, req.user.id]);

    broadcastTaskUpdate(req, 'delete', { id: parseInt(taskId) });

    res.json({ message: 'Task deleted successfully', id: parseInt(taskId) });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({ message: 'Server error deleting task' });
  }
});

module.exports = router;
