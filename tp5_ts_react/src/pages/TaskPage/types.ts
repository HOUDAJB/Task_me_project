export type TaskType = "Formateur" | "Membre de jury" | "Bénéficiaire de formation" | "Observateur" | "Concepteur d’évaluation";
export type Specialite = "pedagogique" | "orientation" | "planification" | "financier";
export type Grade = "A" | "B" | "C";
export type Direction = "Rabat-Casa" | "Meknès-Errachidia" | "Marrakech-Agadir";

export interface Task {
  id?: string;
  _id?: string;
  taskName: string;
  description: string;
  type: TaskType;
  startDate: string;
  endDate: string;
  remuneration: boolean;
  specialites: Specialite[];
  commune: boolean;
  grades: Grade[];
  vehicle: boolean;
  direction: Direction;
  adminFile?: string; // URL ou nom du fichier PDF
  places: number;
  mode: string;
  taskStatus: "distribuée" | "acceptée" | "refusée" | "terminée" | "en délégation" | "en attente";
  proposals?: string[];
  systemJustification?: string;
  assignmentJustification?: string;
  assignedTo?: string[] | any[]; // Array for multi-place
  assignedVehicle?: string; // ID of the assigned vehicle
  delegation?: {
    targetUser: string;
    fromUser: string;
    status: string;
    delegatedAt?: Date;
  };
  refusalReason?: string;
}
