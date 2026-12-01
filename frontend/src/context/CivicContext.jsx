import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import en from '../locales/en.json';
import ta from '../locales/ta.json';
import hi from '../locales/hi.json';

const LOCALES = { en, ta, hi };

const CivicContext = createContext(null);

export function CivicProvider({ children }) {
  const [panchayats, setPanchayats] = useState([]);
  const [selectedPanchayatId, setSelectedPanchayatId] = useState('gp-moulivakkam');
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [backendError, setBackendError] = useState(null);
  const [role, setRoleState] = useState(() => localStorage.getItem('civicnexus_role') || 'Administrator');
  const [lang, setLang] = useState('en');
  const [toasts, setToasts] = useState([]);
  const [demoOpen, setDemoOpen] = useState(false);
  const [addPanchayatOpen, setAddPanchayatOpen] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);

  const addToast = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const setRole = useCallback(
    async (nextRole) => {
      localStorage.setItem('civicnexus_role', nextRole);
      setRoleState(nextRole);
      try {
        await api.loginRole(nextRole, selectedPanchayatId);
      } catch {
        // ignore if offline
      }
      addToast(`Active view switched to: ${nextRole}`, 'info');
    },
    [selectedPanchayatId, addToast]
  );

  const loadCore = useCallback(async () => {
    setLoading(true);
    setBackendError(null);
    try {
      const [gpList, dash] = await Promise.all([
        api.getPanchayats(),
        api.getDashboard(selectedPanchayatId),
      ]);
      setPanchayats(gpList);
      setDashboard(dash);
    } catch (err) {
      setBackendError(err.message || 'Unable to connect to CIVICNEXUS FastAPI backend.');
    } finally {
      setLoading(false);
    }
  }, [selectedPanchayatId]);

  useEffect(() => {
    loadCore();
  }, [loadCore, refreshTick]);

  const triggerRefresh = useCallback(() => {
    setRefreshTick((t) => t + 1);
  }, []);

  const handleResetDemo = useCallback(async () => {
    try {
      await api.resetDemo();
      addToast('Database reset to verified official baseline + 380 synthetic prototype records', 'success');
      triggerRefresh();
    } catch (err) {
      addToast(`Reset failed: ${err.message}`, 'error');
    }
  }, [addToast, triggerRefresh]);

  const t = LOCALES[lang] || LOCALES.en;
  const currentPanchayat = panchayats.find((p) => p.id === selectedPanchayatId) || dashboard?.panchayat || null;

  return (
    <CivicContext.Provider
      value={{
        panchayats,
        selectedPanchayatId,
        setSelectedPanchayatId,
        currentPanchayat,
        dashboard,
        loading,
        backendError,
        role,
        setRole,
        lang,
        setLang,
        t,
        toasts,
        addToast,
        demoOpen,
        setDemoOpen,
        addPanchayatOpen,
        setAddPanchayatOpen,
        refreshTick,
        triggerRefresh,
        handleResetDemo,
      }}
    >
      {children}
    </CivicContext.Provider>
  );
}

export function useCivic() {
  const ctx = useContext(CivicContext);
  if (!ctx) throw new Error('useCivic must be used inside CivicProvider');
  return ctx;
}

