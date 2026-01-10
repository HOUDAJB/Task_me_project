
import React, { useState, useEffect } from "react";
import { Task, TaskType, Specialite, Grade, Direction } from "./types";

interface TaskFormProps {
  editingTask: Task | null;
  setEditingTask: (task: Task | null) => void;
  onSubmit: (task: Task) => void;
}

const TaskForm: React.FC<TaskFormProps> = ({ editingTask, setEditingTask, onSubmit }) => {
  const [taskName, setTaskName] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<TaskType>("Formateur");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [remuneration, setRemuneration] = useState(false);
  const [specialites, setSpecialites] = useState<Specialite[]>([]);
  const [commune, setCommune] = useState(false);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [vehicle, setVehicle] = useState(false);
  const [direction, setDirection] = useState<Direction>("Rabat-Casa");
  const [adminFile, setAdminFile] = useState<File | null>(null);
  const [places, setPlaces] = useState(1);
  const [mode, setMode] = useState("manuel");

  useEffect(() => {
    if (editingTask) {
      setTaskName(editingTask.taskName);
      setDescription(editingTask.description);
      setType(editingTask.type);
      setStartDate(editingTask.startDate ? new Date(editingTask.startDate).toISOString().split('T')[0] : "");
      setEndDate(editingTask.endDate ? new Date(editingTask.endDate).toISOString().split('T')[0] : "");
      setRemuneration(editingTask.remuneration);
      setSpecialites(editingTask.specialites);
      setCommune(editingTask.commune);
      setGrades(editingTask.grades);
      setVehicle(editingTask.vehicle);
      setDirection(editingTask.direction);
      setPlaces(editingTask.places);
      setMode(editingTask.mode);
      setAdminFile(null); // On ne recharge pas le fichier existant
    } else {
      setTaskName("");
      setDescription("");
      setType("Formateur");
      setStartDate("");
      setEndDate("");
      setRemuneration(false);
      setSpecialites([]);
      setCommune(false);
      setGrades([]);
      setVehicle(false);
      setDirection("Rabat-Casa");
      setPlaces(1);
      setMode("manuel");
      setAdminFile(null);
    }
  }, [editingTask]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const task: Task = {
      id: editingTask?.id,
      taskName,
      description,
      type,
      startDate,
      endDate,
      remuneration,
      specialites,
      commune,
      grades,
      vehicle,
      direction,
      adminFile: adminFile ? adminFile.name : undefined,
      places,
      mode,
      taskStatus: editingTask?.taskStatus || "distribuée",
    };
    // TODO: gérer l'upload du fichier adminFile côté backend
    onSubmit(task);
    setEditingTask(null);
  };

  return (
    <aside>
      <h2>{editingTask ? "Éditer une tâche" : "Créer une tâche"}</h2>
      <form onSubmit={handleSubmit}>
        <label>Nom de la tâche
          <input value={taskName} onChange={e => setTaskName(e.target.value)} required />
        </label>
        <label>Description
          <textarea value={description} onChange={e => setDescription(e.target.value)} required />
        </label>
        <label>Type
          <select value={type} onChange={e => setType(e.target.value as TaskType)} required>
            <option value="Formateur">Formateur</option>
            <option value="Membre de jury">Membre de jury</option>
            <option value="Bénéficiaire de formation">Bénéficiaire de formation</option>
            <option value="Observateur">Observateur</option>
            <option value="Concepteur d’évaluation">Concepteur d’évaluation</option>
          </select>
        </label>
        <label>Période d'exécution
          <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} required />
          <span>au</span>
          <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} required />
        </label>
        <label>Rémunérée ?
          <input type="checkbox" checked={remuneration} onChange={e => setRemuneration(e.target.checked)} />
        </label>
        <label>Spécialités concernées
          <select multiple value={specialites} onChange={e => setSpecialites(Array.from(e.target.selectedOptions, o => o.value as Specialite))} required>
            <option value="pedagogique">Auditeur pédagogique</option>
            <option value="orientation">Auditeur d’orientation</option>
            <option value="planification">Auditeur de planification</option>
            <option value="financier">Auditeur des services financiers</option>
          </select>
        </label>
        <label>
          <input type="checkbox" checked={commune} onChange={e => setCommune(e.target.checked)} />
          Commune (entre plusieurs spécialités)
        </label>
        <label>Grades concernés
          <select multiple value={grades} onChange={e => setGrades(Array.from(e.target.selectedOptions, o => o.value as Grade))} required>
            <option value="A">A</option>
            <option value="B">B</option>
            <option value="C">C</option>
          </select>
        </label>
        <label>Véhicule nécessaire
          <input type="checkbox" checked={vehicle} onChange={e => setVehicle(e.target.checked)} />
        </label>
        <label>Direction
          <select value={direction} onChange={e => setDirection(e.target.value as Direction)} required>
            <option value="Rabat-Casa">Ligne Rabat - Casa</option>
            <option value="Meknès-Errachidia">Ligne Meknès-Errachidia</option>
            <option value="Marrakech-Agadir">Ligne Marrakech-Agadir</option>
          </select>
        </label>
        <label>Fichier administratif (PDF)
          <input type="file" accept="application/pdf" onChange={e => setAdminFile(e.target.files?.[0] || null)} />
        </label>
        <label>Nombre de places
          <input type="number" min={1} value={places} onChange={e => setPlaces(Number(e.target.value))} required />
        </label>
        <label>Mode d'affectation
          <select value={mode} onChange={e => setMode(e.target.value)}>
            <option value="manuel">Manuel</option>
            <option value="semi-auto">Semi-automatisé</option>
          </select>
        </label>
        <button type="submit">{editingTask ? "Éditer la tâche" : "Ajouter la tâche"}</button>
      </form>
    </aside>
  );
};

export default TaskForm;
