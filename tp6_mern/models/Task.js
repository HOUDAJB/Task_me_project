const mongoose = require('mongoose');
const { Schema } = mongoose;

const taskSchema = new Schema({
  taskName: { type: String, required: true },
  description: { type: String },
  type: {
    type: String,
    enum: ["Formateur", "Membre de jury", "Bénéficiaire de formation", "Observateur", "Concepteur d’évaluation"],
    required: true
  },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  remuneration: { type: Boolean, default: false },
  specialites: { type: [String], default: [] }, // "pedagogique", "orientation", ...
  commune: { type: Boolean, default: false },
  grades: { type: [String], default: [] }, // "A", "B", "C"
  vehicle: { type: Boolean, default: false },
  direction: {
    type: String,
    enum: ["Rabat-Casa", "Meknès-Errachidia", "Marrakech-Agadir"],
    required: true
  },
  adminFile: { type: String },
  places: { type: Number, default: 1 },
  mode: { type: String, default: "manuel" },
  assignedTo: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  assignedVehicle: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Vehicle'
  },
  assignedAt: {
    type: Date
  },
  proposals: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  systemJustification: { type: String },
  assignmentJustification: { type: String }, // Coordinator's justification for manual/semi-auto
  taskStatus: {
    type: String,
    enum: ['distribuée', 'acceptée', 'refusée', 'terminée', 'en délégation', 'en attente'],
    default: 'distribuée'
  },
  refusalReason: { type: String }, // Motif de refus obligatoire
});

const Task = mongoose.model('Task', taskSchema);
module.exports = Task;
