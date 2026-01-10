import React, { useEffect, useState } from "react";
import TaskTable from "./TaskPage/TaskTable";
import TaskForm from "./TaskPage/TaskForm";
import { Task } from "./TaskPage/types";
import { useAuth } from "../services/AuthContext";
import VehicleAssignmentModal from "../components/VehicleAssignmentModal";
import DelegateModal from "../components/DelegateModal";
import RefusalModal from "../components/RefusalModal";
import AssignmentModal from "../components/AssignmentModal";
import TaskComments from "../components/TaskComments";
const TaskPage: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [assigningVehicleTask, setAssigningVehicleTask] = useState<Task | null>(null);
  const [delegatingTask, setDelegatingTask] = useState<Task | null>(null);
  const [refusingTask, setRefusingTask] = useState<Task | null>(null);
  const [assigningTask, setAssigningTask] = useState<Task | null>(null);
  const [commentingTask, setCommentingTask] = useState<Task | null>(null);
  const { user } = useAuth(); // Récupérer le user du context
  const token = localStorage.getItem("token");

  const fetchTasks = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/tasks", {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      const responseData = await res.json();
      const taskList = responseData.data || responseData || [];
      const mappedTasks: Task[] = Array.isArray(taskList) ? taskList.map((t: any) => ({
        ...t,
        id: t._id || t.id,
        proposals: t.proposals || [],
        assignedTo: t.assignedTo || [],
        taskStatus: t.taskStatus as any,
        systemJustification: t.systemJustification
      })) : [];
      setTasks(mappedTasks);
    } catch (err) {
      console.error(err);
      setTasks([]);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [token]);

  // Soumission formulaire (ajout ou édition)
  const handleSubmit = async (task: Task) => {
    try {
      let res;
      const token = localStorage.getItem("token");
      if (editingTask) {
        // Édition → PUT
        res = await fetch(`http://localhost:5000/api/tasks/${task.id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {})
          },
          body: JSON.stringify(task),
        });
        if (res.ok) {
          const updatedTask = await res.json();
          setTasks(tasks.map(t => (t.id === updatedTask.id ? updatedTask : t)));
          setEditingTask(null);
          alert("Tâche mise à jour avec succès !");
        } else {
          const data = await res.json();
          alert(data.message || "Erreur lors de la mise à jour");
        }
      } else {
        // Ajout → POST
        res = await fetch("http://localhost:5000/api/tasks", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {})
          },
          body: JSON.stringify(task),
        });
        if (res.ok) {
          const responseData = await res.json();
          // Le backend renvoie { success: true, data: newTask }
          const newTask = responseData.data || responseData;
          // S'assurer que l'id est bien défini
          const formattedTask = { ...newTask, id: newTask._id || newTask.id };
          setTasks([...tasks, formattedTask]);
          alert("Tâche ajoutée avec succès !");
        } else {
          const data = await res.json();
          alert(data.message || "Erreur lors de l'ajout");
        }
      }
    } catch (err) {
      console.error(err);
      alert("Erreur serveur");
    }
  };

  // Édition d'une tâche
  const handleEditClick = (task: Task) => {
    setEditingTask(task);
  };

  // Suppression d'une tâche
  const deleteTask = async (task: Task) => {
    if (!task.id) return;
    if (!window.confirm(`Supprimer la tâche "${task.taskName}" ?`)) return;
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:5000/api/tasks/${task.id}`, {
        method: "DELETE",
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      if (res.ok) {
        setTasks(tasks.filter(t => t.id !== task.id));
        alert("Tâche supprimée avec succès !");
      } else {
        const data = await res.json();
        alert(data.message || "Erreur lors de la suppression");
      }
    } catch (err) {
      console.error(err);
      alert("Erreur serveur");
    }
  };

  // Répondre à une tâche (Accepter/Refuser)
  const handleResponse = async (task: Task, status: string, justification?: string) => {
    // If refusal and no justification (and not already in modal flow), trigger modal
    if (status === 'refusée' && !justification) {
      setRefusingTask(task);
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:5000/api/assignments/${task.id}/response`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ status, justification })
      });
      if (res.ok) {
        // Update local state
        setTasks(tasks.map(t => (t.id === task.id ? { ...t, taskStatus: status as any } : t)));
        alert(`Tâche ${status} !`);
        if (status === 'refusée') setRefusingTask(null);
      } else {
        const data = await res.json();
        alert(data.message || "Erreur lors de la mise à jour");
      }
    } catch (err) {
      console.error(err);
      alert("Erreur serveur");
    }
  };

  return (
    <div>
      <h1>Gestion des tâches</h1>
      <div style={{ display: "flex", gap: "1rem", marginTop: "1rem" }}>
        {user?.role !== 'user' && (
          <TaskForm
            editingTask={editingTask}
            setEditingTask={setEditingTask as (task: Task | null) => void}
            onSubmit={handleSubmit as (task: Task) => void}
          />
        )}
        <TaskTable
          tasks={tasks}
          onEdit={handleEditClick as (task: Task) => void}
          onDelete={deleteTask as (task: Task) => void}
          userRole={user?.role || 'user'}
          currentUserId={user?.userId}
          onRespond={(task, status) => handleResponse(task, status)}
          onAssignVehicle={(task: Task) => setAssigningVehicleTask(task)}
          onAssign={(task: Task) => setAssigningTask(task)}
          onDelegate={(task: Task) => setDelegatingTask(task)}
          onComment={(task: Task) => setCommentingTask(task)}
          onDelegateResponse={async (task: Task, status: string) => {
            // Handle delegate response
            try {
              const token = localStorage.getItem("token");
              const res = await fetch(`http://localhost:5000/api/assignments/${task.id}/delegate-response`, {
                method: "PUT",
                headers: {
                  "Content-Type": "application/json",
                  ...(token ? { Authorization: `Bearer ${token}` } : {})
                },
                body: JSON.stringify({ status })
              });
              if (res.ok) {
                alert("Réponse envoyée");
                fetchTasks();
              }
              else alert("Erreur");
            } catch (e) { console.error(e); }
          }}
          onDownloadPDF={async (taskId: string, taskName: string) => {
            try {
              const token = localStorage.getItem("token");
              const res = await fetch(`http://localhost:5000/api/tasks/${taskId}/pdf`, {
                headers: { Authorization: `Bearer ${token}` }
              });
              if (res.ok) {
                const blob = await res.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `dossier_${taskName}.pdf`;
                document.body.appendChild(a);
                a.click();
                a.remove();
              } else {
                alert("Erreur lors de la génération du PDF");
              }
            } catch (err) {
              console.error(err);
            }
          }}
        />
      </div>
      {assigningVehicleTask && (
        <VehicleAssignmentModal
          task={assigningVehicleTask}
          onClose={() => setAssigningVehicleTask(null)}
          onAssign={() => {
            setAssigningVehicleTask(null);
            // fetchTasks(); // Ideally refresh
          }}
        />
      )}
      {delegatingTask && (
        <DelegateModal
          task={delegatingTask}
          onClose={() => setDelegatingTask(null)}
          onDelegate={() => {
            setDelegatingTask(null);
            // fetchTasks();
          }}
        />
      )}
      {assigningTask && (
        <AssignmentModal
          task={assigningTask}
          onClose={() => setAssigningTask(null)}
          onAssign={() => {
            setAssigningTask(null);
            // Trigger refresh? Ideally yes.
            // We can hack a refresh by re-fetching or just assume user will refresh.
            // Let's rely on standard reload or state update if complex.
            // For now just close.
            window.location.reload(); // Simple refresh to see changes
          }}
        />
      )}
      <RefusalModal
        isOpen={!!refusingTask}
        onClose={() => setRefusingTask(null)}
        onSubmit={(reason) => refusingTask && handleResponse(refusingTask, 'refusée', reason)}
      />

      {commentingTask && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
          backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
        }}>
          <div style={{ background: 'var(--bg-color)', padding: '2rem', borderRadius: '8px', width: '500px', maxWidth: '90%', border: '1px solid var(--border-color)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ margin: 0, color: 'var(--text-color)', fontWeight: 'bold' }}>Discussion : {commentingTask.taskName}</h3>
              <button onClick={() => setCommentingTask(null)} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#666' }}>&times;</button>
            </div>
            <TaskComments taskId={commentingTask.id!} />
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskPage;
