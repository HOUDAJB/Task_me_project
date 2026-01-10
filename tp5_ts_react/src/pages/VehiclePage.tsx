import React, { useEffect, useState } from "react";
import { useAuth } from "../services/AuthContext";

interface Vehicle {
    _id?: string;
    brand: string;
    model: string;
    licensePlate: string;
    capacity: number;
    status: string; // 'disponible' | 'maintenance'
    direction: string;
}

const VehiclePage: React.FC = () => {
    const [vehicles, setVehicles] = useState<Vehicle[]>([]);
    const { user } = useAuth();
    const [newVehicle, setNewVehicle] = useState<Partial<Vehicle>>({
        brand: "",
        model: "",
        licensePlate: "",
        capacity: 4,
        status: "disponible",
        direction: "Rabat-Casa"
    });
    const [editingId, setEditingId] = useState<string | null>(null);

    const fetchVehicles = async () => {
        try {
            const token = localStorage.getItem("token");
            const res = await fetch("http://localhost:5000/api/vehicles", {
                headers: token ? { Authorization: `Bearer ${token}` } : {}
            });
            const data = await res.json();
            if (data.success) {
                setVehicles(data.data);
            }
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        fetchVehicles();
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setNewVehicle(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem("token");
            if (editingId) {
                // Update
                const res = await fetch(`http://localhost:5000/api/vehicles/${editingId}`, {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        ...(token ? { Authorization: `Bearer ${token}` } : {})
                    },
                    body: JSON.stringify(newVehicle)
                });
                const data = await res.json();
                if (res.ok) {
                    setVehicles(vehicles.map(v => (v._id === editingId ? data.data : v)));
                    alert("Véhicule mis à jour !");
                    setEditingId(null);
                    setNewVehicle({ brand: "", model: "", licensePlate: "", capacity: 4, status: "disponible", direction: "Rabat-Casa" });
                } else {
                    alert(data.message || "Erreur lors de la mise à jour");
                }
            } else {
                // Create
                const res = await fetch("http://localhost:5000/api/vehicles", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        ...(token ? { Authorization: `Bearer ${token}` } : {})
                    },
                    body: JSON.stringify(newVehicle)
                });
                const data = await res.json();
                if (res.ok) {
                    setVehicles([...vehicles, data.data]);
                    setNewVehicle({
                        brand: "",
                        model: "",
                        licensePlate: "",
                        capacity: 4,
                        status: "disponible",
                        direction: "Rabat-Casa"
                    });
                    alert("Véhicule ajouté !");
                } else {
                    alert(data.message || "Erreur lors de l'ajout");
                }
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm("Supprimer ce véhicule ?")) return;
        try {
            const token = localStorage.getItem("token");
            const res = await fetch(`http://localhost:5000/api/vehicles/${id}`, {
                method: "DELETE",
                headers: token ? { Authorization: `Bearer ${token}` } : {}
            });
            if (res.ok) {
                setVehicles(vehicles.filter(v => v._id !== id));
            } else {
                alert("Erreur lors de la suppression");
            }
        } catch (err) {
            console.error(err);
        }
    };

    const isAdmin = user?.role === 'coordinateur' || user?.role === 'superAdmin';

    return (
        <div style={{ padding: "20px" }}>
            <h1>Gestion du Parc Automobile</h1>

            {isAdmin && (
                <div style={{ marginBottom: "20px", border: "1px solid #ccc", padding: "15px" }}>
                    <h3>{editingId ? "Modifier le Véhicule" : "Ajouter un Véhicule"}</h3>
                    <form onSubmit={handleSubmit} style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                        <input name="brand" placeholder="Marque" value={newVehicle.brand} onChange={handleChange} required />
                        <input name="model" placeholder="Modèle" value={newVehicle.model} onChange={handleChange} required />
                        <input name="licensePlate" placeholder="Matricule" value={newVehicle.licensePlate} onChange={handleChange} required />
                        <input type="number" name="capacity" placeholder="Places" value={newVehicle.capacity} onChange={handleChange} required />
                        <select name="direction" value={newVehicle.direction} onChange={handleChange}>
                            <option value="Rabat-Casa">Rabat-Casa</option>
                            <option value="Meknès-Errachidia">Meknès-Errachidia</option>
                            <option value="Marrakech-Agadir">Marrakech-Agadir</option>
                        </select>
                        <select name="status" value={newVehicle.status} onChange={handleChange}>
                            <option value="disponible">Disponible</option>
                            <option value="maintenance">Maintenance</option>
                        </select>
                        <button type="submit" style={{ backgroundColor: editingId ? '#FF9800' : '#4CAF50', color: 'white', border: 'none', padding: '5px 15px' }}>
                            {editingId ? "Mettre à jour" : "Ajouter"}
                        </button>
                        {editingId && (
                            <button type="button" onClick={() => {
                                setEditingId(null);
                                setNewVehicle({ brand: "", model: "", licensePlate: "", capacity: 4, status: "disponible", direction: "Rabat-Casa" });
                            }}>Annuler</button>
                        )}
                    </form>
                </div>
            )}

            <table border={1} cellPadding={10} style={{ width: "100%", borderCollapse: 'collapse' }}>
                <thead>
                    <tr>
                        <th>Marque</th>
                        <th>Modèle</th>
                        <th>Matricule</th>
                        <th>Capacité</th>
                        <th>Direction</th>
                        <th>Statut</th>
                        {isAdmin && <th>Actions</th>}
                    </tr>
                </thead>
                <tbody>
                    {vehicles.map(v => (
                        <tr key={v._id}>
                            <td>{v.brand}</td>
                            <td>{v.model}</td>
                            <td>{v.licensePlate}</td>
                            <td>{v.capacity}</td>
                            <td>{v.direction}</td>
                            <td>{v.status}</td>
                            {isAdmin && (
                                <td>
                                    <button onClick={() => {
                                        setEditingId(v._id!);
                                        setNewVehicle({ ...v });
                                        window.scrollTo(0, 0); // Scroll to form
                                    }} style={{ marginRight: '5px' }}>Éditer</button>
                                    <button onClick={() => handleDelete(v._id!)} style={{ color: 'red' }}>Supprimer</button>
                                </td>
                            )}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default VehiclePage;
