const Task = require('../models/Task');

// @desc    Get all tasks for the authenticated user
// @route   GET /api/tasks
// @access  Private
const getTasks = async (req, res, next) => {
  try {
    const tasks = await Task.find({ userId: req.user.id });
    res.json(tasks);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new task
// @route   POST /api/tasks
// @access  Private
const createTask = async (req, res, next) => {
  try {
    const { title, description, stage } = req.body;

    if (!title || title.trim() === '') {
      res.status(400);
      throw new Error('Task title is required');
    }

    // Validate stage if provided
    const validStages = ['Todo', 'In Progress', 'Done'];
    if (stage && !validStages.includes(stage)) {
      res.status(400);
      throw new Error('Invalid task stage. Must be Todo, In Progress, or Done');
    }

    const newTask = await Task.create({
      title: title.trim(),
      description: description || '',
      stage: stage || 'Todo',
      userId: req.user.id
    });

    res.status(201).json(newTask);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a task (title, description, or stage)
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = async (req, res, next) => {
  try {
    const { title, description, stage } = req.body;
    const taskId = req.params.id;

    // Find task
    const task = await Task.findById(taskId);
    if (!task) {
      res.status(404);
      throw new Error('Task not found');
    }

    // Verify task owner
    if (task.userId.toString() !== req.user.id) {
      res.status(403);
      throw new Error('Not authorized to access or modify this task');
    }

    // Prepare updates
    const updates = {};
    if (title !== undefined) {
      if (title.trim() === '') {
        res.status(400);
        throw new Error('Task title cannot be empty');
      }
      updates.title = title.trim();
    }
    if (description !== undefined) {
      updates.description = description;
    }
    if (stage !== undefined) {
      const validStages = ['Todo', 'In Progress', 'Done'];
      if (!validStages.includes(stage)) {
        res.status(400);
        throw new Error('Invalid task stage. Must be Todo, In Progress, or Done');
      }
      updates.stage = stage;
    }

    const updatedTask = await Task.findByIdAndUpdate(taskId, updates);
    res.json(updatedTask);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = async (req, res, next) => {
  try {
    const taskId = req.params.id;

    // Find task
    const task = await Task.findById(taskId);
    if (!task) {
      res.status(404);
      throw new Error('Task not found');
    }

    // Verify task owner
    if (task.userId.toString() !== req.user.id) {
      res.status(403);
      throw new Error('Not authorized to delete this task');
    }

    await Task.findByIdAndDelete(taskId);
    res.json({ message: 'Task deleted successfully', taskId });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTasks,
  createTask,
  updateTask,
  deleteTask
};
