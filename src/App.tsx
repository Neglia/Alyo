import React, { useState, useEffect, useCallback } from 'react';
import { MoodType, WorkoutSession, NotificationItem, UserPreferences } from './types';
import MoodSelector from './components/MoodSelector';
import ActiveWorkout from './components/ActiveWorkout';
import WorkoutSummary from './components/WorkoutSummary';
import InicioTab from './components/InicioTab';
import MasTab from './components/MasTab';
import Onboarding from './components/Onboarding';
import WelcomeFlow, { AlyoSplash } from './components/WelcomeFlow';
import AuthScreen from './components/AuthScreen';
import { NotificationsPanel } from './components/NotificationsPanel';
import { Footprints, ArrowLeft, Home, Menu, Bell, Zap } from 'lucide-react';
import { motion, AnimatePresence, MotionConfig } from 'motion/react';
import {
  completeOnboarding,
  DEFAULT_PREFERENCES,
  hasValidUserProfile,
  loadPreferences,
  resetOnboardingFromQuery,
  savePreferences,
} from './data/preferences';
import { activeUserKey, hasActiveSession, logoutUser } from './data/authStorage';
import { safeGetItem, safeSetItem } from './lib/safeStorage';

function loadSessionsFromStorage(): WorkoutSession[] {
  try {
    const stored = safeGetItem(activeUserKey('alyo_sessions'));
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function loadNotificationsFromStorage(): NotificationItem[] {
  const saved = safeGetItem(activeUserKey('alyo_notifications_v2'));
  if (!saved) return [];
  try {
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadAvatarFromStorage(): string {
  const saved = safeGetItem(activeUserKey('alyo_userAvatar')) || '';
  if (!saved || saved.includes('pau_avatar')) return '';
  return saved;
}

export default function App() {
  // Allow ?onboarding=1 (or ?fresh=1) to re-enter cover → onboarding / cuenta limpia.
  resetOnboardingFromQuery();

  const [authed, setAuthed] = useState(() => hasActiveSession());
  const [onboarded, setOnboarded] = useState(() => hasActiveSession() && hasValidUserProfile());
  const [prefs, setPrefs] = useState<UserPreferences>(() =>
    hasActiveSession() ? loadPreferences() : { ...DEFAULT_PREFERENCES }
  );
  const [welcomePhase, setWelcomePhase] = useState<'intro' | 'onboarding'>('intro');
  const [showSplash, setShowSplash] = useState(true);

  // Navigation screen states: 'select_mood' | 'active_workout' | 'summary'
  const [currentScreen, setCurrentScreen] = useState<'select_mood' | 'active_workout' | 'summary'>('select_mood');
  
  // Tab states: 'inicio' | 'entrenar' (Default: 'inicio' as requested)
  const [activeTab, setActiveTab] = useState<'inicio' | 'entrenar'>('inicio');

  // Off-canvas drawer states
  const [isMasOpen, setIsMasOpen] = useState(false);
  const [activeSubView, setActiveSubView] = useState<'perfil' | 'plan' | 'config' | 'historial' | null>(null);

  // Modal to confirm abandoning workout
  const [showAbandonModal, setShowAbandonModal] = useState(false);

  const userName = prefs.userName;
  const voiceEnabled = prefs.voiceEnabled;
  const alertsEnabled = prefs.alertsEnabled;
  const coachInterval = prefs.coachInterval;

  const updatePrefs = useCallback((partial: Partial<UserPreferences>) => {
    setPrefs((prev) => {
      const next = { ...prev, ...partial };
      savePreferences(next);
      return next;
    });
  }, []);

  const setUserName = useCallback((name: string) => updatePrefs({ userName: name }), [updatePrefs]);
  const setVoiceEnabled = useCallback((enabled: boolean) => updatePrefs({ voiceEnabled: enabled }), [updatePrefs]);
  const setAlertsEnabled = useCallback((enabled: boolean) => updatePrefs({ alertsEnabled: enabled }), [updatePrefs]);
  const setCoachInterval = useCallback((interval: number) => updatePrefs({ coachInterval: interval }), [updatePrefs]);

  const [selectedMood, setSelectedMood] = useState<MoodType>('energia');
  const [performanceMode, setPerformanceMode] = useState(false);

  // Notifications State & Logic
  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    hasActiveSession() ? loadNotificationsFromStorage() : []
  );
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    if (!authed) return;
    safeSetItem(activeUserKey('alyo_notifications_v2'), JSON.stringify(notifications));
  }, [notifications, authed]);

  const handleMarkAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const handleMarkAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleDeleteNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const handleClearAllNotifications = () => {
    setNotifications([]);
  };

  const [userAvatar, setUserAvatar] = useState<string>(() =>
    hasActiveSession() ? loadAvatarFromStorage() : ''
  );

  useEffect(() => {
    if (!authed) return;
    const result = safeSetItem(activeUserKey('alyo_userAvatar'), userAvatar);
    if (result === 'quota' && userAvatar) {
      console.warn('[Alyo] Avatar no cabe en almacenamiento; se omite la foto.');
      setUserAvatar('');
    }
  }, [userAvatar, authed]);

  // Stats from active workout
  const [workoutStats, setWorkoutStats] = useState({
    durationSeconds: 0,
    distanceKm: 0,
    averagePaceMinKm: '5:45',
  });

  // Saved workouts list
  const [savedSessions, setSavedSessions] = useState<WorkoutSession[]>(() =>
    hasActiveSession() ? loadSessionsFromStorage() : []
  );

  useEffect(() => {
    if (!authed) return;
    safeSetItem(activeUserKey('alyo_sessions'), JSON.stringify(savedSessions));
  }, [savedSessions, authed]);

  const handleDeleteSession = (id: string) => {
    if (window.confirm("¿Seguro/a que querés borrar este entrenamiento de tu historial?")) {
      setSavedSessions((prev) => prev.filter((s) => s.id !== id));
    }
  };

  // Handle Workout Stop
  const handleStopWorkout = (stats: { durationSeconds: number; distanceKm: number; averagePaceMinKm: string }) => {
    setWorkoutStats(stats);
    setCurrentScreen('summary');
  };

  // Handle Save completed session
  const handleSaveSession = (session: WorkoutSession) => {
    setSavedSessions((prev) => [session, ...prev]);
    const newNotif: NotificationItem = {
      id: `notif-${Date.now()}`,
      title: 'Entrenamiento guardado',
      description: `Completaste ${session.distanceKm.toFixed(2)} km a un ritmo de ${session.averagePaceMinKm} min/km. ¡Espectacular!`,
      date: 'Ahora mismo',
      read: false,
      type: 'achievement',
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  // Clear completed workouts
  const handleClearHistory = () => {
    setSavedSessions([]);
  };

  const handleOnboardingComplete = (nextPrefs: UserPreferences) => {
    completeOnboarding(nextPrefs);
    setPrefs(nextPrefs);
    setOnboarded(true);
    setCurrentScreen('select_mood');
    setActiveTab('inicio');
  };

  const hydrateAfterAuth = useCallback(() => {
    setAuthed(true);
    setPrefs(loadPreferences());
    setOnboarded(hasValidUserProfile());
    setWelcomePhase('intro');
    setSavedSessions(loadSessionsFromStorage());
    setNotifications(loadNotificationsFromStorage());
    setUserAvatar(loadAvatarFromStorage());
    setCurrentScreen('select_mood');
    setActiveTab('inicio');
  }, []);

  const handleLogout = useCallback(() => {
    logoutUser();
    setAuthed(false);
    setOnboarded(false);
    setPrefs({ ...DEFAULT_PREFERENCES });
    setWelcomePhase('intro');
    setSavedSessions([]);
    setNotifications([]);
    setUserAvatar('');
    setIsMasOpen(false);
    setActiveSubView(null);
    setShowNotifications(false);
    setCurrentScreen('select_mood');
    setActiveTab('inicio');
  }, []);

  // Escape cierra overlays (drawer Más, abandonar sesión, notifs)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (showNotifications) {
        setShowNotifications(false);
        return;
      }
      if (showAbandonModal) {
        setShowAbandonModal(false);
        return;
      }
      if (isMasOpen) {
        setIsMasOpen(false);
        return;
      }
      if (activeSubView !== null) {
        setActiveSubView(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showNotifications, showAbandonModal, isMasOpen, activeSubView]);

  // Cada cambio de vista arranca scrolleado arriba (el main se reusa entre pantallas).
  useEffect(() => {
    const ids = ['app-content-box', 'notifications-scroll', 'mas-drawer-scroll'];
    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) el.scrollTop = 0;
    }
    window.scrollTo(0, 0);
  }, [
    showSplash,
    authed,
    onboarded,
    welcomePhase,
    currentScreen,
    activeTab,
    activeSubView,
    showNotifications,
    isMasOpen,
  ]);

  return (
    <MotionConfig reducedMotion="user">
    <div className="min-h-[100dvh] h-[100dvh] bg-[#1B1D2E] relative overflow-x-hidden select-none flex flex-col items-center alyo-safe-bottom" id="alyo-root">
      
      {/* Contenido centrado; el fondo del root va a todo el ancho. Sin overflow-hidden acá para no cortar bordes/sombras. */}
      <div className="w-full max-w-md md:max-w-2xl h-full min-h-0 relative flex flex-col justify-between">
        
        {showSplash ? (
          <>
            <main className="flex-1 flex flex-col overflow-y-auto w-full relative pt-2 pb-8 scrollbar-none" id="app-content-box">
              <AlyoSplash onDone={() => setShowSplash(false)} />
            </main>
            <div className="h-6 w-full flex items-center justify-center pb-2 flex-shrink-0 bg-[#1B1D2E] md:hidden" id="device-footer-indicator">
              <div className="w-32 h-1 bg-zinc-800 rounded-full" />
            </div>
          </>
        ) : !authed ? (
          <>
            <main className="flex-1 flex flex-col overflow-y-auto w-full relative pt-2 pb-8 scrollbar-none" id="app-content-box">
              <AuthScreen onAuthSuccess={hydrateAfterAuth} />
            </main>
            <div className="h-6 w-full flex items-center justify-center pb-2 flex-shrink-0 bg-[#1B1D2E] md:hidden" id="device-footer-indicator">
              <div className="w-32 h-1 bg-zinc-800 rounded-full" />
            </div>
          </>
        ) : !onboarded ? (
          <>
            <main className="flex-1 flex flex-col overflow-y-auto w-full relative pt-2 pb-8 scrollbar-none" id="app-content-box">
              {welcomePhase === 'intro' ? (
                <WelcomeFlow onStartOnboarding={() => setWelcomePhase('onboarding')} />
              ) : (
                <Onboarding onComplete={handleOnboardingComplete} />
              )}
            </main>
            <div className="h-6 w-full flex items-center justify-center pb-2 flex-shrink-0 bg-[#1B1D2E] md:hidden" id="device-footer-indicator">
              <div className="w-32 h-1 bg-zinc-800 rounded-full" />
            </div>
          </>
        ) : (
          <>
        {/* Navigation/Header Bar */}
        <header className="flex items-center justify-between px-6 py-4 border-b border-zinc-800/60 z-20 flex-shrink-0" id="app-header">
          {/* Avatar / Back Button */}
          <div className="flex items-center gap-2">
            {currentScreen !== 'select_mood' ? (
              <button
                onClick={() => {
                  if (currentScreen === 'active_workout') {
                    setShowAbandonModal(true);
                  } else {
                    setCurrentScreen('select_mood');
                    setActiveTab('inicio');
                  }
                }}
                className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800/50 transition-all rounded-full border border-zinc-800 cursor-pointer"
                title="Volver"
              >
                <ArrowLeft size={16} />
              </button>
            ) : activeSubView !== null ? (
              <button
                onClick={() => {
                  setActiveSubView(null);
                }}
                className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800/50 transition-all rounded-full border border-zinc-800 cursor-pointer flex items-center justify-center"
                title="Volver"
              >
                <ArrowLeft size={16} />
              </button>
            ) : activeTab === 'entrenar' ? (
              <button
                onClick={() => {
                  setActiveTab('inicio');
                }}
                className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800/50 transition-all rounded-full border border-zinc-800 cursor-pointer flex items-center justify-center"
                title="Volver"
              >
                <ArrowLeft size={16} />
              </button>
            ) : (
              <button
                onClick={() => {
                  setActiveSubView('perfil');
                }}
                className="group relative w-8 h-8 rounded-full flex-shrink-0 shadow-sm border border-[#2F3350]/80 hover:border-brand-primary/80 transition-all duration-300 cursor-pointer"
                title="Ver perfil"
              >
                <div className="absolute inset-0 rounded-full overflow-hidden bg-brand-primary/15 flex items-center justify-center">
                  {userAvatar ? (
                    <img
                      alt="Avatar"
                      className="w-full h-full object-cover scale-125 transition-all duration-300"
                      src={userAvatar}
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <span className="text-brand-primary text-[11px] font-black font-sans select-none leading-none">
                      {userName ? userName.charAt(0).toUpperCase() : 'A'}
                    </span>
                  )}
                  <div className="absolute inset-0 bg-brand-primary flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
                    <span className="text-white text-[10px] font-black font-sans select-none leading-none">
                      {userName ? userName.charAt(0).toUpperCase() : 'A'}
                    </span>
                  </div>
                </div>
              </button>
            )}
          </div>

          {/* Centered Brand Title */}
          <button 
            onClick={() => {
              if (currentScreen === 'active_workout') {
                setShowAbandonModal(true);
              } else {
                setCurrentScreen('select_mood');
                setActiveTab('inicio');
                setActiveSubView(null);
              }
            }}
            className="text-2xl font-extrabold tracking-tight text-brand-primary hover:scale-[1.02] active:scale-[0.98] transition-transform font-sans cursor-pointer"
          >
            Alyo
          </button>

          {/* Interactive notification bell on right */}
          <div className="w-8 h-8 flex items-center justify-end">
            {currentScreen === 'select_mood' && (
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.92 }}
                onClick={() => setShowNotifications(true)}
                className="relative flex items-center justify-center p-1.5 text-zinc-400 bg-zinc-800/20 border border-zinc-800/40 hover:border-brand-primary/50 hover:bg-zinc-800/40 hover:text-white transition-all rounded-full cursor-pointer"
                title="Notificaciones"
                id="notifications-bell-btn"
              >
                <Bell size={14} className={notifications.filter(n => !n.read).length > 0 ? "text-brand-primary animate-pulse" : "text-zinc-400"} />
                {notifications.filter(n => !n.read).length > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 15 }}
                    className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-brand-primary rounded-full"
                  />
                )}
              </motion.button>
            )}
          </div>
        </header>

        {/* Main Dynamic Content Box */}
        <main className={`flex-1 flex flex-col overflow-y-auto w-full relative pt-2 ${currentScreen === 'select_mood' && activeSubView === null && activeTab === 'inicio' ? 'pb-28' : 'pb-10'} scrollbar-none`} id="app-content-box">
          
          {currentScreen === 'select_mood' && (
            <>
              {activeSubView !== null ? (
                <MasTab
                  userName={userName}
                  setUserName={setUserName}
                  userAvatar={userAvatar}
                  setUserAvatar={setUserAvatar}
                  voiceEnabled={voiceEnabled}
                  setVoiceEnabled={setVoiceEnabled}
                  alertsEnabled={alertsEnabled}
                  setAlertsEnabled={setAlertsEnabled}
                  performanceMode={performanceMode}
                  setPerformanceMode={setPerformanceMode}
                  coachInterval={coachInterval}
                  setCoachInterval={setCoachInterval}
                  prefs={prefs}
                  updatePrefs={updatePrefs}
                  savedSessions={savedSessions}
                  onDeleteSession={handleDeleteSession}
                  onClearHistory={handleClearHistory}
                  subTab={activeSubView}
                  setSubTab={(tab) => {
                    setActiveSubView(tab === 'menu' ? null : tab);
                  }}
                  onClose={() => setActiveSubView(null)}
                  onLogout={handleLogout}
                />
              ) : (
                <>
                  {activeTab === 'inicio' && (
                    <InicioTab
                      userName={userName}
                      savedSessions={savedSessions}
                      weeklyGoal={prefs.weeklyGoal}
                      activityType={prefs.activityType}
                      onNavigateToWorkout={() => setActiveTab('entrenar')}
                      onNavigateToHistory={() => {
                        setActiveSubView('historial');
                      }}
                    />
                  )}

                  {activeTab === 'entrenar' && (
                    <MoodSelector
                      userName={userName}
                      setUserName={setUserName}
                      selectedMood={selectedMood}
                      setSelectedMood={setSelectedMood}
                      onStart={() => setCurrentScreen('active_workout')}
                    />
                  )}
                </>
              )}
            </>
          )}

          {currentScreen === 'active_workout' && (
            <ActiveWorkout
              userName={userName}
              selectedMood={selectedMood}
              coachInterval={coachInterval}
              voiceEnabled={voiceEnabled}
              alertsEnabled={alertsEnabled}
              prefs={prefs}
              onStop={handleStopWorkout}
            />
          )}

          {currentScreen === 'summary' && (
            <WorkoutSummary
              userName={userName}
              moodBefore={selectedMood}
              stats={workoutStats}
              onSave={handleSaveSession}
              savedSessions={savedSessions}
              onClearHistory={handleClearHistory}
              prefs={prefs}
              performanceMode={performanceMode}
              onClose={() => {
                setCurrentScreen('select_mood');
                setActiveTab('inicio');
                setActiveSubView(null);
              }}
            />
          )}

        </main>

        {/* Immersive Glassmorphic Bottom Navigation Bar */}
        {currentScreen === 'select_mood' && activeSubView === null && activeTab === 'inicio' && (
          <div className="absolute bottom-6 left-5 right-5 bg-[#242739]/80 backdrop-blur-xl border border-[#2F3350]/60 rounded-full h-16 flex items-center justify-around px-3 shadow-lg z-30" id="app-bottom-navbar">
            
            {/* Tab: INICIO */}
            <button
              onClick={() => setActiveTab('inicio')}
              className={`flex flex-col items-center justify-center w-14 h-12 rounded-xl transition-all ${
                activeTab === 'inicio' ? 'text-brand-primary scale-105' : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <Home size={18} className={activeTab === 'inicio' ? 'stroke-[2.5px]' : 'stroke-2'} />
              <span className="text-[10px] font-bold mt-1">Inicio</span>
            </button>

            {/* Tab: ENTRENAR (Centered & Protruding) */}
            <div className="relative -mt-9 flex flex-col items-center">
              <motion.button
                animate={{ scale: activeTab === 'entrenar' ? 1.1 : 1.0 }}
                whileHover={{ scale: activeTab === 'entrenar' ? 1.15 : 1.06 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 400, damping: 17 }}
                onClick={() => setActiveTab('entrenar')}
                className={`w-14 h-14 rounded-full flex items-center justify-center shadow-lg relative bg-brand-primary text-brand-text-onaccent cursor-pointer ${
                  activeTab === 'entrenar' ? 'border border-white/20' : 'opacity-90'
                }`}
              >
                {prefs.activityType === 'correr' ? (
                  <Zap size={22} className="stroke-[2.5px]" />
                ) : (
                  <Footprints size={22} className="stroke-[2.5px]" />
                )}
                {/* Subtle pulsing animation indicator when not on the start tab and history is empty */}
                {activeTab !== 'entrenar' && savedSessions.length === 0 && (
                  <span className="absolute -top-1 -right-1 flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-primary opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-brand-primary"></span>
                  </span>
                )}
              </motion.button>
              <span className={`text-[10px] font-extrabold text-center block mt-1 transition-colors ${activeTab === 'entrenar' ? 'text-brand-primary' : 'text-zinc-400'}`}>Entrenar</span>
            </div>

            {/* Tab: MÁS */}
            <button
              onClick={() => {
                setIsMasOpen(true);
              }}
              className={`flex flex-col items-center justify-center w-14 h-12 rounded-xl transition-all ${
                isMasOpen ? 'text-brand-primary scale-105' : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <Menu size={18} className={isMasOpen ? 'stroke-[2.5px]' : 'stroke-2'} />
              <span className="text-[10px] font-bold mt-1">Más</span>
            </button>

          </div>
        )}

        {/* Off-canvas Drawer Backdrop Overlay */}
        {isMasOpen && (
          <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 transition-opacity duration-300 cursor-pointer"
            onClick={() => setIsMasOpen(false)}
          />
        )}

        {/* Off-canvas Drawer Container */}
        {isMasOpen && (
        <div 
          className="fixed top-0 right-0 h-full w-[min(85%,24rem)] bg-[#1B1D2E] border-l border-[#2F3350]/80 shadow-2xl z-50 flex flex-col animate-fade-in"
          id="mas-drawer-container"
        >
          <div className="flex-1 overflow-y-auto scrollbar-none" id="mas-drawer-scroll">
            <MasTab
              userName={userName}
              setUserName={setUserName}
              userAvatar={userAvatar}
              setUserAvatar={setUserAvatar}
              voiceEnabled={voiceEnabled}
              setVoiceEnabled={setVoiceEnabled}
              alertsEnabled={alertsEnabled}
              setAlertsEnabled={setAlertsEnabled}
              performanceMode={performanceMode}
              setPerformanceMode={setPerformanceMode}
              coachInterval={coachInterval}
              setCoachInterval={setCoachInterval}
              prefs={prefs}
              updatePrefs={updatePrefs}
              savedSessions={savedSessions}
              onDeleteSession={handleDeleteSession}
              onClearHistory={handleClearHistory}
              subTab="menu"
              setSubTab={(tab) => {
                setActiveSubView(tab === 'menu' ? null : tab);
                setIsMasOpen(false);
              }}
              onClose={() => setIsMasOpen(false)}
              onLogout={handleLogout}
            />
          </div>
        </div>
        )}

        {/* Notifications Panel overlay */}
        <AnimatePresence>
          {showNotifications && (
            <NotificationsPanel
              notifications={notifications}
              onMarkAsRead={handleMarkAsRead}
              onMarkAllAsRead={handleMarkAllAsRead}
              onDelete={handleDeleteNotification}
              onClearAll={handleClearAllNotifications}
              onClose={() => setShowNotifications(false)}
              onLogoClick={() => {
                setShowNotifications(false);
                setCurrentScreen('select_mood');
                setActiveTab('inicio');
                setActiveSubView(null);
              }}
            />
          )}
        </AnimatePresence>

        {/* Custom Abandon Confirmation Modal (Matches design.md: no ALL-CAPS, fully rounded buttons, clean typography) */}
        {showAbandonModal && (
          <div className="fixed inset-0 bg-black/85 backdrop-blur-xs z-50 flex items-center justify-center p-6 animate-fade-in" id="abandon-workout-modal">
            <div className="w-full bg-brand-surface border border-zinc-800/80 rounded-3xl p-6 flex flex-col gap-6 shadow-2xl">
              <div className="text-center">
                <h3 className="text-lg font-extrabold text-white tracking-tight mb-2">
                  ¿Querés abandonar el entrenamiento?
                </h3>
                <p className="text-sm text-zinc-400 leading-relaxed font-medium">
                  Si salís ahora, vas a perder todo el progreso y las estadísticas de la sesión de hoy.
                </p>
              </div>
              
              <div className="flex flex-col gap-3">
                <button
                  onClick={() => setShowAbandonModal(false)}
                  className="w-full py-3.5 bg-brand-primary hover:bg-brand-primary-hover text-brand-text-onaccent text-xs font-bold rounded-full transition-all flex items-center justify-center cursor-pointer shadow-md shadow-brand-primary/10 active:scale-[0.98] font-sans"
                >
                  Seguir entrenando
                </button>
                <button
                  onClick={() => {
                    setShowAbandonModal(false);
                    setCurrentScreen('select_mood');
                    setActiveTab('inicio');
                  }}
                  className="w-full py-3.5 bg-transparent hover:bg-zinc-800/40 border border-zinc-800 text-zinc-400 hover:text-white text-xs font-bold rounded-full transition-all flex items-center justify-center cursor-pointer active:scale-[0.98] font-sans"
                >
                  Abandonar entrenamiento
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Decorative Home Indicator Bar for Mobile Feel */}
        <div className="h-6 w-full flex items-center justify-center pb-2 flex-shrink-0 bg-[#1B1D2E] md:hidden" id="device-footer-indicator">
          <div className="w-32 h-1 bg-zinc-800 rounded-full" />
        </div>
          </>
        )}

      </div>
    </div>
    </MotionConfig>
  );
}
