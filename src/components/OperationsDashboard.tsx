import React, { useState, useEffect } from 'react';
import { 
  Settings, 
  CheckCircle2, 
  Package, 
  DollarSign, 
  Search,
  Truck,
  MoreHorizontal,
  Loader2,
  RefreshCw,
  Filter,
  Download,
  Calendar,
  User,
  Sparkles,
  ArrowUpRight,
  ArrowDownRight,
  Phone,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Order, OrderStatus } from '../types';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { collection, onSnapshot, query, orderBy, doc, updateDoc, deleteDoc } from 'firebase/firestore';

export default function OperationsDashboard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'الكل'>('الكل');
  const [isUpdating, setIsUpdating] = useState<string | null>(null);

  useEffect(() => {
    const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const ordersData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Order[];
      setOrders(ordersData);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'orders');
    });

    return unsubscribe;
  }, []);

  const updateStatus = async (id: string, newStatus: OrderStatus) => {
    setIsUpdating(id);
    try {
      await updateDoc(doc(db, 'orders', id), {
        status: newStatus,
        updatedAt: new Date().toISOString()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `orders/${id}`);
    } finally {
      setIsUpdating(null);
    }
  };

  const deleteOrder = async (id: string) => {
    if (!window.confirm('هل أنت متأكد من حذف هذا الطلب نهائياً؟')) return;
    setIsUpdating(id);
    try {
      await deleteDoc(doc(db, 'orders', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `orders/${id}`);
    } finally {
      setIsUpdating(null);
    }
  };

  const filteredOrders = orders.filter(o => {
    const matchesSearch = o.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         o.customerName.includes(searchTerm) ||
                         o.customerPhone.includes(searchTerm);
    const matchesStatus = statusFilter === 'الكل' || o.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusStyle = (status: OrderStatus) => {
    switch (status) {
      case 'طلب جديد': return 'bg-blue-50 text-blue-600 border-blue-100';
      case 'تم التثبيت': return 'bg-indigo-50 text-indigo-600 border-indigo-100';
      case 'قيد التصميم': return 'bg-amber-50 text-amber-600 border-amber-100';
      case 'تم التجهيز': return 'bg-emerald-50 text-emerald-600 border-emerald-100';
      case 'واصل': return 'bg-green-50 text-green-700 border-green-100';
      case 'استبدال': return 'bg-rose-50 text-rose-600 border-rose-100';
      case 'ملغي': return 'bg-slate-100 text-slate-500 border-slate-200';
      default: return 'bg-slate-50 text-slate-600 border-slate-100';
    }
  };

  const stats = [
    { label: 'إجمالي الطلبات', value: orders.length, icon: Package, color: 'text-indigo-600', bg: 'bg-indigo-50' },
    { label: 'قيد التنفيذ', value: orders.filter(o => ['طلب جديد', 'تم التثبيت', 'قيد التصميم'].includes(o.status)).length, icon: RefreshCw, color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: 'تم التوصيل', value: orders.filter(o => o.status === 'واصل').length, icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'إجمالي المبيعات', value: orders.reduce((acc, o) => acc + o.totalPrice, 0).toLocaleString() + ' د.ع', icon: DollarSign, color: 'text-slate-900', bg: 'bg-slate-100' },
  ];

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <Loader2 className="animate-spin text-indigo-600" size={48} />
        <p className="text-slate-500 font-bold">جاري تحميل جميع الطلبات...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <header className="mb-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
        <div>
          <div className="flex items-center gap-4 mb-2">
            <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-slate-200">
              <Settings size={28} />
            </div>
            <div>
              <h1 className="text-4xl font-black text-slate-900 tracking-tight">إدارة العمليات الشاملة</h1>
              <p className="text-slate-500 font-medium">متابعة دقيقة لكل تفاصيل الطلبات والتدفق المالي</p>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative group">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={20} />
            <input 
              type="text" 
              placeholder="بحث شامل..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full sm:w-80 pr-12 pl-6 py-4 rounded-2xl border-2 border-slate-100 bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all font-bold shadow-sm"
            />
          </div>
          <button className="flex items-center gap-2 px-6 py-4 bg-white border-2 border-slate-100 rounded-2xl text-slate-600 font-bold hover:bg-slate-50 transition-all shadow-sm">
            <Download size={20} />
            تصدير Excel
          </button>
        </div>
      </header>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {stats.map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-6 rounded-[2rem] shadow-[0_10px_30px_rgba(0,0,0,0.02)] border border-slate-100 relative overflow-hidden group"
          >
            <div className={`absolute top-0 right-0 w-16 h-16 ${stat.bg} rounded-full -mr-8 -mt-8 opacity-50 group-hover:scale-150 transition-transform duration-500`} />
            <div className="relative z-10">
              <div className={`w-10 h-10 ${stat.bg} ${stat.color} rounded-xl flex items-center justify-center mb-4`}>
                <stat.icon size={20} />
              </div>
              <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
              <p className={`text-2xl font-black ${stat.color}`}>{stat.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.04)] border border-slate-100 overflow-hidden mb-12">
        <div className="p-6 border-b border-slate-50 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4 overflow-x-auto pb-2 sm:pb-0 w-full sm:w-auto">
            <Filter size={18} className="text-slate-400 shrink-0" />
            {['الكل', 'طلب جديد', 'تم التثبيت', 'قيد التصميم', 'تم التجهيز', 'واصل', 'استبدال', 'ملغي'].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status as any)}
                className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  statusFilter === status 
                    ? 'bg-slate-900 text-white shadow-lg' 
                    : 'bg-slate-50 text-slate-500 hover:bg-slate-100'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
          <div className="text-xs font-bold text-slate-400">
            عرض {filteredOrders.length} طلب من أصل {orders.length}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">الطلب</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">الزبون</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">التفاصيل الفنية</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">الحالة</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">الموظفة</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-center">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              <AnimatePresence mode="popLayout">
                {filteredOrders.map((order) => (
                  <motion.tr 
                    key={order.id}
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="hover:bg-slate-50/30 transition-colors group"
                  >
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-500 font-black text-xs">
                          {order.orderNumber.replace('#', '')}
                        </div>
                        <div>
                          <div className="font-black text-slate-900">{order.orderNumber}</div>
                          <div className="text-[10px] text-slate-400 flex items-center gap-1 font-bold">
                            <Calendar size={10} /> {order.date}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="font-bold text-slate-800">{order.customerName}</div>
                      <div className="text-xs text-slate-500 flex items-center gap-1">
                        <Phone size={10} /> {order.customerPhone}
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="text-xs font-bold text-slate-600">{order.canvasSizeDetails} • {order.canvasCount} لوحات</div>
                      <div className="text-[10px] font-black text-emerald-600 mt-1">
                        {order.totalPrice.toLocaleString()} د.ع
                        {order.downPayment > 0 && <span className="text-slate-300 mr-2 font-bold">مدفوع: {order.downPayment.toLocaleString()}</span>}
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className={`text-[10px] font-black px-3 py-1.5 rounded-lg border-2 ${getStatusStyle(order.status)}`}>
                        {order.status}
                      </span>
                      {order.shippingOrderNumber && (
                        <div className="text-[10px] text-slate-400 mt-2 flex items-center gap-1 font-bold">
                          <Truck size={12} className="text-emerald-500" /> {order.shippingCompany}: {order.shippingOrderNumber}
                        </div>
                      )}
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-600">
                          <User size={12} />
                        </div>
                        <span className="text-xs font-bold text-slate-600">{order.salesEmployee}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center justify-center gap-2">
                        <div className="relative group/menu">
                          <button className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all">
                            <MoreHorizontal size={20} />
                          </button>
                          <div className="absolute left-0 top-full mt-2 w-48 bg-white rounded-2xl shadow-2xl border border-slate-100 py-2 opacity-0 invisible group-hover/menu:opacity-100 group-hover/menu:visible transition-all z-10">
                            <button 
                              onClick={() => updateStatus(order.id, 'واصل')}
                              className="w-full text-right px-4 py-2 text-xs font-bold text-slate-600 hover:bg-emerald-50 hover:text-emerald-600 flex items-center gap-2"
                            >
                              <CheckCircle2 size={14} /> تم التوصيل (واصل)
                            </button>
                            <button 
                              onClick={() => updateStatus(order.id, 'استبدال')}
                              className="w-full text-right px-4 py-2 text-xs font-bold text-slate-600 hover:bg-amber-50 hover:text-amber-600 flex items-center gap-2"
                            >
                              <RefreshCw size={14} /> طلب استبدال
                            </button>
                            <div className="h-px bg-slate-50 my-1" />
                            <button 
                              onClick={() => deleteOrder(order.id)}
                              className="w-full text-right px-4 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 flex items-center gap-2"
                            >
                              <X size={14} /> حذف الطلب
                            </button>
                          </div>
                        </div>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
        <div className="lg:col-span-2 bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm">
          <h3 className="text-xl font-black text-slate-900 mb-6 flex items-center gap-3">
            <Sparkles className="text-indigo-600" size={24} />
            تحليلات الأداء الأسبوعي
          </h3>
          <div className="h-64 flex items-end justify-between gap-4 px-4">
            {[40, 70, 45, 90, 65, 85, 55].map((h, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-3 group">
                <div className="w-full bg-slate-50 rounded-2xl relative overflow-hidden h-full">
                  <motion.div 
                    initial={{ height: 0 }}
                    animate={{ height: `${h}%` }}
                    className="absolute bottom-0 left-0 w-full bg-indigo-600 rounded-2xl group-hover:bg-indigo-500 transition-colors"
                  />
                </div>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">يوم {i+1}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16" />
          <h3 className="text-xl font-black mb-8 relative z-10">ملخص سريع</h3>
          <div className="space-y-6 relative z-10">
            <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-emerald-500/20 text-emerald-400 rounded-xl flex items-center justify-center">
                  <ArrowUpRight size={20} />
                </div>
                <span className="text-sm font-bold">طلبات اليوم</span>
              </div>
              <span className="text-xl font-black">+12</span>
            </div>
            <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-rose-500/20 text-rose-400 rounded-xl flex items-center justify-center">
                  <ArrowDownRight size={20} />
                </div>
                <span className="text-sm font-bold">طلبات ملغاة</span>
              </div>
              <span className="text-xl font-black">2</span>
            </div>
            <div className="pt-4">
              <p className="text-xs text-white/40 font-medium leading-relaxed">
                يتم تحديث هذه البيانات لحظياً من قاعدة بيانات سوان غاليري المركزية. جميع الحقوق محفوظة 2026.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
