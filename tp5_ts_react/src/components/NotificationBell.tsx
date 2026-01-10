import React, { useEffect, useState } from 'react';
import { useAuth } from '../services/AuthContext';
import { notificationService, Notification } from '../services/NotificationService';

const NotificationBell: React.FC = () => {
    const { user, token } = useAuth();
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        if (!user || !token) return;

        // Connect Socket
        notificationService.connect(user.userId);

        // Load initial
        notificationService.getNotifications(token).then((data: any) => {
            if (data.success) {
                setNotifications(data.data);
                setUnreadCount(data.data.filter((n: Notification) => !n.read).length);
            }
        });

        // Listen for new
        const removeListener = notificationService.onNotification((notif: Notification) => {
            setNotifications(prev => [notif, ...prev]);
            setUnreadCount(prev => prev + 1);
            // Optional: Play sound or show toast
        });

        return () => {
            notificationService.disconnect();
            removeListener();
        };
    }, [user, token]);

    const handleToggle = () => {
        setIsOpen(!isOpen);
    };

    const handleMarkRead = async (id: string) => {
        if (!token) return;
        await notificationService.markRead(id, token);
        setNotifications(prev => prev.map(n => n._id === id ? { ...n, read: true } : n));
        setUnreadCount(prev => Math.max(0, prev - 1));
    };

    return (
        <div style={{ position: 'relative', display: 'inline-block', marginLeft: '20px' }}>
            <button onClick={handleToggle} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '20px' }}>
                🔔
                {unreadCount > 0 && (
                    <span style={{
                        position: 'absolute',
                        top: '-5px',
                        right: '-5px',
                        backgroundColor: 'red',
                        color: 'white',
                        borderRadius: '50%',
                        padding: '2px 6px',
                        fontSize: '12px'
                    }}>
                        {unreadCount}
                    </span>
                )}
            </button>

            {isOpen && (
                <div style={{
                    position: 'absolute',
                    right: 0,
                    top: '30px',
                    width: '300px',
                    backgroundColor: 'var(--bg-color)',
                    border: '1px solid var(--border-color)',
                    boxShadow: 'var(--shadow)',
                    zIndex: 1000,
                    maxHeight: '400px',
                    overflowY: 'auto'
                }}>
                    <div style={{
                        padding: '10px',
                        borderBottom: '1px solid var(--border-color)',
                        fontWeight: 'bold',
                        color: 'var(--text-color)',
                        fontSize: '1.2rem',
                        backgroundColor: 'var(--bg-color)'
                    }}>Notifications</div>
                    {notifications.length === 0 ? (
                        <div style={{ padding: '10px', color: 'var(--text-muted)' }}>Aucune notification</div>
                    ) : (
                        notifications.map(n => (
                            <div key={n._id} style={{
                                padding: '10px',
                                borderBottom: '1px solid #eee',
                                backgroundColor: n.read ? 'white' : '#f0f8ff',
                                fontSize: '14px'
                            }}>
                                <p style={{ margin: '0 0 5px 0', color: 'var(--text-color)', fontWeight: '500' }}>{n.message}</p>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 'bold' }}>{new Date(n.createdAt).toLocaleString()}</span>
                                    {!n.read && (
                                        <button onClick={() => handleMarkRead(n._id)} style={{ fontSize: '12px', cursor: 'pointer', color: 'var(--text-color)', border: '1px solid var(--border-color)', background: 'var(--secondary-color)', padding: '2px 5px', fontWeight: 'bold' }}>
                                            Marquer lu
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}
        </div>
    );
};

export default NotificationBell;
