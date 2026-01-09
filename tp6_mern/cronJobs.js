const Task = require('./models/Task');
const History = require('./models/History');

const startCronJobs = () => {
    // Run every minute
    setInterval(async () => {
        try {
            const now = new Date();
            const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

            // 1. Auto-Accept assigned tasks
            const tasksToAccept = await Task.find({
                taskStatus: 'distribuée',
                assignedAt: { $lt: twentyFourHoursAgo }
            });

            for (const task of tasksToAccept) {
                task.taskStatus = 'acceptée';
                await task.save();

                // History for each assignee
                if (Array.isArray(task.assignedTo)) {
                    for (const userId of task.assignedTo) {
                        await History.create({
                            task: task._id,
                            user: userId,
                            action: 'auto_accepted',
                            details: 'Auto-accepted after 24h'
                        });
                    }
                }
                console.log(`Task ${task.taskName} auto-accepted.`);
            }

            // 2. Auto-Refuse Delegations (Timeout)
            const delegationsToRefuse = await Task.find({
                taskStatus: 'en délégation',
                'delegation.delegatedAt': { $lt: twentyFourHoursAgo }
            });

            for (const task of delegationsToRefuse) {
                task.taskStatus = 'refusée';
                task.refusalReason = "Délai de délégation dépassé (24h).";
                const fromUser = task.delegation?.fromUser;

                if (task.delegation) {
                    task.delegation.status = 'refused';
                }

                await task.save();

                await History.create({
                    task: task._id,
                    user: fromUser || (Array.isArray(task.assignedTo) ? task.assignedTo[0] : task.assignedTo),
                    action: 'response_refused',
                    details: 'Delegation timed out (24h), responding as refused.'
                });
                console.log(`Task ${task.taskName} delegation timed out -> Refused.`);
            }

        } catch (err) {
            console.error('Cron Job Error:', err);
        }
    }, 60 * 1000); // Check every minute
};

module.exports = startCronJobs;
