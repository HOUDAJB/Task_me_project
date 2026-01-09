const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema({
    brand: { type: String, required: true },
    model: { type: String, required: true },
    licensePlate: { type: String, required: true, unique: true },
    capacity: { type: Number, default: 4 },
    status: {
        type: String,
        enum: ['disponible', 'maintenance'],
        default: 'disponible'
    },
    direction: {
        type: String,
        enum: ["Rabat-Casa", "Meknès-Errachidia", "Marrakech-Agadir"],
        required: true
    }
});

module.exports = mongoose.model('Vehicle', vehicleSchema);
