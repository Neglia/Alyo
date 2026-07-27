import React from 'react';
import { NotificationItem } from '../types';
import { ArrowLeft, Sparkles, Calendar, Bell, Check, Trash2, BellOff, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface NotificationsPanelProps {
  notifications: NotificationItem[];
  onMarkAsRead: (id: string) => void;
  onMarkAllAsRead: () => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
  onClose: () => void;
  onLogoClick?: () => void;
}

export function NotificationsPanel({
  notifications,
  onMarkAsRead,
  onMarkAllAsRead,
  onDelete,
  onClearAll,
  onClose,
  onLogoClick,
}: NotificationsPanelProps) {
  // Helpers to get icon based on type
  const getIcon = (type: NotificationItem['type']) => {
    switch (type) {
      case 'achievement':
        return <Activity className="text-brand-primary" size={18} />;
      case 'tip':
        return <Sparkles className="text-amber-400" size={18} />;
      case 'reminder':
        return <Calendar className="text-cyan-400" size={18} />;
      default:
        return <Bell className="text-zinc-400" size={18} />;
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 30 }}
      transition={{ type: "spring", stiffness: 380, damping: 30 }}
      className="absolute inset-0 bg-brand-screen z-40 flex flex-col h-full"
      id="notifications-panel-container"
    >
      {/* Header (With bottom line separator) */}
      <header className="h-16 border-b border-zinc-800/60 px-6 flex items-center justify-between bg-[#1B1D2E] flex-shrink-0" id="notifications-header">
        <motion.button
          whileHover={{ x: -2, scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onClose}
          className="p-2 text-brand-text-muted hover:text-white hover:bg-brand-primary/10 transition-all rounded-full border border-brand-surface-light cursor-pointer flex items-center justify-center"
          title="Volver"
        >
          <ArrowLeft size={16} />
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={onLogoClick || onClose}
          className="text-2xl font-extrabold tracking-tight text-brand-primary font-sans cursor-pointer"
        >
          Alyo
        </motion.button>
        <div className="w-8 h-8" />
      </header>

      {/* Content area */}
      <div
        className="flex-1 overflow-y-auto px-6 pb-6 flex flex-col gap-4 scrollbar-none"
        id="notifications-scroll"
      >
        {/* Title below the header separator line context */}
        <div className="flex items-center gap-2 mt-6 mb-2">
          <h2 className="text-xl font-extrabold text-white tracking-tight font-sans">
            Notificaciones
          </h2>
          {unreadCount > 0 && (
            <span className="bg-brand-primary text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full animate-pulse">
              {unreadCount} nuevas
            </span>
          )}
        </div>

        {notifications.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
            <div className="w-16 h-16 rounded-full bg-zinc-800/20 border border-zinc-800/40 flex items-center justify-center mb-4 text-zinc-600">
              <BellOff size={28} />
            </div>
            <h3 className="text-base font-extrabold text-zinc-300 mb-1">
              No hay notificaciones
            </h3>
            <p className="text-xs text-zinc-500 max-w-xs leading-relaxed font-medium">
              ¡Te vamos a avisar cuando Alyo tenga nuevos tips o recordatorios para vos!
            </p>
          </div>
        ) : (
          <>
            {/* Quick Actions Bar */}
            <div className="flex items-center justify-between gap-2 flex-shrink-0">
              {unreadCount > 0 ? (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={onMarkAllAsRead}
                  className="text-[11px] font-bold text-brand-primary hover:text-brand-primary-hover transition-colors cursor-pointer"
                >
                  Marcar todo como leído
                </motion.button>
              ) : (
                <div />
              )}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={onClearAll}
                className="text-[11px] font-bold text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer"
              >
                Limpiar todo
              </motion.button>
            </div>

            {/* Notifications List */}
            <div className="flex flex-col gap-2.5">
              <AnimatePresence initial={false}>
                {notifications.map((notif) => (
                  <motion.div
                    key={notif.id}
                    layout
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    whileHover={{ y: -2, borderColor: "rgba(124, 140, 255, 0.3)" }}
                    transition={{ duration: 0.2 }}
                    className={`p-4 rounded-2xl border transition-all relative flex gap-3 ${
                      notif.read
                        ? 'bg-brand-surface/40 border-brand-surface-light/40 text-brand-text-muted'
                        : 'bg-brand-surface border-brand-surface-light text-brand-text-main shadow-md'
                    }`}
                  >
                    {/* Unread indicator dot */}
                    {!notif.read && (
                      <span className="absolute top-4 left-4 w-2 h-2 bg-brand-primary rounded-full animate-pulse" />
                    )}

                    {/* Icon section */}
                    <div className={`w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center ${
                      notif.read ? 'bg-brand-primary/5' : 'bg-brand-primary/10'
                    }`}>
                      {getIcon(notif.type)}
                    </div>

                    {/* Text content */}
                    <div className="flex-1 min-w-0 pr-6">
                      <div className="flex items-baseline justify-between gap-2 mb-0.5">
                        <h4 className={`text-xs font-extrabold truncate ${
                          notif.read ? 'text-zinc-400' : 'text-zinc-200'
                        }`}>
                          {notif.title}
                        </h4>
                        <span className="text-[9px] text-zinc-500 font-medium flex-shrink-0">
                          {notif.date}
                        </span>
                      </div>
                      <p className={`text-xs leading-relaxed font-medium ${
                        notif.read ? 'text-zinc-500' : 'text-zinc-400'
                      }`}>
                        {notif.description}
                      </p>
                    </div>

                    {/* Quick actions for each item */}
                    <div className="absolute right-3 top-3 bottom-3 flex flex-col justify-between items-end opacity-60 hover:opacity-100 transition-opacity">
                      {!notif.read ? (
                        <motion.button
                          whileHover={{ scale: 1.15 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => onMarkAsRead(notif.id)}
                          className="p-1 text-zinc-500 hover:text-brand-primary transition-colors cursor-pointer rounded-full hover:bg-brand-primary/10"
                          title="Marcar como leído"
                        >
                          <Check size={12} />
                        </motion.button>
                      ) : (
                        <div />
                      )}
                      <motion.button
                        whileHover={{ scale: 1.15 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => onDelete(notif.id)}
                        className="p-1 text-zinc-500 hover:text-red-400 transition-colors cursor-pointer rounded-full hover:bg-brand-primary/10"
                        title="Eliminar"
                      >
                        <Trash2 size={12} />
                      </motion.button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </>
        )}
      </div>
    </motion.div>
  );
}
