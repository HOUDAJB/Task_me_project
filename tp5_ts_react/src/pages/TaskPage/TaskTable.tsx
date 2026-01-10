import React from "react";
import { Task } from "./types"; // ./types.ts dans le même dossier

interface TaskTableProps {
  tasks: Task[];
  onDelete: (task: Task) => void;
  onEdit: (task: Task) => void;
  userRole: string;
  currentUserId?: string;
  onRespond?: (task: Task, status: string) => void;
  onAssignVehicle?: (task: Task) => void;
  onDelegate?: (task: Task) => void;
  onAssign?: (task: Task) => void;
  onComment?: (task: Task) => void;
  onDelegateResponse?: (task: Task, status: string) => void;
  onDownloadPDF?: (taskId: string, taskName: string) => void;
}

const TaskTable: React.FC<TaskTableProps> = ({ tasks, onDelete, onEdit, userRole, currentUserId, onRespond, onAssignVehicle, onDelegate, onDelegateResponse, onAssign, onComment, onDownloadPDF }) => {
  // Suppression déléguée au parent (TaskPage) qui gère déjà la confirmation et l'API


  return (
    <section aria-labelledby="tasks-list">
      <h2 id="tasks-list">Liste des tâches</h2>
      <table>
        <thead>
          <tr>
            <th>Nom</th>
            <th>Description</th>
            <th>Type</th>
            <th>Période</th>
            <th>Spécialités</th>
            <th>Grades</th>
            <th>Direction</th>
            <th>Statut</th>
            {userRole !== 'user' && <th>Actions</th>}
          </tr>
        </thead>
        <tbody id="taskTableBody">
          {tasks.map((task, index) => (
            <tr key={task.id || index}>
              <td>{task.taskName}</td>
              <td>{task.description}</td>
              <td>{task.type}</td>
              <td>{new Date(task.startDate).toLocaleDateString()} - {new Date(task.endDate).toLocaleDateString()}</td>
              <td>{task.specialites?.join(", ")}</td>
              <td>{task.grades?.join(", ")}</td>
              <td>{task.direction}</td>
              <td>
                <span style={{
                  color: task.taskStatus === 'refusée' ? 'var(--danger-color)' :
                    task.taskStatus === 'acceptée' ? 'var(--success-color)' : 'inherit',
                  fontWeight: 'bold'
                }}>
                  {task.taskStatus}
                </span>
                {task.refusalReason && (
                  <div style={{ fontSize: '0.8em', color: 'var(--danger-color)', fontStyle: 'italic' }}>
                    Motif: {task.refusalReason}
                  </div>
                )}
                {task.assignedTo && Array.isArray(task.assignedTo) && task.assignedTo.length > 0 && (
                  <div style={{ fontSize: '0.85em', color: '#666' }}>
                    (Auditeurs: {task.assignedTo.map((a: any) => typeof a === 'object' ? a.username : '...').join(', ')})
                  </div>
                )}
                {task.assignmentJustification && (
                  <div style={{ fontSize: '0.75em', color: '#888', fontStyle: 'italic' }} title={task.assignmentJustification}>
                    Justif: {task.assignmentJustification.substring(0, 20)}...
                  </div>
                )}
                {task.taskStatus === 'en délégation' && task.delegation && (
                  <div style={{ fontSize: '0.8em', color: 'var(--accent-color)' }}>
                    Délégué vers: {task.delegation.targetUser}
                  </div>
                )}
              </td>
              {userRole !== 'user' && (
                <td>
                  <button onClick={() => onEdit(task)} className="edit">Éditer</button>
                  <button onClick={() => onDelete(task)} className="delete">Supprimer</button>
                  {(!task.assignedTo || (Array.isArray(task.assignedTo) && task.assignedTo.length < task.places)) && (
                    <button onClick={() => onAssign && onAssign(task)} style={{ backgroundColor: '#FF9800', marginLeft: '5px' }}>Affecter</button>
                  )}
                  {task.vehicle && (
                    <button
                      onClick={() => onAssignVehicle && onAssignVehicle(task)}
                      style={{ backgroundColor: '#2196F3', marginLeft: '5px' }}
                    >
                      {task.assignedVehicle ? 'Modifier Véhicule' : 'Assigner Véhicule'}
                    </button>
                  )}
                  <button onClick={() => onComment && onComment(task)} style={{ backgroundColor: '#607D8B', marginLeft: '5px' }}>💬</button>
                  {task.assignedTo && Array.isArray(task.assignedTo) && task.assignedTo.length > 0 && onDownloadPDF && (
                    <button onClick={() => onDownloadPDF(task.id!, task.taskName)} title="Dossier PDF" style={{ backgroundColor: '#4CAF50', marginLeft: '5px' }}>📄</button>
                  )}
                </td>
              )}
              {userRole === 'user' && (
                <td>
                  {currentUserId && Array.isArray(task.assignedTo) && task.assignedTo.includes(currentUserId) && (
                    <>
                      {/* Display buttons only if task is not already done/refused? For now allow changing status. */}
                      <button onClick={() => onRespond && onRespond(task, 'acceptée')} style={{ marginRight: '5px', backgroundColor: '#4CAF50', color: 'white', border: 'none', padding: '5px 10px', cursor: 'pointer' }}>✓ Accepter</button>
                      <button onClick={() => onRespond && onRespond(task, 'refusée')} style={{ backgroundColor: '#f44336', marginLeft: '5px' }}>Refuser</button>
                      {onDelegate && (
                        <button onClick={() => onDelegate(task)} style={{ backgroundColor: '#9C27B0', marginLeft: '5px' }}>Déléguer</button>
                      )}
                    </>
                  )}
                  <button onClick={() => onComment && onComment(task)} style={{ backgroundColor: '#607D8B', marginLeft: '5px' }}>💬</button>
                  {currentUserId && task.delegation?.targetUser === currentUserId && task.delegation?.status === 'pending' && (
                    <>
                      <span>Proposition de délégation : </span>
                      <button onClick={() => onDelegateResponse && onDelegateResponse(task, 'accepted')} style={{ backgroundColor: '#4CAF50' }}>Accepter Délégation</button>
                      <button onClick={() => onDelegateResponse && onDelegateResponse(task, 'refused')} style={{ backgroundColor: '#f44336', marginLeft: '5px' }}>Refuser</button>
                    </>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
};

export default TaskTable;
