const PDFDocument = require('pdfkit');

const pdfService = {
    generateAdministrativeFile(task, res) {
        const doc = new PDFDocument({ margin: 50 });

        // Pipe to response
        doc.pipe(res);

        // Header
        doc.fontSize(20).text('DOSSIER ADMINISTRATIF DE MISSION', { align: 'center', underline: true });
        doc.moveDown();

        // Task Info
        doc.fontSize(14).fillColor('blue').text('Détails de la Tâche', { underline: true });
        doc.fillColor('black').moveDown(0.5);

        doc.fontSize(12)
            .text(`Nom de la tâche: ${task.taskName}`)
            .text(`Type: ${task.type}`)
            .text(`Description: ${task.description || 'N/A'}`)
            .moveDown();

        // Schedule
        doc.fontSize(14).fillColor('blue').text('Calendrier et Lieu', { underline: true });
        doc.fillColor('black').moveDown(0.5);

        doc.fontSize(12)
            .text(`Date de début: ${new Date(task.startDate).toLocaleDateString('fr-FR')}`)
            .text(`Date de fin: ${new Date(task.endDate).toLocaleDateString('fr-FR')}`)
            .text(`Direction: ${task.direction}`)
            .moveDown();

        // Assignment Info
        doc.fontSize(14).fillColor('blue').text('Affectation', { underline: true });
        doc.fillColor('black').moveDown(0.5);

        const auditors = Array.isArray(task.assignedTo) ? task.assignedTo : (task.assignedTo ? [task.assignedTo] : []);
        const auditorNames = auditors.length > 0
            ? auditors.map(a => typeof a === 'object' ? a.username : 'Assigné').join(', ')
            : 'Non assigné';

        doc.fontSize(12)
            .text(`Auditeurs affectés: ${auditorNames}`)
            .text(`Rémunération: ${task.remuneration ? 'Oui' : 'Non'}`)
            .text(`Véhicule assigné: ${task.assignedVehicle ? 'Oui' : 'Non'}`)
            .moveDown();

        // Footer
        doc.fontSize(10).text(`Généré le ${new Date().toLocaleString('fr-FR')} par Taskme System`, {
            align: 'right',
            italic: true
        });

        doc.end();
    }
};

module.exports = pdfService;
