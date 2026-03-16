import { useState } from 'react';
import { 
  LayoutDashboard, 
  Palette, 
  Settings, 
  Menu, 
  X,
  Truck,
  LogOut,
  User as UserIcon,
  Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import SalesDashboard from './components/SalesDashboard';
import DesignerDashboard from './components/DesignerDashboard';
import OperationsDashboard from './components/OperationsDashboard';
import DispatcherDashboard from './components/DispatcherDashboard';
import Login from './components/Login';
import ErrorBoundary from './components/ErrorBoundary';
import { AuthProvider, useAuth } from './context/AuthContext';

type Tab = 'sales' | 'designer' | 'operations' | 'dispatcher';

function AppContent() {
  const { currentUser, loading, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('sales');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  if (!currentUser) {
    return <Login />;
  }

  const navItems = [
    { id: 'sales', label: 'المبيعات', icon: LayoutDashboard, roles: ['admin', 'sales'] },
    { id: 'designer', label: 'المصممين', icon: Palette, roles: ['admin', 'designer'] },
    { id: 'dispatcher', label: 'المجهز', icon: Truck, roles: ['admin', 'dispatcher'] },
    { id: 'operations', label: 'جميع الطلبات', icon: Settings, roles: ['admin', 'sales', 'dispatcher'] },
  ];

  // Filter nav items based on user role
  const filteredNavItems = navItems.filter(item => item.roles.includes(currentUser.role));

  const renderContent = () => {
    switch (activeTab) {
      case 'sales': return <SalesDashboard />;
      case 'designer': return <DesignerDashboard />;
      case 'dispatcher': return <DispatcherDashboard />;
      case 'operations': return <OperationsDashboard />;
      default: return <SalesDashboard />;
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'admin': return 'مدير النظام';
      case 'sales': return 'موظفة مبيعات';
      case 'designer': return 'مصمم';
      case 'dispatcher': return 'مجهز';
      default: return role;
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#F8FAFC]">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex w-72 flex-col bg-white border-l border-slate-200/60 shadow-[20px_0_40px_-15px_rgba(0,0,0,0.03)] z-20">
        <div className="p-8 flex flex-col h-full">
          <div className="flex items-center gap-4 mb-12 group cursor-pointer">
            <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-indigo-100 group-hover:scale-110 transition-transform duration-300 rotate-3">
              <Sparkles size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight leading-none">سوان</h2>
              <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-[0.2em]">Gallery</span>
            </div>
          </div>

          <nav className="space-y-2.5">
            {filteredNavItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as Tab)}
                className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-300 group ${
                  activeTab === item.id 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100 font-bold translate-x-1' 
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <item.icon size={22} className={activeTab === item.id ? 'text-white' : 'group-hover:scale-110 transition-transform'} />
                <span className="text-[15px]">{item.label}</span>
                {activeTab === item.id && (
                  <motion.div 
                    layoutId="activeTabIndicator"
                    className="mr-auto w-2 h-2 rounded-full bg-white/40"
                  />
                )}
              </button>
            ))}
          </nav>

          <div className="mt-auto pt-8">
            <div className="bg-slate-50 rounded-3xl p-6 border border-slate-100 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full -mr-12 -mt-12 group-hover:scale-150 transition-transform duration-700" />
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm border border-slate-100">
                  <UserIcon className="text-slate-400" size={20} />
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-0.5">المستخدم</p>
                  <p className="text-sm font-bold text-slate-800 truncate max-w-[120px]">{currentUser.displayName || currentUser.email}</p>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold px-2.5 py-1 bg-indigo-100 text-indigo-600 rounded-full">
                  {getRoleLabel(currentUser.role)}
                </span>
                <button 
                  onClick={logout}
                  className="p-2 text-slate-400 hover:text-rose-500 transition-colors"
                  title="تسجيل الخروج"
                >
                  <LogOut size={18} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="md:hidden bg-white/80 backdrop-blur-md border-b border-slate-100 p-5 flex items-center justify-between sticky top-0 z-30 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold shadow-lg shadow-indigo-100 rotate-3">
            <Sparkles size={20} />
          </div>
          <span className="font-black text-xl text-slate-900">سوان</span>
        </div>
        <button 
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2.5 bg-slate-50 rounded-xl text-slate-600"
        >
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </header>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40 md:hidden"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 bottom-0 w-80 bg-white z-50 md:hidden p-10 shadow-2xl flex flex-col"
            >
              <div className="flex items-center justify-between mb-12">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold shadow-lg shadow-indigo-100">
                    <Sparkles size={20} />
                  </div>
                  <span className="font-black text-xl text-slate-900">سوان غاليري</span>
                </div>
                <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 text-slate-400 bg-slate-50 rounded-lg"><X /></button>
              </div>
              <nav className="space-y-4">
                {filteredNavItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id as Tab);
                      setIsMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-4 px-6 py-5 rounded-2xl transition-all ${
                      activeTab === item.id 
                        ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-100 font-bold' 
                        : 'text-slate-500 bg-slate-50'
                    }`}
                  >
                    <item.icon size={24} />
                    <span className="text-lg">{item.label}</span>
                  </button>
                ))}
              </nav>

              <div className="mt-auto pt-10 border-t border-slate-100">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center">
                    <UserIcon className="text-slate-400" size={24} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">{currentUser.displayName || currentUser.email}</p>
                    <p className="text-xs text-slate-500">{getRoleLabel(currentUser.role)}</p>
                  </div>
                </div>
                <button 
                  onClick={logout}
                  className="w-full py-4 bg-rose-50 text-rose-600 font-bold rounded-2xl flex items-center justify-center gap-3"
                >
                  <LogOut size={20} />
                  تسجيل الخروج
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-4 md:p-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="max-w-7xl mx-auto"
          >
            {renderContent()}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ErrorBoundary>
  );
}
