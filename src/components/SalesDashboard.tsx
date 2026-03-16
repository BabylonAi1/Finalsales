import React, { useState } from 'react';
import { 
  Plus, 
  Sparkles, 
  Upload, 
  Send, 
  Image as ImageIcon, 
  X,
  Loader2,
  Instagram,
  Phone,
  MapPin,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Order } from '../types';
import { scanOrderScreenshot } from '../services/geminiService';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

// n8n Webhook URLs (Optional, keeping for compatibility)
const N8N_CREATE_ORDER_WEBHOOK = "https://your-n8n-instance.com/webhook/create-order";

export default function SalesDashboard() {
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [images, setImages] = useState<string[]>([]);
  const [files, setFiles] = useState<{name: string, url: string}[]>([]);
  const [formData, setFormData] = useState<Partial<Order>>({
    date: new Date().toISOString().split('T')[0],
    status: 'طلب جديد',
    salesEmployee: '',
    downPayment: 0
  });
  const [customEmployee, setCustomEmployee] = useState('');
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [successMessage, setSuccessMessage] = useState(false);

  const employees = ['سالي', 'براءه', 'نبأ', 'مريم', 'ليان', 'شيرين', 'طلبات عامة'];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({ 
      ...prev, 
      [name]: type === 'number' ? Number(value) : value 
    }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      Array.from(files).forEach((file: File) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setImages(prev => [...prev, reader.result as string]);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFiles = e.target.files;
    if (uploadedFiles) {
      Array.from(uploadedFiles).forEach((file: File) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setFiles(prev => [...prev, { name: file.name, url: reader.result as string }]);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleMagicAutofill = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsAiLoading(true);
    
    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        const data = await scanOrderScreenshot(base64);
        setFormData(prev => ({
          ...prev,
          ...data
        }));
        setIsAiLoading(false);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error("AI Scan failed", error);
      setIsAiLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.salesEmployee && !customEmployee) return;
    
    setIsSubmitting(true);

    const finalEmployee = showCustomInput ? customEmployee : formData.salesEmployee;
    const orderData = {
      ...formData,
      salesEmployee: finalEmployee,
      images,
      files,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      serverCreatedAt: serverTimestamp()
    };

    try {
      // 1. Save to Firestore
      await addDoc(collection(db, 'orders'), orderData);

      // 2. Optional: Send to n8n
      try {
        await fetch(N8N_CREATE_ORDER_WEBHOOK, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(orderData)
        });
      } catch (n8nError) {
        console.warn("n8n webhook failed, but Firestore saved successfully", n8nError);
      }
      
      setSuccessMessage(true);
      setTimeout(() => setSuccessMessage(false), 5000);

      setFormData({
        date: new Date().toISOString().split('T')[0],
        status: 'طلب جديد',
        salesEmployee: '',
        downPayment: 0
      });
      setCustomEmployee('');
      setShowCustomInput(false);
      setImages([]);
      setFiles([]);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'orders');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <header className="mb-12 relative">
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl" />
        <div className="flex items-center gap-4 mb-2">
          <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-indigo-100 rotate-6">
            <Plus size={28} />
          </div>
          <div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight">إضافة طلب جديد</h1>
            <p className="text-slate-500 font-medium">أدخلي تفاصيل اللوحة الفنية بكل دقة وإبداع</p>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 space-y-8">
          <form onSubmit={handleSubmit} className="bg-white rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.04)] border border-slate-100 p-10 space-y-10 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-500" />
            
            <section className="space-y-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
                  <Sparkles size={18} />
                </div>
                <h3 className="text-lg font-bold text-slate-800">معلومات الموظفة</h3>
              </div>
              
              <div className="grid grid-cols-1 gap-4">
                <div className="flex flex-wrap gap-3">
                  {employees.map(emp => (
                    <button
                      key={emp}
                      type="button"
                      onClick={() => {
                        setFormData(prev => ({ ...prev, salesEmployee: emp }));
                        setShowCustomInput(false);
                      }}
                      className={`px-6 py-3 rounded-2xl border-2 text-sm font-bold transition-all duration-300 ${
                        formData.salesEmployee === emp && !showCustomInput
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-100 scale-105'
                          : 'bg-white text-slate-500 border-slate-100 hover:border-indigo-200 hover:bg-slate-50'
                      }`}
                    >
                      {emp}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      setShowCustomInput(true);
                      setFormData(prev => ({ ...prev, salesEmployee: '' }));
                    }}
                    className={`px-6 py-3 rounded-2xl border-2 text-sm font-bold transition-all duration-300 ${
                      showCustomInput
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-100 scale-105'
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
                        value={customEmployee}
                        onChange={(e) => setCustomEmployee(e.target.value)}
                        className="w-full px-6 py-4 rounded-2xl border-2 border-indigo-100 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all placeholder:text-slate-300 font-bold"
                        placeholder="أدخلي اسمكِ هنا..."
                        autoFocus
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </section>

            <section className="space-y-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600">
                  <Plus size={18} />
                </div>
                <h3 className="text-lg font-bold text-slate-800">تفاصيل الزبون والطلب</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest mr-2">رقم الطلب (سوان)</label>
                  <input 
                    type="text" name="orderNumber" value={formData.orderNumber || ''} onChange={handleInputChange}
                    className="w-full px-6 py-4 rounded-2xl border-2 border-slate-50 bg-slate-50/50 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all font-bold"
                    placeholder="#5331" required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest mr-2">اسم الزبون</label>
                  <input 
                    type="text" name="customerName" value={formData.customerName || ''} onChange={handleInputChange}
                    className="w-full px-6 py-4 rounded-2xl border-2 border-slate-50 bg-slate-50/50 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all font-bold"
                    placeholder="الاسم الكامل" required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest mr-2 flex items-center gap-1">
                    <Phone size={12} /> رقم الهاتف
                  </label>
                  <input 
                    type="tel" name="customerPhone" value={formData.customerPhone || ''} onChange={handleInputChange}
                    className="w-full px-6 py-4 rounded-2xl border-2 border-slate-50 bg-slate-50/50 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all font-bold"
                    placeholder="07xxxxxxxx" required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest mr-2 flex items-center gap-1">
                    <Instagram size={12} /> حساب الانستكرام
                  </label>
                  <input 
                    type="url" name="instagramLink" value={formData.instagramLink || ''} onChange={handleInputChange}
                    className="w-full px-6 py-4 rounded-2xl border-2 border-slate-50 bg-slate-50/50 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all font-bold"
                    placeholder="https://instagram.com/..."
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest mr-2 flex items-center gap-1">
                  <MapPin size={12} /> عنوان التوصيل
                </label>
                <input 
                  type="text" name="address" value={formData.address || ''} onChange={handleInputChange}
                  className="w-full px-6 py-4 rounded-2xl border-2 border-slate-50 bg-slate-50/50 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all font-bold"
                  placeholder="المحافظة - المنطقة - أقرب نقطة دالة" required
                />
              </div>
            </section>

            <section className="space-y-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600">
                  <ImageIcon size={18} />
                </div>
                <h3 className="text-lg font-bold text-slate-800">المواصفات الفنية</h3>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div className="col-span-2 space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest mr-2">قياس اللوحات</label>
                  <input 
                    type="text" name="canvasSizeDetails" value={formData.canvasSizeDetails || ''} onChange={handleInputChange}
                    className="w-full px-6 py-4 rounded-2xl border-2 border-slate-50 bg-slate-50/50 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all font-bold"
                    placeholder="مثلاً 60x90"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest mr-2">العدد</label>
                  <input 
                    type="text" name="canvasCount" value={formData.canvasCount || ''} onChange={handleInputChange}
                    className="w-full px-6 py-4 rounded-2xl border-2 border-slate-50 bg-slate-50/50 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all font-bold text-center"
                    placeholder="1"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest mr-2">الإطار</label>
                  <input 
                    type="text" name="frameType" value={formData.frameType || ''} onChange={handleInputChange}
                    className="w-full px-6 py-4 rounded-2xl border-2 border-slate-50 bg-slate-50/50 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all font-bold"
                    placeholder="J3, A2..."
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest mr-2">السعر الكامل</label>
                  <div className="relative">
                    <input 
                      type="number" name="totalPrice" value={formData.totalPrice || ''} onChange={handleInputChange}
                      className="w-full px-6 py-4 rounded-2xl border-2 border-slate-50 bg-slate-50/50 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all font-bold"
                    />
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">د.ع</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest mr-2">العربون</label>
                  <div className="relative">
                    <input 
                      type="number" name="downPayment" value={formData.downPayment || ''} onChange={handleInputChange}
                      className="w-full px-6 py-4 rounded-2xl border-2 border-slate-50 bg-slate-50/50 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all font-bold"
                    />
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">د.ع</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest mr-2">موعد التوصيل</label>
                  <input 
                    type="date" name="deliveryDate" value={formData.deliveryDate || ''} onChange={handleInputChange}
                    className="w-full px-6 py-4 rounded-2xl border-2 border-slate-50 bg-slate-50/50 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all font-bold"
                  />
                </div>
              </div>
            </section>

            <div className="pt-6">
              <button 
                type="submit" disabled={isSubmitting}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-black py-6 rounded-[2rem] shadow-2xl shadow-slate-200 transition-all flex items-center justify-center gap-4 disabled:opacity-50 group"
              >
                {isSubmitting ? <Loader2 className="animate-spin" /> : <Send size={24} className="group-hover:translate-x-1 transition-transform" />}
                تثبيت وإرسال الطلب
              </button>
            </div>
          </form>

          <AnimatePresence>
            {successMessage && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-emerald-500 text-white p-6 rounded-3xl flex items-center justify-between shadow-xl shadow-emerald-100"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                    <CheckCircle2 size={24} />
                  </div>
                  <div>
                    <h4 className="font-bold">تم حفظ الطلب بنجاح!</h4>
                    <p className="text-sm text-white/80">تمت إضافة الطلب إلى قاعدة البيانات وجاري المزامنة.</p>
                  </div>
                </div>
                <button onClick={() => setSuccessMessage(false)} className="p-2 hover:bg-white/10 rounded-lg transition-colors">
                  <X size={20} />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="lg:col-span-4 space-y-8">
          <div className="bg-gradient-to-br from-indigo-600 to-violet-700 rounded-[2.5rem] p-8 text-white shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -mr-20 -mt-20 group-hover:scale-150 transition-transform duration-1000" />
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md">
                  <Sparkles className="text-yellow-300" size={24} />
                </div>
                <h3 className="font-black text-xl tracking-tight">الماسح الذكي AI</h3>
              </div>
              <p className="text-indigo-100 mb-8 leading-relaxed font-medium">
                وفري وقتكِ! ارفعي لقطة شاشة للمحادثة وسيقوم الذكاء الاصطناعي بملء البيانات تلقائياً.
              </p>
              
              <label className="cursor-pointer block group/btn">
                <input type="file" className="hidden" accept="image/*" onChange={handleMagicAutofill} disabled={isAiLoading} />
                <div className="bg-white text-indigo-600 group-hover/btn:bg-indigo-50 rounded-2xl py-5 px-6 text-center transition-all flex items-center justify-center gap-3 font-black shadow-xl shadow-indigo-900/20">
                  {isAiLoading ? <Loader2 className="animate-spin" /> : <Upload size={20} />}
                  {isAiLoading ? "جاري التحليل..." : "تحليل لقطة الشاشة"}
                </div>
              </label>
            </div>
          </div>

          <div className="bg-white rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.04)] border border-slate-100 p-8 space-y-8">
            <div>
              <h3 className="font-black text-slate-800 mb-6 flex items-center gap-3">
                <div className="w-8 h-8 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
                  <ImageIcon size={18} />
                </div>
                صور اللوحات
              </h3>
              
              <div className="grid grid-cols-2 gap-4 mb-4">
                <AnimatePresence>
                  {images.map((img, idx) => (
                    <motion.div 
                      key={idx}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      className="relative aspect-square rounded-2xl overflow-hidden border-2 border-slate-50 group"
                    >
                      <img src={img} alt="upload" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <button 
                          type="button"
                          onClick={() => removeImage(idx)}
                          className="bg-rose-500 text-white p-2 rounded-xl hover:scale-110 transition-transform"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
                
                <label className="aspect-square rounded-2xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-400 hover:border-indigo-400 hover:text-indigo-500 hover:bg-indigo-50/50 cursor-pointer transition-all group">
                  <Plus size={32} className="group-hover:scale-110 transition-transform" />
                  <span className="text-xs font-bold mt-2">إضافة صورة</span>
                  <input type="file" className="hidden" multiple accept="image/*" onChange={handleImageUpload} />
                </label>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-50">
              <h3 className="font-black text-slate-800 mb-6 flex items-center gap-3">
                <div className="w-8 h-8 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600">
                  <Upload size={18} />
                </div>
                ملفات إضافية
              </h3>
              <div className="space-y-3">
                {files.map((file, idx) => (
                  <div key={idx} className="flex items-center justify-between bg-slate-50 p-4 rounded-2xl border border-slate-100 group">
                    <span className="text-xs font-bold text-slate-600 truncate max-w-[180px]">{file.name}</span>
                    <button type="button" onClick={() => removeFile(idx)} className="text-slate-400 hover:text-rose-500 transition-colors">
                      <X size={16} />
                    </button>
                  </div>
                ))}
                <label className="w-full py-4 border-2 border-dashed border-slate-200 rounded-2xl flex items-center justify-center gap-3 text-slate-400 hover:border-indigo-400 hover:text-indigo-500 hover:bg-indigo-50/50 cursor-pointer transition-all group">
                  <Plus size={20} className="group-hover:scale-110 transition-transform" />
                  <span className="text-xs font-bold">رفع ملف (PDF, ZIP)</span>
                  <input type="file" className="hidden" multiple onChange={handleFileUpload} />
                </label>
              </div>
            </div>

            <div className="bg-amber-50 rounded-2xl p-4 flex gap-3">
              <AlertCircle className="text-amber-500 shrink-0" size={20} />
              <p className="text-[10px] text-amber-700 font-bold leading-relaxed">
                تأكدي من صحة رقم الهاتف والعنوان لضمان وصول الطلب في الموعد المحدد. سيتم إرسال تنبيه للمصمم فور الحفظ.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
