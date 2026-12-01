import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  FileSearch,
  ListOrdered,
  Repeat,
  Map,
  TrendingUp,
  UserCheck,
  Building2,
  BarChart2,
  ShieldCheck,
  FileSpreadsheet,
  Users,
  Handshake,
  Globe,
  Award,
  Phone,
  Database,
  AlertCircle,
  Play,
  RotateCcw,
  Plus,
  Menu,
  X,
  Shield,
  Server,
} from 'lucide-react';
import { useCivic } from '../context/CivicContext';
import { HonestyBanner } from '../components/HonestyBadge';
import AddPanchayatModal from '../components/AddPanchayatModal';
import GuidedDemoModal from '../components/GuidedDemoModal';
import MobileServerModal from '../components/MobileServerModal';

export default function DashboardLayout() {
  const {
    panchayats,
    selectedPanchayatId,
    setSelectedPanchayatId,
    currentPanchayat,
    role,
    setRole,
    lang,
    setLang,
    t,
    toasts,
    setDemoOpen,
    setAddPanchayatOpen,
    handleResetDemo,
    backendError,
  } = useCivic();

  const [mobileNav, setMobileNav] = useState(false);
  const [serverModalOpen, setServerModalOpen] = useState(false);

  const navGroups = [
    {
      title: 'Panchayat Intelligence',
      items: [
        { to: '/', label: t.nav.overview, icon: LayoutDashboard, roles: ['Administrator', 'Panchayat Officer', 'Citizen', 'NGO/CSR Partner'] },
        { to: '/issues', label: t.nav.issues, icon: FileSearch, roles: ['Administrator', 'Panchayat Officer', 'Citizen'] },
        { to: '/priority', label: t.nav.priority, icon: ListOrdered, roles: ['Administrator', 'Panchayat Officer'] },
        { to: '/recurring', label: t.nav.recurring, icon: Repeat, roles: ['Administrator', 'Panchayat Officer'] },
        { to: '/map', label: t.nav.map, icon: Map, roles: ['Administrator', 'Panchayat Officer', 'Citizen', 'NGO/CSR Partner'] },
        { to: '/predictions', label: t.nav.predictions, icon: TrendingUp, roles: ['Administrator', 'Panchayat Officer'] },
        { to: '/resolver', label: t.nav.resolver, icon: UserCheck, roles: ['Administrator', 'Panchayat Officer'] },
        { to: '/works', label: t.nav.works, icon: Building2, roles: ['Administrator', 'Panchayat Officer', 'Citizen'] },
        { to: '/dev-insights', label: t.nav.devInsights, icon: BarChart2, roles: ['Administrator', 'Panchayat Officer'] },
        { to: '/evidence', label: t.nav.evidence, icon: ShieldCheck, roles: ['Administrator', 'Panchayat Officer', 'Citizen'] },
        { to: '/reports', label: t.nav.reports, icon: FileSpreadsheet, roles: ['Administrator', 'Panchayat Officer'] },
      ],
    },
    {
      title: 'Stakeholder Portals',
      items: [
        { to: '/citizen', label: t.nav.citizen, icon: Users, roles: ['Administrator', 'Panchayat Officer', 'Citizen'] },
        { to: '/ngo', label: t.nav.ngo, icon: Handshake, roles: ['Administrator', 'Panchayat Officer', 'NGO/CSR Partner'] },
        { to: '/public', label: t.nav.public, icon: Globe, roles: ['Administrator', 'Panchayat Officer', 'Citizen', 'NGO/CSR Partner'] },
        { to: '/bounty', label: t.nav.bounty, icon: Award, roles: ['Administrator', 'Panchayat Officer', 'Citizen', 'NGO/CSR Partner'] },
      ],
    },
    {
      title: 'Governance & Transparency',
      items: [
        { to: '/contacts', label: t.nav.contacts, icon: Phone, roles: ['Administrator', 'Panchayat Officer', 'Citizen', 'NGO/CSR Partner'] },
        { to: '/data-sources', label: t.nav.sources, icon: Database, roles: ['Administrator', 'Panchayat Officer', 'Citizen', 'NGO/CSR Partner'] },
        { to: '/limitations', label: t.nav.limitations, icon: AlertCircle, roles: ['Administrator', 'Panchayat Officer', 'Citizen', 'NGO/CSR Partner'] },
      ],
    },
  ];

  const SidebarContent = (
    <div className="w-64 bg-white border-r border-slate-200 flex flex-col h-full">
      <div className="h-16 px-4 border-b border-slate-200 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-civic-600 text-white flex items-center justify-center">
            <Shield className="w-4 h-4" />
          </div>
          <div>
            <div className="text-sm font-extrabold tracking-tight text-slate-900">{t.appTitle}</div>
            <div className="text-[10px] font-semibold text-slate-500">PAI Theme 8 Prototype</div>
          </div>
        </div>
        <button onClick={() => setMobileNav(false)} className="lg:hidden p-1 text-slate-500">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-3 border-b border-slate-200 bg-slate-50/70 space-y-2">
        <button
          onClick={() => {
            setMobileNav(false);
            setDemoOpen(true);
          }}
          className="w-full btn-primary text-xs py-2.5 flex items-center justify-center gap-1.5"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          {t.launchDemo}
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-4">
        {navGroups.map((grp) => {
          const visible = grp.items.filter((i) => i.roles.includes(role));
          if (!visible.length) return null;
          return (
            <div key={grp.title}>
              <div className="px-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {grp.title}
              </div>
              <div className="space-y-0.5">
                {visible.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.to === '/'}
                      onClick={() => setMobileNav(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                          isActive
                            ? 'bg-civic-600 text-white'
                            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                        }`
                      }
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </NavLink>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-200 text-[11px] text-slate-500">
        <div>Not a replacement for Meri Panchayat.</div>
        <div className="font-semibold text-slate-700 mt-0.5">Intelligence & Decision-Support Layer</div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <aside className="hidden lg:block shrink-0">{SidebarContent}</aside>

      {mobileNav && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-900/40" onClick={() => setMobileNav(false)} />
          <div className="relative z-10 h-full">{SidebarContent}</div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Governance Header */}
        <header className="bg-white border-b border-slate-200 px-4 lg:px-6 py-3 sticky top-0 z-30">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button onClick={() => setMobileNav(true)} className="lg:hidden p-1.5 rounded-lg border border-slate-200 text-slate-600">
                <Menu className="w-5 h-5" />
              </button>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-extrabold text-slate-900 text-sm sm:text-base">{t.appTitle}</span>
                  <span className="text-xs text-slate-500 hidden sm:inline">— {t.appSubtitle}</span>
                </div>
                <div className="text-[11px] text-slate-600 mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5">
                  <span>
                    Block: <strong>{currentPanchayat?.block || 'Kundrathur'}</strong>
                  </span>
                  <span>
                    District: <strong>{currentPanchayat?.district || 'Kancheepuram'}</strong>
                  </span>
                  <span>
                    State: <strong>{currentPanchayat?.state || 'Tamil Nadu'}</strong>
                  </span>
                  {currentPanchayat?.lgd_code && (
                    <span className="text-emerald-700 font-semibold">LGD: {currentPanchayat.lgd_code}</span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Panchayat Selector */}
              <div className="flex items-center gap-1">
                <select
                  aria-label="Select Panchayat"
                  value={selectedPanchayatId}
                  onChange={(e) => {
                    if (e.target.value === '__add__') {
                      setAddPanchayatOpen(true);
                    } else {
                      setSelectedPanchayatId(e.target.value);
                    }
                  }}
                  className="text-xs font-bold bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800"
                >
                  {panchayats.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                  <option value="__add__">+ Other Panchayat...</option>
                </select>
                <button
                  onClick={() => setAddPanchayatOpen(true)}
                  title="Add Another Panchayat"
                  className="p-1.5 rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Language Switcher */}
              <select
                aria-label="Language"
                value={lang}
                onChange={(e) => setLang(e.target.value)}
                className="text-xs font-semibold bg-white border border-slate-300 rounded-lg px-2 py-1.5 text-slate-700"
              >
                <option value="en">English</option>
                <option value="ta">தமிழ்</option>
                <option value="hi">हिन्दी</option>
              </select>

              {/* Role Selector */}
              <select
                aria-label="Role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="text-xs font-semibold bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-700"
              >
                <option value="Administrator">Administrator</option>
                <option value="Panchayat Officer">Panchayat Officer</option>
                <option value="Citizen">Citizen</option>
                <option value="NGO/CSR Partner">NGO/CSR Partner</option>
              </select>

              <button
                onClick={() => setServerModalOpen(true)}
                className="btn-secondary text-xs py-1.5 px-2.5 inline-flex items-center gap-1"
                title="Mobile Backend URL"
              >
                <Server className="w-3.5 h-3.5" />
                <span className="hidden xl:inline">Server</span>
              </button>

              <button
                onClick={handleResetDemo}
                className="btn-secondary text-xs py-1.5 px-2.5 inline-flex items-center gap-1"
                title="Reset Demo Database"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Reset</span>
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 pb-20 lg:pb-6 lg:p-6 max-w-[1600px] w-full mx-auto space-y-5">
          <HonestyBanner />

          {backendError && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
              <strong>Backend Connection Error:</strong> {backendError}. Ensure FastAPI is running on port 8000 (`uvicorn backend.main:app --host 0.0.0.0 --port 8000`).
            </div>
          )}

          <Outlet />
        </main>

        {/* Mobile Bottom Navigation Bar */}
        <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 grid grid-cols-5 text-[10px] font-semibold">
          {[
            { to: '/', label: 'Overview', icon: LayoutDashboard },
            { to: '/citizen', label: 'Report', icon: Users },
            { to: '/map', label: 'Map', icon: Map },
            { to: '/evidence', label: 'Verify', icon: ShieldCheck },
            { to: '/contacts', label: 'SOS', icon: Phone },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <NavLink
                key={tab.to}
                to={tab.to}
                end={tab.to === '/'}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center py-2 gap-0.5 ${
                    isActive ? 'text-civic-600 bg-civic-50/50' : 'text-slate-500'
                  }`
                }
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Toast Stack */}
      <div className="fixed top-20 right-4 z-[60] flex flex-col gap-2 max-w-sm w-full pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto px-4 py-3 rounded-xl border shadow-md text-xs font-semibold ${
              toast.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : toast.type === 'error'
                  ? 'bg-red-50 border-red-200 text-red-900'
                  : 'bg-civic-50 border-civic-200 text-civic-900'
            }`}
          >
            {toast.message}
          </div>
        ))}
      </div>

      <AddPanchayatModal />
      <GuidedDemoModal />
      <MobileServerModal open={serverModalOpen} onClose={() => setServerModalOpen(false)} />
    </div>
  );
}

