import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { ToastContainer } from './components/Toast';
import { Login } from './components/Login';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { Students } from './components/Students';
import { Fees } from './components/Fees';
import { Teachers } from './components/Teachers';
import { Batches } from './components/Batches';
import { Messaging } from './components/Messaging';
import { Reports } from './components/Reports';
import { RefreshCw, Play, Loader2 } from 'lucide-react';

const DashboardShell = () => {
  const { activeTab, refreshAllData, loading, isDemoMode } = useApp();

  // Render active module
  const renderActiveModule = () => {
    switch (activeTab) {
      case 'Dashboard':
        return <Dashboard />;
      case 'Students':
        return <Students />;
      case 'Fees':
        return <Fees />;
      case 'Teachers':
        return <Teachers />;
      case 'Batches':
        return <Batches />;
      case 'Messaging':
        return <Messaging />;
      case 'Reports':
        return <Reports />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans antialiased text-slate-800">
      {/* Sleek Sidebar Navigation */}
      <Sidebar />

      {/* Main Panel Content Area */}
      <div className="flex-1 flex flex-col lg:pl-64 min-w-0">
        {/* Top Header Navbar */}
        <header className="bg-white border-b border-slate-100 px-6 py-4 sticky top-0 z-30 flex items-center justify-between shadow-sm">
          {/* Active Tab Page Title */}
          <div className="flex items-center gap-3">
            <span className="lg:hidden w-10 shrink-0 h-1" /> {/* Spacer to offset mobile menu btn */}
            <h2 className="text-lg font-extrabold text-slate-800 tracking-tight capitalize">
              {activeTab} Module
            </h2>
          </div>

          {/* Controls Right */}
          <div className="flex items-center gap-4">
            {isDemoMode && (
              <span className="hidden md:inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/10 border border-amber-500/20 text-amber-600 text-xs font-semibold rounded-full select-none animate-pulse">
                <Play className="w-3 h-3 fill-amber-500 shrink-0" />
                Demo Offline Database Active
              </span>
            )}

            {/* Manual Sync Database Button */}
            <button
              onClick={refreshAllData}
              disabled={loading}
              className="p-2 text-slate-400 hover:text-indigo-600 rounded-xl hover:bg-slate-50 border border-slate-100 transition-all flex items-center gap-1.5 font-semibold text-xs disabled:opacity-50"
              title="Sync Database"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
              ) : (
                <RefreshCw className="w-4 h-4" />
              )}
              <span className="hidden sm:inline">Sync DB</span>
            </button>
          </div>
        </header>

        {/* Inner Main Scrollable Content Wrapper */}
        <main className="flex-1 p-6 lg:p-8 max-w-[1400px] w-full mx-auto pb-24">
          {renderActiveModule()}
        </main>
      </div>

      {/* Sliding Toasts Container Layer */}
      <ToastContainer />
    </div>
  );
};

const AppContent = () => {
  const { session, loading } = useApp();

  if (loading && !session) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center font-sans">
        <div className="flex flex-col items-center gap-3 text-slate-300">
          <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
          <span className="text-sm font-semibold tracking-wide uppercase">Initializing Rize Academy...</span>
        </div>
      </div>
    );
  }

  // Auth gate
  if (!session) {
    return (
      <>
        <Login />
        <ToastContainer />
      </>
    );
  }

  return <DashboardShell />;
};

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
