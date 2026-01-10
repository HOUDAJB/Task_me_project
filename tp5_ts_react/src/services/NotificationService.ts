import { io, Socket } from "socket.io-client";

export interface Notification {
    _id: string;
    message: string;
    type: string;
    link?: string;
    read: boolean;
    createdAt: string;
}

class NotificationService {
    socket: Socket | null = null;
    listeners: ((notification: Notification) => void)[] = [];

    connect(userId: string) {
        if (this.socket) {
            console.log("NotificationService: Socket already connected");
            return;
        }
        console.log("NotificationService: Connecting to socket...");
        this.socket = io("http://localhost:5000"); // Match backend port

        this.socket.on("connect", () => {
            console.log("NotificationService: Connected!", this.socket?.id);
            this.socket?.emit("join", userId);
            console.log("NotificationService: Joined room", userId);
        });

        this.socket.on("connect_error", (err) => {
            console.error("NotificationService: Connection Error", err);
        });

        this.socket.on("notification", (notification: Notification) => {
            console.log("NotificationService: Received notification", notification);
            this.listeners.forEach(l => l(notification));
        });
    }

    disconnect() {
        if (this.socket) {
            this.socket.disconnect();
            this.socket = null;
        }
    }

    onNotification(callback: (notification: Notification) => void) {
        this.listeners.push(callback);
        return () => {
            this.listeners = this.listeners.filter(l => l !== callback);
        };
    }

    async getNotifications(token: string) {
        const res = await fetch("http://localhost:5000/api/notifications", {
            headers: { Authorization: `Bearer ${token}` }
        });
        return res.json();
    }

    async markRead(id: string, token: string) {
        await fetch(`http://localhost:5000/api/notifications/${id}/read`, {
            method: "PUT",
            headers: { Authorization: `Bearer ${token}` }
        });
    }

    async markAllRead(token: string) {
        await fetch(`http://localhost:5000/api/notifications/read-all`, {
            method: "PUT",
            headers: { Authorization: `Bearer ${token}` }
        });
    }
}

export const notificationService = new NotificationService();
