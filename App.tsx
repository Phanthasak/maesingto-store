
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { ViewState, Product, Category } from './types';
import { Icons } from './constants';
import { ScannerOverlay } from './components/ScannerOverlay';

const STORAGE_KEY = 'lao_store_products';
const APP_VERSION = '1.2';

const MOCK_PRODUCTS: Product[] = [
  {
    id: '1',
    barcode: '8850001234567',
    name: 'ນົມສົດ Hi-Q 1 Plus (600g)',
    category: Category.DAIRY,
    price: 45000,
    image: 'https://images.unsplash.com/photo-1550583724-125581f778d3?q=80&w=400&auto=format&fit=crop',
    createdAt: Date.now() - 1000000
  },
  {
    id: '2',
    barcode: '8850007654321',
    name: 'ແພມເພີສ MamyPoko XL 48 Pcs',
    category: Category.KIDS,
    price: 125000,
    image: 'https://images.unsplash.com/photo-1544126592-807daa2b565b?q=80&w=400&auto=format&fit=crop',
    createdAt: Date.now() - 2000000
  },
  {
    id: '3',
    barcode: '8850009998887',
    name: 'ຄີມອາບນ້ຳ Johnson Baby (500ml)',
    category: Category.COSMETICS,
    price: 32000,
    image: 'https://images.unsplash.com/photo-1619451334792-150fd785ee74?q=80&w=400&auto=format&fit=crop',
    createdAt: Date.now() - 3000000
  }
];

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('landing');
  const [products, setProducts] = useState<Product[]>([]);
  const [activeCategory, setActiveCategory] = useState<Category>(Category.ALL);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [customerSearchQuery, setCustomerSearchQuery] = useState('');
  const [scannedResult, setScannedResult] = useState<Product | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUpdatingAll, setIsUpdatingAll] = useState(false);
  
  // Form state
  const [formBarcode, setFormBarcode] = useState('');
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState<Category>(Category.DAIRY);
  const [formPrice, setFormPrice] = useState<string>('0');
  const [formImage, setFormImage] = useState<string>('');
  const [editingProductId, setEditingProductId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      setProducts(JSON.parse(saved));
    } else {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(MOCK_PRODUCTS));
      setProducts(MOCK_PRODUCTS);
    }
  }, []);

  const saveToStorage = (updatedProducts: Product[]) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedProducts));
    setProducts(updatedProducts);
  };

  const handleUpdateAll = async () => {
    setIsUpdatingAll(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    saveToStorage([...products]);
    setIsUpdatingAll(false);
    alert('ອັບເດດຂໍ້ມູນສິນຄ້າທັງໝົດສຳເລັດແລ້ວ!');
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setFormImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProduct = () => {
    if (!formBarcode || !formName || Number(formPrice) < 0) {
      alert('ກະລຸນາກວດສອບຂໍ້ມູນໃຫ້ຄົບຖ້ວນ');
      return;
    }

    const newProduct: Product = {
      id: editingProductId || Date.now().toString(),
      barcode: formBarcode,
      name: formName,
      category: formCategory,
      price: Number(formPrice),
      image: formImage || `https://picsum.photos/seed/${formBarcode}/200`,
      createdAt: Date.now()
    };

    const updated = editingProductId 
      ? products.map(p => p.id === editingProductId ? newProduct : p)
      : [newProduct, ...products];

    saveToStorage(updated);
    clearForm();
    alert('ບັນທຶກສຳເລັດ!');
  };

  const clearForm = () => {
    setFormBarcode('');
    setFormName('');
    setFormPrice('0');
    setFormImage('');
    setEditingProductId(null);
  };

  const startEditing = (product: Product) => {
    setEditingProductId(product.id);
    setFormBarcode(product.barcode);
    setFormName(product.name);
    setFormCategory(product.category);
    setFormPrice(product.price.toString());
    setFormImage(product.image || '');
    formRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const filteredProducts = products.filter(p => {
    const matchesCategory = activeCategory === Category.ALL || p.category === activeCategory;
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.barcode.includes(searchQuery);
    return matchesCategory && matchesSearch;
  });

  const customerSearchResults = useMemo(() => {
    if (!customerSearchQuery) return [];
    return products.filter(p => 
      p.name.toLowerCase().includes(customerSearchQuery.toLowerCase()) || 
      p.barcode.includes(customerSearchQuery)
    );
  }, [customerSearchQuery, products]);

  const handleCustomerSearch = (query: string) => {
    setCustomerSearchQuery(query);
    if (scannedResult) setScannedResult(null);
  };

  const DashboardLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <div className="min-h-screen bg-slate-50 flex relative">
      <aside className={`w-72 sm:w-80 bg-slate-900 text-white flex flex-col fixed lg:sticky top-0 h-screen transition-transform duration-300 z-[105] border-r border-white/5 shadow-2xl ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="p-8 sm:p-10 border-b border-white/5 flex items-center gap-4 sm:gap-5">
          <div className="w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-br from-teal-400 to-teal-600 rounded-xl sm:rounded-2xl flex items-center justify-center text-2xl sm:text-3xl shadow-xl shadow-teal-500/30">
            <Icons.Store />
          </div>
          <div>
            <span className="font-black text-xl sm:text-2xl block leading-none tracking-tighter uppercase">ຜູ້ດູແລລະບົບ</span>
            <span className="text-[11px] text-teal-400 font-black uppercase tracking-[0.2em] mt-1.5 block">v{APP_VERSION}</span>
          </div>
        </div>
        <nav className="flex-1 p-6 sm:p-8 space-y-3">
          <button onClick={() => { setView('dashboard'); setIsMobileMenuOpen(false); }} className={`w-full flex items-center gap-5 px-6 py-4 rounded-2xl transition-all ${view === 'dashboard' ? 'bg-teal-600 text-white shadow-lg' : 'text-slate-500 hover:bg-white/5'}`}>
            <Icons.Inventory className="text-xl" /> ສາງສິນຄ້າ
          </button>
          <button onClick={() => { setView('reports'); setIsMobileMenuOpen(false); }} className={`w-full flex items-center gap-5 px-6 py-4 rounded-2xl transition-all ${view === 'reports' ? 'bg-teal-600 text-white shadow-lg' : 'text-slate-500 hover:bg-white/5'}`}>
            <Icons.Chart className="text-xl" /> ລາຍງານການຂາຍ
          </button>
        </nav>
        <div className="p-8 border-t border-white/5">
           <button onClick={() => setView('landing')} className="w-full flex items-center justify-center gap-4 px-6 py-4 text-red-400 font-black text-xs uppercase border border-red-400/20 rounded-2xl hover:bg-red-400/10 transition-all">
             <Icons.Logout /> ອອກຈາກລະບົບ
           </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-h-screen">
        <header className="bg-white/95 backdrop-blur-2xl px-6 sm:px-14 py-6 flex items-center justify-between sticky top-0 z-40 border-b border-slate-100 shadow-sm">
          <div className="flex items-center gap-4">
             <button onClick={() => setIsMobileMenuOpen(true)} className="lg:hidden w-10 h-10 flex items-center justify-center bg-slate-50 rounded-xl"><Icons.Menu /></button>
             <h2 className="text-2xl font-black text-slate-900 tracking-tighter">
              {view === 'dashboard' ? 'ຈັດການສາງສິນຄ້າ' : 'ລາຍງານການຂາຍ'}
            </h2>
          </div>
          <button onClick={() => setView('landing')} className="px-6 py-3 bg-slate-100 text-slate-500 rounded-xl font-black text-xs uppercase tracking-widest flex items-center gap-2">
            <Icons.Back /> ກັບຄືນ
          </button>
        </header>
        <div className="p-4 sm:p-14">{children}</div>
      </main>
    </div>
  );

  const renderDashboard = () => (
    <div className="flex flex-col xl:flex-row gap-8">
      {/* Form Section */}
      <div ref={formRef} className="xl:w-[400px] bg-white rounded-[3rem] shadow-xl p-8 border border-slate-100 h-fit space-y-6">
        <h3 className="text-xl font-black flex items-center gap-3"><Icons.Save className="text-teal-600" /> {editingProductId ? 'ແກ້ໄຂສິນຄ້າ' : 'ເພີ່ມສິນຄ້າໃໝ່'}</h3>
        
        <div className="space-y-4">
          <div className="flex flex-col items-center gap-3">
             <div className="w-24 h-24 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 flex items-center justify-center overflow-hidden">
                {formImage ? <img src={formImage} className="w-full h-full object-cover" /> : <Icons.Camera className="text-3xl text-slate-200" />}
             </div>
             <button onClick={() => fileInputRef.current?.click()} className="text-[10px] font-black uppercase text-teal-600">ເລືອກຮູບພາບ</button>
             <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" />
          </div>

          <input type="text" value={formName} onChange={e => setFormName(e.target.value)} placeholder="ຊື່ສິນຄ້າ..." className="w-full p-4 bg-slate-50 border-none rounded-2xl font-bold" />
          
          <select value={formCategory} onChange={e => setFormCategory(e.target.value as Category)} className="w-full p-4 bg-slate-50 border-none rounded-2xl font-bold">
            {Object.values(Category).filter(c => c !== Category.ALL).map(c => <option key={c} value={c}>{c}</option>)}
          </select>

          <div className="relative">
            <input 
              type="text" 
              inputMode="numeric" 
              value={formPrice} 
              onChange={e => setFormPrice(e.target.value.replace(/\D/g, '') || '0')} 
              placeholder="ລາຄາ (ກີບ)" 
              className="w-full p-4 bg-slate-900 text-white border-none rounded-2xl font-black text-2xl pr-16" 
            />
            <span className="absolute right-5 top-1/2 -translate-y-1/2 text-teal-400 font-black italic">KIP</span>
          </div>

          <div className="flex gap-2">
            <input 
              type="text" 
              inputMode="numeric" 
              value={formBarcode} 
              onChange={e => setFormBarcode(e.target.value.replace(/\D/g, ''))} 
              placeholder="ບາໂຄດ..." 
              className="flex-1 p-4 bg-slate-50 border-none rounded-2xl font-mono text-sm" 
            />
            <button onClick={() => setIsScannerOpen(true)} className="w-14 h-14 bg-teal-600 text-white rounded-2xl flex items-center justify-center text-2xl shadow-lg active:scale-90 transition-all"><Icons.Scan /></button>
          </div>
        </div>

        <button onClick={handleSaveProduct} className="w-full py-5 bg-teal-600 text-white rounded-2xl font-black text-xl shadow-lg hover:bg-teal-700 transition-all">
          {editingProductId ? 'ບັນທຶກການແກ້ໄຂ' : 'ບັນທຶກສິນຄ້າ'}
        </button>
        {editingProductId && <button onClick={clearForm} className="w-full py-2 text-slate-400 font-bold uppercase text-xs tracking-widest text-center">ຍົກເລີກ</button>}
      </div>

      {/* List Section */}
      <div className="flex-1 space-y-8">
        <div className="flex flex-col sm:flex-row gap-4">
           <div className="flex-1 relative">
              <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="ຄົ້ນຫາຊື່ ຫຼື ບາໂຄດ..." className="w-full p-6 pl-16 bg-white border-none rounded-[2rem] shadow-sm font-bold" />
              <Icons.Search className="absolute left-6 top-1/2 -translate-y-1/2 text-teal-600 text-xl opacity-30" />
           </div>
           <button onClick={handleUpdateAll} disabled={isUpdatingAll} className="px-8 py-4 bg-slate-900 text-white rounded-[2rem] font-black text-sm uppercase flex items-center justify-center gap-3 active:scale-95 transition-all">
             <Icons.Refresh className={isUpdatingAll ? 'animate-spin' : ''} /> {isUpdatingAll ? 'ກຳລັງອັບເດດ...' : 'ອັບເດດທັງໝົດ'}
           </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredProducts.map(p => (
            <div key={p.id} className="bg-white p-6 rounded-[3rem] shadow-sm border border-slate-100 flex items-center gap-6 group hover:shadow-xl transition-all">
               <img src={p.image} className="w-20 h-20 object-contain rounded-2xl mix-blend-multiply" />
               <div className="flex-1 text-left">
                  <h4 className="font-black text-slate-800 line-clamp-1">{p.name}</h4>
                  <p className="text-[10px] text-slate-300 font-mono tracking-widest">CODE: {p.barcode}</p>
                  <p className="text-xl font-black text-slate-900 mt-1">{p.price.toLocaleString()} ກີບ</p>
               </div>
               <div className="flex flex-col gap-2">
                  <button onClick={() => startEditing(p)} className="p-3 bg-orange-50 text-orange-600 rounded-xl hover:bg-orange-600 hover:text-white transition-all"><Icons.Edit /></button>
                  <button onClick={() => { if(confirm('ລຶບ?')) saveToStorage(products.filter(i => i.id !== p.id)) }} className="p-3 bg-red-50 text-red-600 rounded-xl hover:bg-red-600 hover:text-white transition-all"><Icons.Trash /></button>
               </div>
            </div>
          ))}
        </div>
      </div>
      {isScannerOpen && <ScannerOverlay onScan={(c) => { setFormBarcode(c); setIsScannerOpen(false); }} onClose={() => setIsScannerOpen(false)} />}
    </div>
  );

  const renderLanding = () => (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center font-sans overflow-hidden">
      <div className="w-24 h-24 bg-teal-600 rounded-[2.5rem] flex items-center justify-center text-white text-5xl shadow-2xl mb-10 animate-bounce"><Icons.Store /></div>
      <h1 className="text-5xl font-black text-slate-900 tracking-tighter mb-4 uppercase">ຮ້ານແມ່ສິງໂຕ</h1>
      <p className="text-teal-600 font-black tracking-[0.4em] uppercase text-sm mb-16">Standard Inventory v{APP_VERSION}</p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl">
        <div onClick={() => setView('customer')} className="bg-white p-12 rounded-[4rem] shadow-xl hover:ring-8 ring-teal-500/10 cursor-pointer transition-all flex flex-col items-center group">
          <div className="w-20 h-20 bg-orange-50 text-orange-500 rounded-full flex items-center justify-center text-4xl mb-6 group-hover:scale-110 transition-transform"><Icons.Scan /></div>
          <h2 className="text-2xl font-black mb-2 tracking-tight">ໜ້າຮ້ານສໍາລັບລູກຄ້າ</h2>
          <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">Customer Price Checker</p>
        </div>
        <div onClick={() => setView('owner_login')} className="bg-white p-12 rounded-[4rem] shadow-xl hover:ring-8 ring-teal-500/10 cursor-pointer transition-all flex flex-col items-center group">
          <div className="w-20 h-20 bg-teal-50 text-teal-600 rounded-full flex items-center justify-center text-4xl mb-6 group-hover:scale-110 transition-transform"><Icons.User /></div>
          <h2 className="text-2xl font-black mb-2 tracking-tight">ຈັດການຫຼັງຮ້ານ</h2>
          <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">Admin Dashboard</p>
        </div>
      </div>
      <div className="mt-20 opacity-20 text-[10px] font-black uppercase tracking-[0.5em]">Version {APP_VERSION}</div>
    </div>
  );

  const renderCustomer = () => (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center p-6 text-white font-sans overflow-x-hidden">
      <div className="w-full max-w-4xl flex justify-between items-center mb-10">
        <button onClick={() => setView('landing')} className="p-4 bg-white/5 rounded-2xl font-black text-xs uppercase tracking-widest border border-white/5 hover:bg-white/10 active:scale-95 transition-all"><Icons.Back /> ກັບຄືນ</button>
        <div className="text-right">
          <h2 className="text-xl font-black tracking-tighter uppercase leading-none">ກວດສອບລາຄາ</h2>
          <span className="text-[10px] text-teal-500 font-black uppercase tracking-widest">Price Checker v{APP_VERSION}</span>
        </div>
      </div>

      <div className="w-full max-w-3xl bg-white rounded-[4rem] p-8 sm:p-16 text-slate-900 shadow-2xl flex flex-col items-center animate-scale-up border border-white/10">
        <div className="w-full flex flex-col sm:flex-row gap-4 mb-10">
          <div className="flex-1 relative">
            <input 
              type="text" 
              value={customerSearchQuery} 
              onChange={e => handleCustomerSearch(e.target.value)} 
              placeholder="ຄົ້ນຫາຊື່ ຫຼື ບາໂຄດ..." 
              className="w-full p-6 pl-16 bg-slate-50 rounded-[2.5rem] border-none font-black text-lg shadow-inner outline-none focus:ring-8 focus:ring-teal-500/10" 
            />
            <Icons.Search className="absolute left-6 top-1/2 -translate-y-1/2 text-teal-600 text-xl opacity-40" />
          </div>
          <button onClick={() => setIsScannerOpen(true)} className="px-10 py-6 bg-teal-600 text-white rounded-[2.5rem] font-black text-xl shadow-xl hover:bg-teal-700 transition-all active:scale-95 flex items-center justify-center gap-4"><Icons.Scan /> ສະແກນ</button>
        </div>

        {scannedResult ? (
          <div className="w-full text-center animate-fade-in">
            <div className="bg-slate-50 p-10 rounded-[4rem] mb-8 shadow-inner relative">
              <img src={scannedResult.image} className="w-48 h-48 sm:w-64 sm:h-64 object-contain mx-auto animate-float" />
            </div>
            <h3 className="text-4xl sm:text-5xl font-black mb-2 tracking-tighter leading-tight">{scannedResult.name}</h3>
            <p className="text-slate-400 font-mono text-sm mb-10 tracking-[0.3em]">BARCODE: {scannedResult.barcode}</p>
            <div className="bg-slate-900 text-white p-12 sm:p-16 rounded-[4rem] sm:rounded-[5rem] mb-12 shadow-2xl relative overflow-hidden group">
              <div className="text-8xl sm:text-[10rem] font-black mb-2 tracking-tighter animate-scale-up leading-none">{scannedResult.price.toLocaleString()}</div>
              <div className="text-teal-400 font-black uppercase tracking-[0.5em] text-xl sm:text-2xl italic">ກີບ (KIP)</div>
            </div>
            <button onClick={() => setScannedResult(null)} className="w-full py-6 bg-slate-100 text-slate-400 rounded-3xl font-black uppercase tracking-widest text-sm hover:bg-slate-200 transition-all">ຄົ້ນຫາໃໝ່</button>
          </div>
        ) : (
          <div className="py-20 text-center space-y-6">
            {!customerSearchQuery ? (
               <>
                 <Icons.Scan className="text-[10rem] text-slate-100 animate-pulse mx-auto" />
                 <p className="text-slate-400 font-black uppercase tracking-[0.4em] text-xs">ກະລຸນາສະແກນສິນຄ້າ ຫຼື ພິມເພື່ອຄົ້ນຫາ</p>
               </>
            ) : (
               <div className="grid grid-cols-1 gap-4 w-full text-left max-h-[40vh] overflow-y-auto no-scrollbar">
                  {customerSearchResults.map(p => (
                    <button key={p.id} onClick={() => setScannedResult(p)} className="p-6 bg-slate-50 rounded-3xl flex items-center gap-6 hover:bg-teal-50 transition-all group">
                      <img src={p.image} className="w-14 h-14 object-contain mix-blend-multiply" />
                      <div className="flex-1 text-left"><h4 className="font-black group-hover:text-teal-700 transition-colors">{p.name}</h4><p className="text-[10px] text-slate-400 font-mono">{p.barcode}</p></div>
                      <div className="text-right font-black text-xl">{p.price.toLocaleString()}</div>
                    </button>
                  ))}
               </div>
            )}
          </div>
        )}
      </div>
      {isScannerOpen && <ScannerOverlay onScan={(c) => { 
        const match = products.find(p => p.barcode === c);
        if(match) { setScannedResult(match); setCustomerSearchQuery(''); }
        else alert('ບໍ່ພົບສິນຄ້ານີ້: ' + c);
        setIsScannerOpen(false); 
      }} onClose={() => setIsScannerOpen(false)} />}
    </div>
  );

  switch (view) {
    case 'landing': return renderLanding();
    case 'customer': return renderCustomer();
    case 'owner_login': return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6">
        <div className="bg-white p-14 rounded-[4rem] w-full max-w-lg text-center shadow-2xl animate-scale-up">
          <Icons.User className="text-7xl text-teal-600 mb-10" />
          <h2 className="text-3xl font-black mb-10 tracking-tighter uppercase">Admin Login</h2>
          <div className="space-y-6">
            <input type="email" placeholder="ອີເມວ" className="w-full p-6 bg-slate-50 border-none rounded-3xl font-black text-lg focus:ring-4 focus:ring-teal-500/10" />
            <input type="password" placeholder="ລະຫັດຜ່ານ" className="w-full p-6 bg-slate-50 border-none rounded-3xl font-black text-lg focus:ring-4 focus:ring-teal-500/10" />
            <button onClick={() => setView('dashboard')} className="w-full py-6 bg-teal-600 text-white rounded-3xl font-black text-xl shadow-xl hover:bg-teal-700 active:scale-95 transition-all">ເຂົ້າສູ່ລະບົບ</button>
            <button onClick={() => setView('landing')} className="text-slate-300 font-bold uppercase tracking-widest text-xs mt-4">ຍົກເລີກ</button>
          </div>
        </div>
      </div>
    );
    case 'dashboard': return <DashboardLayout>{renderDashboard()}</DashboardLayout>;
    case 'reports': return (
      <DashboardLayout>
         <div className="bg-white p-20 rounded-[4rem] text-center shadow-sm border border-slate-100 min-h-[60vh] flex flex-col items-center justify-center">
            <Icons.Chart className="text-[8rem] text-teal-100 mb-10" />
            <h3 className="text-4xl font-black mb-6 tracking-tighter">ລາຍງານການຂາຍ</h3>
            <p className="text-slate-400 font-black uppercase tracking-[0.3em] text-sm">ກຳລັງພັດທະນາລະບົບລາຍງານລະອຽດ...</p>
         </div>
      </DashboardLayout>
    );
    default: return renderLanding();
  }
};

export default App;
