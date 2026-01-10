import React, { useState, useEffect } from 'react';
import { Task } from '../pages/TaskPage/types';

interface Vehicle {
    _id: string;
    brand: string;
    licensePlate: string;
    direction: string;
    capacity: number;
}

interface Props {
    task: Task;
    onClose: () => void;
    onAssign: () => void;
}

const VehicleAssignmentModal: React.FC<Props> = ({ task, onClose, onAssign }) => {
    const [vehicles, setVehicles] = useState<Vehicle[]>([]);
    const [selectedVehicle, setSelectedVehicle] = useState<string>('');
    const [error, setError] = useState<string>('');

    useEffect(() => {
        const fetchVehicles = async () => {
            try {
                const token = localStorage.getItem('token');
                const res = await fetch('http://localhost:5000/api/vehicles', {
                    headers: token ? { Authorization: `Bearer ${token}` } : {}
                });
                const data = await res.json();
                if (data.success) {
                    // Optional: Filter vehicles by direction to help user
                    setVehicles(data.data.filter((v: Vehicle) => v.direction === task.direction));
                }
            } catch (err) {
                console.error(err);
            }
        };
        fetchVehicles();
    }, [task.direction]);

    const handleSubmit = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch('http://localhost:5000/api/vehicles/assign', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...(token ? { Authorization: `Bearer ${token}` } : {})
                },
                body: JSON.stringify({
                    taskId: task.id,
                    vehicleId: selectedVehicle
                })
            });

            const data = await res.json();
            if (res.ok) {
                alert('Véhicule assigné avec succès !');
                onAssign();
                onClose();
            } else {
                setError(data.message || 'Erreur lors de l\'assignation');
            }
        } catch (err) {
            setError('Erreur serveur');
        }
    };

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center'
        }}>
            <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '5px', minWidth: '300px' }}>
                <h3>Assigner un véhicule pour {task.taskName}</h3>
                <p>Direction: {task.direction}</p>

                {error && <p style={{ color: 'red' }}>{error}</p>}

                <select value={selectedVehicle} onChange={e => setSelectedVehicle(e.target.value)} style={{ width: '100%', marginBottom: '10px', padding: '5px' }}>
                    <option value="">-- Choisir un véhicule --</option>
                    {vehicles.map(v => (
                        <option key={v._id} value={v._id}>
                            {v.brand} - {v.licensePlate} ({v.capacity} pl.)
                        </option>
                    ))}
                </select>

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                    <button onClick={onClose}>Annuler</button>
                    <button onClick={handleSubmit} disabled={!selectedVehicle}>Assigner</button>
                </div>
            </div>
        </div>
    );
};

export default VehicleAssignmentModal;
