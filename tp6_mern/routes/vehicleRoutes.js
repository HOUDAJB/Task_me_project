const express = require('express');
const router = express.Router();
const Vehicle = require('../models/Vehicle');
const Task = require('../models/Task');
const authorize = require('../middlewares/authorize');

// GET /api/vehicles - List all vehicles
router.get('/', async (req, res) => {
    try {
        const vehicles = await Vehicle.find();
        res.json({ success: true, data: vehicles });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// POST /api/vehicles - Create a vehicle (Admin/Coordinator)
router.post('/', authorize(['coordinateur', 'superAdmin']), async (req, res) => {
    try {
        const vehicle = new Vehicle(req.body);
        await vehicle.save();
        res.status(201).json({ success: true, data: vehicle });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// DELETE /api/vehicles/:id
router.delete('/:id', authorize(['coordinateur', 'superAdmin']), async (req, res) => {
    try {
        await Vehicle.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'Vehicle deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// POST /api/vehicles/assign - Assign vehicle to task
// Body: { vehicleId, taskId }
router.post('/assign', authorize(['coordinateur', 'superAdmin']), async (req, res) => {
    try {
        const { vehicleId, taskId } = req.body;

        const task = await Task.findById(taskId);
        if (!task) return res.status(404).json({ message: 'Task not found' });

        const vehicle = await Vehicle.findById(vehicleId);
        if (!vehicle) return res.status(404).json({ message: 'Vehicle not found' });

        if (vehicle.status === 'maintenance') {
            return res.status(400).json({ message: 'Vehicle is in maintenance' });
        }

        // Check Availability / Sharing
        // 1. Find overlapping tasks assigned to this vehicle
        const concurrentTasks = await Task.find({
            assignedVehicle: vehicleId,
            _id: { $ne: taskId }, // Exclude current task
            taskStatus: { $ne: 'terminée' },
            $or: [
                { startDate: { $lt: task.endDate }, endDate: { $gt: task.startDate } }
            ]
        });

        if (concurrentTasks.length > 0) {
            // Overlap found. Check Sharing Rules.

            // Rule 1: Same Direction
            const differentDirection = concurrentTasks.some(t => t.direction !== task.direction);
            if (differentDirection) {
                return res.status(400).json({ message: 'Vehicle is busy in another direction during this period.' });
            }

            // Rule 2: Capacity
            // User 'places' field in Task (default 1)
            const occupants = concurrentTasks.reduce((sum, t) => sum + (t.places || 1), 0);
            const needed = task.places || 1;

            if (occupants + needed > vehicle.capacity) {
                return res.status(400).json({ message: `Vehicle full. Capacity: ${vehicle.capacity}, Occupied: ${occupants}, Needed: ${needed}` });
            }

            // If OK, proceed (Shared Attribution)
        }

        // Assign
        task.assignedVehicle = vehicleId;
        await task.save();

        res.json({ success: true, message: 'Vehicle assigned successfully', task });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// PUT /api/vehicles/:id - Update a vehicle
router.put('/:id', authorize(['coordinateur', 'superAdmin']), async (req, res) => {
    try {
        const updatedVehicle = await Vehicle.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!updatedVehicle) return res.status(404).json({ message: 'Vehicle not found' });
        res.json({ success: true, data: updatedVehicle });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

module.exports = router;
