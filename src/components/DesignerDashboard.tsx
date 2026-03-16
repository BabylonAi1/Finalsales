import React, { useState, useEffect } from 'react';
import { 
  Palette, 
  Clock, 
  CheckCircle2, 
  ExternalLink, 
  Search,
  User,
  Sparkles,
  Loader2,
  AlertCircle,
  ChevronRight,
  Image as ImageIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Order, OrderStatus } from '../types';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { collection, query, where, onSnapshot, doc, updateDoc } from 'firebase/firestore';

export default function DesignerDashboard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isUpdating, setIsUpdating] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [designerName, setDesignerName] = useState('');
  const [customDesigner, setCustomDesigner] = useState('');
  const [showCustomInput, setShowCustomInput] = useState(false);

  const designers = ['حيدر', 'عذراء', 'زينة', 'حيدر هيثم', 'جود'];

  useEffect(() => {
    const q = query(
      collection(db, 'orders'), 
      where('status', 'in', ['تم التثبيت', 'قيد التصميم'])
    );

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

  const confirmClaim = async (orderId: string) => {
    const finalDesigner = showCustomInput ? customDesigner : designerName;
    if (!finalDesigner) return;

    setIsUpdating(orderId);
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        status: 'قيد التصميم',
        designerName: finalDesigner,
        updatedAt: new Date().toISOString()
      });
      setSelectedOrder(null);
      setDesignerName('');
      setCustomDesigner('');
      setShowCustomInput(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
    } finally {
      setIsUpdating(null);
    }
  };

  const finalizeDesign = async (orderId: string) => {
    setIsUpdating(orderId);
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        status: 'تم التجهيز',
        updatedAt: new Date().toISOString()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
    } finally {
      setIsUpdating(null);
    }
  };

  const filteredOrders = orders.filter(o => 
    o.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    o.customerName.includes(searchTerm)
  );

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <Loader2 className="animate-spin text-indigo-600" size={48} />
        <p className="text-slate-500 font-bold">جاري تحميل طلبات التصميم...</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div className="relative">
          <div className="absolute -top-6 -right-6 w-20 h-20 bg-indigo-500/10 rounded-full blur-2xl" />
          <div className="flex items-center gap-4 mb-2">
            <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-indigo-100 -rotate-3">
              <Palette size={28} />
            </div>
            <div>
              <h1 className="text-4xl font-black text-slate-900 tracking-tight">مرسم المصممين</h1>
              <p className="text-slate-500 font-medium">حوّل خيال الزبائن إلى لوحات فنية ملموسة</p>
            </div>
          </div>
        </div>

        <div className="relative w-full md:w-96 group">
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={20} />
          <input 
            type="text" 
            placeholder="بحث برقم الطلب أو اسم الزبون..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pr-12 pl-6 py-4 rounded-2xl border-2 border-slate-100 bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all font-bold shadow-sm"
          />
        </div>
      </header>

      {filteredOrders.length === 0 ? (
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-[2.5rem] p-20 text-center border-2 border-dashed border-slate-100"
        >
          <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <Sparkles className="text-slate-300" size={48} />
          </div>
          <h3 className="text-2xl font-black text-slate-800 mb-2">لا توجد طلبات حالياً</h3>
          <p className="text-slate-500">استمتع باستراحة قصيرة، سنخطرك فور وصول طلب جديد!</p>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {filteredOrders.map((order) => (
            <motion.div 
              key={order.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.04)] border border-slate-100 p-8 hover:shadow-[0_30px_60px_rgba(0,0,0,0.08)] transition-all group relative overflow-hidden"
            >
              <div className={`absolute top-0 left-0 w-2 h-full ${order.status === 'قيد التصميم' ? 'bg-amber-500' : 'bg-indigo-500'}`} />
              
              <div className="flex justify-between items-start mb-6">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-2xl font-black text-slate-900">{order.orderNumber}</span>
                    <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest ${
                      order.status === 'قيد التصميم' ? 'bg-amber-100 text-amber-600' : 'bg-indigo-100 text-indigo-600'
                    }`}>
                      {order.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-400 text-xs font-bold">
                    <Clock size={14} />
                    {order.date}
                  </div>
                </div>
                <div className="bg-slate-50 p-3 rounded-2xl group-hover:bg-indigo-50 transition-colors">
                  <User className="text-slate-400 group-hover:text-indigo-600" size={24} />
                </div>
              </div>

              <div className="space-y-4 mb-8">
                <div className="flex items-center justify-between p-4 bg-slate-50/50 rounded-2xl border border-slate-50">
                  <span className="text-xs font-black text-slate-400 uppercase tracking-widest">الزبون</span>
                  <span className="font-bold text-slate-800">{order.customerName}</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-slate-50/50 rounded-2xl border border-slate-50">
                  <span className="text-xs font-black text-slate-400 uppercase tracking-widest">المواصفات</span>
                  <span className="font-bold text-slate-800">{order.canvasSizeDetails} - {order.canvasCount} لوحات</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-slate-50/50 rounded-2xl border border-slate-50">
                  <span className="text-xs font-black text-slate-400 uppercase tracking-widest">الموظفة</span>
                  <span className="font-bold text-indigo-600">{order.salesEmployee}</span>
                </div>
              </div>

              <div className="flex gap-3">
                {order.status === 'تم التثبيت' ? (
                  <button 
                    onClick={() => setSelectedOrder(order)}
                    className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-black py-4 rounded-2xl shadow-lg shadow-indigo-100 transition-all flex items-center justify-center gap-2"
                  >
                    استلام الطلب
                    <ChevronRight size={20} className="rotate-180" />
                  </button>
                ) : (
                  <button 
                    onClick={() => finalizeDesign(order.id)}
                    disabled={isUpdating === order.id}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-black py-4 rounded-2xl shadow-lg shadow-emerald-100 transition-all flex items-center justify-center gap-2"
                  >
                    {isUpdating === order.id ? <Loader2 className="animate-spin" /> : <CheckCircle2 size={20} />}
                    تم إنجاز التصميم
                  </button>
                )}
                
                {order.instagramLink && (
                  <a 
                    href={order.instagramLink} 
                    target="_blank" 
                    rel="noreferrer"
                    className="p-4 bg-slate-100 text-slate-600 rounded-2xl hover:bg-indigo-50 hover:text-indigo-600 transition-all"
                  >
                    <ExternalLink size={20} />
                  </a>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Designer Selection Modal */}
      <AnimatePresence>
        {selectedOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedOrder(null)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative bg-white rounded-[3rem] shadow-2xl w-full max-w-lg p-10 overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-2 bg-indigo-600" />
              
              <div className="flex items-center gap-4 mb-8">
                <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 shadow-inner">
                  <User size={28} />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-slate-900">من سيستلم الطلب؟</h2>
                  <p className="text-slate-500 font-medium">اختيار المصمم المسؤول عن الطلب {selectedOrder.orderNumber}</p>
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex flex-wrap gap-3">
                  {designers.map(name => (
                    <button
                      key={name}
                      onClick={() => {
                        setDesignerName(name);
                        setShowCustomInput(false);
                      }}
                      className={`px-6 py-3 rounded-2xl border-2 text-sm font-bold transition-all duration-300 ${
                        designerName === name && !showCustomInput
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-xl shadow-indigo-100 scale-105'
                          : 'bg-white text-slate-500 border-slate-100 hover:border-indigo-200 hover:bg-slate-50'
                      }`}
                    >
                      {name}
                    </button>
                  ))}
                  <button
                    onClick={() => {
                      setShowCustomInput(true);
                      setDesignerName('');
                    }}
                    className={`px-6 py-3 rounded-2xl border-2 text-sm font-bold transition-all duration-300 ${
                      showCustomInput
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-xl shadow-indigo-100 scale-105'
                        : 'bg-white text-slate-500 border-slate-100 hover:border-indigo-200 hover:bg-slate-50'
                    }`}
                  >
                    اسم آخر...
                  </button>
                </div>

                <AnimatePresence>
                  {showCustomInput && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <input
                        type="text"
                        value={customDesigner}
                        onChange={(e) => setCustomDesigner(e.target.value)}
                        className="w-full px-6 py-4 rounded-2xl border-2 border-indigo-100 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all font-bold"
                        placeholder="أدخل اسم المصمم يدوياً..."
                        autoFocus
                      />
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="bg-amber-50 rounded-2xl p-4 flex gap-3 mb-4">
                  <AlertCircle className="text-amber-500 shrink-0" size={20} />
                  <p className="text-xs text-amber-700 font-bold leading-relaxed">
                    بمجرد الاستلام، سيتحول الطلب إلى حالة "قيد التصميم" وسيظهر اسمك في لوحة المتابعة.
                  </p>
                </div>

                <div className="flex gap-4 pt-4">
                  <button 
                    onClick={() => confirmClaim(selectedOrder.id)}
                    disabled={(!designerName && !customDesigner) || !!isUpdating}
                    className="flex-1 bg-slate-900 hover:bg-slate-800 text-white font-black py-5 rounded-2xl shadow-xl shadow-slate-200 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                  >
                    {isUpdating ? <Loader2 className="animate-spin" /> : <CheckCircle2 size={24} />}
                    تأكيد الاستلام
                  </button>
                  <button 
                    onClick={() => setSelectedOrder(null)}
                    className="px-8 py-5 rounded-2xl border-2 border-slate-100 text-slate-500 font-bold hover:bg-slate-50 transition-all"
                  >
                    إلغاء
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
