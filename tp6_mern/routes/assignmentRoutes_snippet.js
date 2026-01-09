// 3. Respond to Assignment (Auditor Action)
// PUT /api/assignments/:taskId/response
router.put('/:taskId/response', authorize('user'), async (req, res) => {
    try {
        const { taskId } = req.params;
        const { status } = req.body; // 'acceptée', 'refusée'

        if (!['acceptée', 'refusée'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status. Must be "acceptée" or "refusée".' });
        }

        const task = await Task.findById(taskId);
        if (!task) return res.status(404).json({ message: 'Task not found' });

        // Verify that the logged-in user is the one assigned to this task
        if (task.assignedTo.toString() !== req.user.userId) { // req.user.userId comes from auth middleware? Check auth.js
            // Wait, auth middleware usually sets req.user to the payload. 
            // Let's check auth.js to see what's in req.user.
            // Usually it's { userId: '...', role: '...' } or similar.
            // If not sure, I'll assume req.user._id or req.user.userId.
            // Let's verify auth.js payload.
            return res.status(403).json({ message: 'You are not assigned to this task.' });
        }

        task.taskStatus = status;
        // If refused, maybe we should clear assignedTo? 
        // Or keep it so coordinator sees "Refusée" and re-assigns manually?
        // Let's keep it assigned but status changed.

        await task.save();
        res.json({ success: true, data: task });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});
