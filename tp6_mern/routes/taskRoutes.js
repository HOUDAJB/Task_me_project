const express = require('express');
const router = express.Router();
const Task = require('../models/Task');

const authorize = require('../middlewares/authorize');

// Récupérer toutes les tâches (Tout le monde connecté peut voir ?) -> OUI
router.get('/', async (req, res, next) => {
  try {
    const tasks = await Task.find().populate('assignedTo', 'username grade'); // Populate username and grade
    res.json({ success: true, data: tasks });
  } catch (err) {
    next(err);
  }
});

// Récupérer une tâche par ID
router.get('/:id', async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id).populate('assignedTo', 'username grade');
    if (!task) {
      const err = new Error('Task not found');
      err.statusCode = 404;
      return next(err);
    }
    res.json({ success: true, data: task });
  } catch (err) {
    next(err);
  }
});

// Créer une nouvelle tâche (Admin/Coordinator Only)
router.post('/', authorize(['coordinateur', 'superAdmin']), async (req, res, next) => {
  try {
    const newTask = new Task(req.body);
    await newTask.save();
    res.status(201).json({ success: true, data: newTask });
  } catch (err) {
    next(err);
  }
});

// Mettre à jour une tâche (Admin/Coordinator Only)
router.put('/:id', authorize(['coordinateur', 'superAdmin']), async (req, res, next) => {
  try {
    const updatedTask = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updatedTask) {
      const err = new Error('Task not found');
      err.statusCode = 404;
      return next(err);
    }
    res.json({ success: true, data: updatedTask });
  } catch (err) {
    next(err);
  }
});

// Supprimer une tâche (Admin/Coordinator Only)
router.delete('/:id', authorize(['coordinateur', 'superAdmin']), async (req, res, next) => {
  try {
    const deletedTask = await Task.findByIdAndDelete(req.params.id);
    if (!deletedTask) {
      const err = new Error('Task not found');
      err.statusCode = 404;
      return next(err);
    }
    res.json({ success: true, message: 'Task deleted' });
  } catch (err) {
    next(err);
  }
});



const pdfService = require('../services/pdfService');

// ... (other routes)

// GET /api/tasks/:id/pdf
router.get('/:id/pdf', authorize(['coordinateur', 'superAdmin']), async (req, res) => {
  try {
    const task = await Task.findById(req.params.id).populate('assignedTo');
    if (!task) return res.status(404).json({ message: 'Task not found' });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=dossier_${task.taskName}.pdf`);

    pdfService.generateAdministrativeFile(task, res);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
