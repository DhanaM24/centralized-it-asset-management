import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, AlertTriangle, Clock, Wrench, SearchCheck } from "lucide-react";
import MainLayout from "../../components/layout/MainLayout";
import { api } from "../../services/api";

function Notifications() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadNotifications = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await api.get("/api/notifications");
      setNotifications(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const handleOpen = async (item) => {
    try {
      if (!item.is_read) {
        await api.patch(`/api/notifications/${item.notification_id}/read`);
        window.dispatchEvent(new Event("notifications:updated"));
      }
    } catch {
      /* still navigate */
    }
    if (item.related_issue_id) {
      navigate(`/issues/${item.related_issue_id}`);
    }
  };

  const markAllRead = async () => {
    try {
      await api.patch("/api/notifications/read-all");
      window.dispatchEvent(new Event("notifications:updated"));
      await loadNotifications();
    } catch (err) {
      setError(err.message);
    }
  };

  const iconFor = (type) => {
    if (type === "repair") return Wrench;
    if (type === "inspection") return SearchCheck;
    if (type === "status") return Clock;
    return AlertTriangle;
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Notifications</h1>
            <p className="text-slate-500 text-sm mt-0.5">
              Alerts when issues are reported, inspected, repaired, or closed.
            </p>
          </div>
          {notifications.some((n) => !n.is_read) && (
            <button
              onClick={markAllRead}
              className="text-sm text-blue-600 hover:underline"
            >
              Mark all as read
            </button>
          )}
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-100">
            <h2 className="font-semibold text-slate-800 flex items-center gap-2">
              <Bell size={18} className="text-blue-500" /> Inbox ({notifications.length})
            </h2>
          </div>

          {loading ? (
            <div className="py-16 text-center text-sm text-slate-400">Loading notifications...</div>
          ) : notifications.length === 0 ? (
            <div className="py-16 text-center text-sm text-slate-400">
              No notifications yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {notifications.map((item) => {
                const Icon = iconFor(item.type);
                return (
                  <button
                    key={item.notification_id}
                    onClick={() => handleOpen(item)}
                    className={`w-full text-left p-5 flex items-center justify-between gap-4 hover:bg-slate-50 transition ${
                      item.is_read ? "bg-white" : "bg-blue-50/60"
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="p-2.5 rounded-xl bg-blue-100 text-blue-600">
                        <Icon size={18} />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-800">{item.title}</p>
                        {item.message && (
                          <p className="text-xs text-slate-500 mt-0.5">{item.message}</p>
                        )}
                      </div>
                    </div>
                    <span className="text-xs text-slate-400 shrink-0">
                      {item.created_at ? new Date(item.created_at).toLocaleString() : ""}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
}

export default Notifications;
