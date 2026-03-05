import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

const API_URL = "http://127.0.0.1:8000/api/core";

export default function NotificationCenter() {
    const { user: authUser } = useAuth();
    const [notifications, setNotifications] = useState<any[]>([]);
    const [isOpen, setIsOpen] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);

    const fetchNotifications = async () => {
        const token = localStorage.getItem("access_token");
        if (!token) return;
        try {
            const res = await fetch(`${API_URL}/notifications/`, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            const data = await res.json();
            setNotifications(data);
            setUnreadCount(data.filter((n: any) => !n.is_read).length);
        } catch (err) {
            console.error("Failed to fetch notifications:", err);
        }
    };

    useEffect(() => {
        fetchNotifications();
        const interval = setInterval(fetchNotifications, 30000); // Poll every 30s
        return () => clearInterval(interval);
    }, []);

    const markAllAsRead = async () => {
        const token = localStorage.getItem("access_token");
        try {
            await fetch(`${API_URL}/notifications/mark_all_as_read/`, {
                method: "POST",
                headers: { "Authorization": `Bearer ${token}` }
            });
            fetchNotifications();
        } catch (err) {
            console.error("Failed to mark as read:", err);
        }
    };

    return (
        <div className="relative">
            <button
                onClick={() => { setIsOpen(!isOpen); if (!isOpen) fetchNotifications(); }}
                className="relative p-2 text-slate-400 hover:text-slate-900 transition-colors"
            >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 text-white text-[8px] font-black flex items-center justify-center rounded-full border-2 border-white">
                        {unreadCount}
                    </span>
                )}
            </button>

            {isOpen && (
                <>
                    <div className="fixed inset-0 z-[100]" onClick={() => setIsOpen(false)} />
                    <div className="absolute right-0 mt-4 w-80 bg-white rounded-3xl shadow-2xl border border-slate-100 p-6 z-[110] animate-scale-up origin-top-right">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-[11px] font-black text-slate-900 uppercase tracking-widest">Notifications</h3>
                            {unreadCount > 0 && (
                                <button onClick={markAllAsRead} className="text-[9px] font-black text-indigo-600 uppercase tracking-widest hover:underline">Mark all read</button>
                            )}
                        </div>

                        <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                            {notifications.length === 0 ? (
                                <div className="py-10 text-center text-[10px] font-bold text-slate-300 uppercase tracking-widest">All caught up</div>
                            ) : (
                                notifications.map((n) => {
                                    const isHR = authUser?.role === 'HR';
                                    const isApproval = n.title.includes('Update') || n.title.includes('Approved');
                                    const isNewApp = n.title.includes('New');
                                    const isComplaint = n.title.includes('Complaint');

                                    return (
                                        <div key={n.id} className={`p-4 rounded-2xl border transition-all ${!n.is_read
                                            ? (isApproval ? 'bg-emerald-50/50 border-emerald-100' : isNewApp ? 'bg-indigo-50/50 border-indigo-100' : isComplaint ? 'bg-rose-50/50 border-rose-100' : 'bg-slate-50 border-slate-100')
                                            : 'bg-white border-transparent'
                                            }`}>
                                            <div className="flex gap-3">
                                                <div className={`w-2 h-2 rounded-full mt-1 shrink-0 ${isApproval ? 'bg-emerald-500' : isNewApp ? 'bg-indigo-500' : isComplaint ? 'bg-rose-500' : 'bg-slate-300'
                                                    }`} />
                                                <div>
                                                    <h4 className="text-[11px] font-black text-slate-900 mb-1">{n.title}</h4>
                                                    <p className="text-[10px] font-medium text-slate-500 leading-relaxed mb-2">{n.message}</p>
                                                    <span className="text-[8px] font-black text-slate-300 uppercase tracking-widest">
                                                        {new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
