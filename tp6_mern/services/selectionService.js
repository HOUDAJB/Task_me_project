const Task = require('../models/Task');
const User = require('../models/User');

/**
 * Service pour l'aide à la sélection des auditeurs.
 * Utilise un algorithme basé sur les compétences, l'équité et l'historique.
 */
const selectionService = {
    async findBestAuditors(taskId) {
        const task = await Task.findById(taskId);
        if (!task) throw new Error('Task not found');

        const requiredSpecialties = task.specialites || [];
        const allowedGrades = task.grades || [];
        const requiredPlaces = task.places || 1;

        // Récupérer les candidats potentiels (auditeurs uniquement)
        const candidates = await User.find({ role: 'user', active: true });

        const scoredCandidates = [];

        for (const user of candidates) {
            // 1. Spécialités
            if (requiredSpecialties.length > 0) {
                const hasSpecialty = requiredSpecialties.some(s => user.specialites.includes(s));
                if (!hasSpecialty) continue;
            }

            // 2. Grade
            if (allowedGrades.length > 0) {
                if (!allowedGrades.includes(user.grade)) continue;
            }

            // 3. Disponibilité
            const isOverlap = await this.checkOverlap(user._id, task.startDate, task.endDate);
            if (isOverlap) continue;

            // 4. Historique (Critère de pertinence)
            const historyConflict = await Task.findOne({
                assignedTo: user._id,
                taskStatus: 'terminée',
                $or: [
                    { type: task.type, taskName: task.taskName },
                    { direction: task.direction }
                ]
            });
            let historyPenalty = historyConflict ? -20 : 0;

            // 5. Profil (Diplômes / Formations)
            let profileBonus = 0;
            const profileKeywords = [...(user.diplomes || []), ...(user.formations || [])];
            profileKeywords.forEach(kw => {
                if (task.description.toLowerCase().includes(kw.toLowerCase())) {
                    profileBonus += 5;
                }
            });

            // 6. Équité
            const remuneratedCount = await Task.countDocuments({
                assignedTo: user._id,
                remuneration: true,
                taskStatus: { $ne: 'refusée' }
            });

            // 7. Ancienneté
            const seniorityDays = user.anciennete ?
                Math.floor((new Date() - new Date(user.anciennete)) / (1000 * 60 * 60 * 24)) : 0;

            // Scoring
            const score = (100 - (remuneratedCount * 10)) + (seniorityDays / 365) + profileBonus + historyPenalty;

            scoredCandidates.push({
                user,
                score,
                justification: `Score: ${score.toFixed(2)}. ` +
                    `${remuneratedCount} tâches rémunérées. ` +
                    `${(seniorityDays / 365).toFixed(1)} ans d'ancienneté. ` +
                    (profileBonus > 0 ? `Bonus profil (+${profileBonus}). ` : '') +
                    (historyPenalty < 0 ? `Pénalité historique (${historyPenalty}).` : '')
            });
        }

        if (scoredCandidates.length === 0) return null;

        scoredCandidates.sort((a, b) => b.score - a.score);

        const bestChoices = scoredCandidates.slice(0, requiredPlaces);

        const globalJustification = bestChoices.length > 1
            ? `Sélection de ${bestChoices.length} auditeurs. Rapports individuels: ` + bestChoices.map(c => `[${c.user.username}: ${c.justification}]`).join(' ; ')
            : bestChoices[0].justification;

        return {
            users: bestChoices.map(c => c.user),
            justification: globalJustification
        };
    },

    async checkOverlap(userId, startDate, endDate) {
        const conflictingTask = await Task.findOne({
            assignedTo: userId,
            taskStatus: { $in: ['distribuée', 'acceptée', 'en délégation'] },
            $or: [
                { startDate: { $lt: endDate }, endDate: { $gt: startDate } }
            ]
        });
        return !!conflictingTask;
    }
};

module.exports = selectionService;
