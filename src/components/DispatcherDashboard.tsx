import React, { useState, useEffect } from 'react';
import { 
  Truck, 
  Package, 
  CheckCircle2, 
  Search,
  MapPin,
  Phone,
  Clock,
  Sparkles,
  Loader2,
  AlertCircle,
  ChevronRight,
  Hash,
  DollarSign
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Order } from '../types';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { collection, query, where, onSnapshot, doc, updateDoc } from 'firebase/firestore';

export default function DispatcherDashboard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isUpdating, setIsUpdating] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [trackingNumber, setTrackingNumber] = useState('');
  const [shippingCompany, setShippingCompany] = useState<'برايم' | 'الوسيط' | 'كية'>('برايم');

  useEffect(() => {
    const q = query(
      collection(db, 'orders'), 
      where('status', '==', 'تم التجهيز')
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

  const handleFinalize = async (orderId: string) => {
    if (!trackingNumber) return;
    
    setIsUpdating(orderId);
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        status: 'واصل',
        shippingOrderNumber: trackingNumber,
        shippingCompany: shippingCompany,
        updatedAt: new Date().toISOString()
      });
      setSelectedOrder(null);
      setTrackingNumber('');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
    } finally {
      setIsUpdating(null);
    }
  };

  const filteredOrders = orders.filter(o => 
    o.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    o.customerName.includes(searchTerm) ||
    o.customerPhone.includes(searchTerm)
  );

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <Loader2 className="animate-spin text-emerald-600" size={48} />
        <p className="text-slate-500 font-bold">جاري تحميل طلبات التجهيز...</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div className="relative">
          <div className="absolute -top-6 -right-6 w-20 h-20 bg-emerald-500/10 rounded-full blur-2xl" />
          <div className="flex items-center gap-4 mb-2">
            <div className="w-12 h-12 bg-emerald-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-emerald-100 rotate-3">
              <Truck size={28} />
            </div>
            <div>
              <h1 className="text-4xl font-black text-slate-900 tracking-tight">مركز التجهيز والشحن</h1>
              <p className="text-slate-500 font-medium">تغليف اللوحات الفنية وإرسالها إلى أصحابها</p>
            </div>
          </div>
        </div>

        <div className="relative w-full md:w-96 group">
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-emerald-500 transition-colors" size={20} />
          <input 
            type="text" 
            placeholder="بحث برقم الطلب، الاسم، أو الهاتف..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pr-12 pl-6 py-4 rounded-2xl border-2 border-slate-100 bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all font-bold shadow-sm"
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
            <Package className="text-slate-300" size={48} />
          </div>
          <h3 className="text-2xl font-black text-slate-800 mb-2">لا توجد لوحات جاهزة للتجهيز</h3>
          <p className="text-slate-500">بانتظار المصممين لإكمال إبداعاتهم!</p>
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
              <div className="absolute top-0 left-0 w-2 h-full bg-emerald-500" />
              
              <div className="flex justify-between items-start mb-6">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-2xl font-black text-slate-900">{order.orderNumber}</span>
                    <span className="text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest bg-emerald-100 text-emerald-600">
                      جاهز للتجهيز
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-400 text-xs font-bold">
                    <Clock size={14} />
                    {order.date}
                  </div>
                </div>
                <div className="bg-slate-50 p-3 rounded-2xl group-hover:bg-emerald-50 transition-colors">
                  <Package className="text-slate-400 group-hover:text-emerald-600" size={24} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="p-4 bg-slate-50/50 rounded-2xl border border-slate-50">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">الزبون</span>
                  <p className="font-bold text-slate-800 truncate">{order.customerName}</p>
                  <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                    <Phone size={10} /> {order.customerPhone}
                  </p>
                </div>
                <div className="p-4 bg-slate-50/50 rounded-2xl border border-slate-50">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">العنوان</span>
                  <p className="font-bold text-slate-800 truncate flex items-center gap-1">
                    <MapPin size={12} className="text-rose-500" /> {order.address}
                  </p>
                </div>
                <div className="p-4 bg-slate-50/50 rounded-2xl border border-slate-50">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">المواصفات</span>
                  <p className="font-bold text-slate-800">{order.canvasSizeDetails}</p>
                  <p className="text-xs text-slate-500">{order.canvasCount} لوحات - {order.frameType}</p>
                </div>
                <div className="p-4 bg-slate-50/50 rounded-2xl border border-slate-50">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">المصمم</span>
                  <p className="font-bold text-indigo-600">{order.designerName || 'غير محدد'}</p>
                </div>
              </div>

              <div className="bg-emerald-50/50 rounded-2xl p-4 mb-8 flex items-center justify-between border border-emerald-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center text-emerald-600">
                    <DollarSign size={20} />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-emerald-600/60 uppercase tracking-widest">المبلغ المتبقي</p>
                    <p className="text-lg font-black text-emerald-700">{(order.totalPrice - order.downPayment).toLocaleString()} د.ع</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">السعر الكلي</p>
                  <p className="text-sm font-bold text-slate-600">{order.totalPrice.toLocaleString()} د.ع</p>
                </div>
              </div>

              <button 
                onClick={() => setSelectedOrder(order)}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black py-5 rounded-2xl shadow-xl shadow-emerald-100 transition-all flex items-center justify-center gap-3 group/btn"
              >
                تثبيت التجهيز والشحن
                <ChevronRight size={20} className="rotate-180 group-hover:-translate-x-1 transition-transform" />
              </button>
            </motion.div>
          ))}
        </div>
      )}

      {/* Finalize Modal */}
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
              <div className="absolute top-0 left-0 w-full h-2 bg-emerald-600" />
              
              <div className="flex items-center gap-4 mb-8">
                <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 shadow-inner">
                  <Truck size={28} />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-slate-900">تفاصيل الشحن</h2>
                  <p className="text-slate-500 font-medium">إدخال معلومات التتبع للطلب {selectedOrder.orderNumber}</p>
                </div>
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest mr-2">شركة التوصيل</label>
                  <div className="grid grid-cols-3 gap-3">
                    {['برايم', 'الوسيط', 'كية'].map((company) => (
                      <button
                        key={company}
                        onClick={() => setShippingCompany(company as any)}
                        className={`py-3 rounded-2xl border-2 text-sm font-bold transition-all ${
                          shippingCompany === company
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-lg shadow-emerald-100'
                            : 'bg-white text-slate-500 border-slate-100 hover:border-emerald-200'
                        }`}
                      >
                        {company}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest mr-2 flex items-center gap-1">
                    <Hash size={12} /> رقم التتبع / البوليصة
                  </label>
                  <input 
                    type="text" 
                    value={trackingNumber}
                    onChange={(e) => setTrackingNumber(e.target.value)}
                    className="w-full px-6 py-4 rounded-2xl border-2 border-emerald-50 bg-slate-50/50 focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all font-bold"
                    placeholder="مثلاً: EXP-123456"
                    autoFocus
                  />
                </div>

                <div className="bg-emerald-50 rounded-2xl p-4 flex gap-3 mb-4">
                  <AlertCircle className="text-emerald-500 shrink-0" size={20} />
                  <p className="text-xs text-emerald-700 font-bold leading-relaxed">
                    سيتم إرسال رسالة للزبون برقم التتبع فور الحفظ، وسيتحول الطلب إلى حالة "واصل".
                  </p>
                </div>

                <div className="flex gap-4 pt-4">
                  <button 
                    onClick={() => handleFinalize(selectedOrder.id)}
                    disabled={!trackingNumber || !!isUpdating}
                    className="flex-1 bg-slate-900 hover:bg-slate-800 text-white font-black py-5 rounded-2xl shadow-xl shadow-slate-200 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                  >
                    {isUpdating ? <Loader2 className="animate-spin" /> : <CheckCircle2 size={24} />}
                    تأكيد الشحن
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
