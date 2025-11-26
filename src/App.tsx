import React, { useState, useMemo, useEffect } from 'react';

// --- Icons (Inline SVG replacement for lucide-react) ---
// แก้ไข: เพิ่ม ...props เพื่อรองรับ style และ props อื่นๆ
const IconBase = ({ size = 24, d, className = '', ...props }: { size?: number, d: string, className?: string } & React.SVGProps<SVGSVGElement>) => (
  <svg 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round"
    className={className}
    {...props} // Spread rest props (แก้ปัญหา style หาย)
  >
    <path d={d} />
  </svg>
);

const Search = (props: any) => (
  <svg width={props.size || 24} height={props.size || 24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
  </svg>
);
const Truck = (props: any) => <IconBase d="M5 18H3c-.6 0-1-.4-1-1V7c0-.6.4-1 1-1h10c.6 0 1 .4 1 1v11m3-4h4a2 2 0 0 1 2 2v2m-6-4v4m-5 0h2m-2-7h5.1c.5 0 .9.3 1.1.8l1.6 3.2M8 18a2 2 0 1 1-4 0m14 0a2 2 0 1 1-4 0" {...props} />;
const AlertTriangle = (props: any) => <IconBase d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3ZM12 9v4m0 4h.01" {...props} />;
const X = (props: any) => <IconBase d="M18 6 6 18M6 6l12 12" {...props} />;
const CheckCircle = (props: any) => <IconBase d="M22 11.08V12a10 10 0 1 1-5.93-9.14M22 4 12 14.01l-3-3" {...props} />;
const Package = (props: any) => <IconBase d="m16.5 9.4-9-5.19M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16zM3.27 6.96 12 12.01l8.73-5.05M12 22.08V12" {...props} />;
const Clock = (props: any) => (
  <svg width={props.size || 24} height={props.size || 24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
  </svg>
);
const Calendar = (props: any) => (
  <svg width={props.size || 24} height={props.size || 24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/>
  </svg>
);
const Factory = (props: any) => <IconBase d="M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" {...props} />;

// --- Types ---
interface Product {
  id: string;
  name: string;
  piece_per_tray: number;
}

interface ProductionRaw {
  ID: number;
  product_id: string;
  factory_id: number;
  import_quantity: number;
  lost_quantity: number;
  status: string;
  station: number;
  shipping_time: string;
  start_time: string;
}

interface ProductionDisplay extends ProductionRaw {
  product_name: string;
  piece_per_tray: number;
  produced_quantity: number; // ผลิตได้ (import - lost)
  total_trays: number;      // จำนวนถาดที่มี (produced / piece_per_tray)
}

// --- Mock Data (Based on uploaded files) ---
const PRODUCTS: Product[] = [
  { id: "product-001", name: "ขนมปังไส้ถั่วแดง 80 กรัม Mini", piece_per_tray: 20 },
  { id: "product-002", name: "ขนมปังไส้สังขยา 100 กรัม Big", piece_per_tray: 24 },
  { id: "product-003", name: "ครัวซองต์เนยสด 120 กรัม Family Pack", piece_per_tray: 18 },
  { id: "product-011", name: "ขนมปังเนยสด 80 กรัม Family Pack", piece_per_tray: 12 },
  { id: "product-034", name: "ขนมจีบกุ้ง 250 กรัม Big", piece_per_tray: 10 },
];

const PRODUCTIONS: ProductionRaw[] = [
  { ID: 1001, product_id: "product-001", factory_id: 1, import_quantity: 100, lost_quantity: 0, status: "finished", station: 1, shipping_time: "14:00:00", start_time: "2025-11-26T08:00:00+07:00" },
  { ID: 1002, product_id: "product-001", factory_id: 1, import_quantity: 100, lost_quantity: 1, status: "processing", station: 2, shipping_time: "14:00:00", start_time: "2025-11-26T08:15:00+07:00" },
  { ID: 1003, product_id: "product-001", factory_id: 1, import_quantity: 99, lost_quantity: 0, status: "init", station: 3, shipping_time: "14:00:00", start_time: "2025-11-26T08:20:00+07:00" },
  { ID: 1009, product_id: "product-003", factory_id: 2, import_quantity: 50, lost_quantity: 0, status: "processing", station: 3, shipping_time: "14:00:00", start_time: "2025-11-26T09:20:00+07:00" },
  { ID: 1032, product_id: "product-011", factory_id: 2, import_quantity: 950, lost_quantity: 0, status: "processing", station: 2, shipping_time: "14:00:00", start_time: "2025-11-26T14:15:00+07:00" },
  { ID: 1100, product_id: "product-034", factory_id: 1, import_quantity: 600, lost_quantity: 5, status: "processing", station: 1, shipping_time: "17:00:00", start_time: "2025-11-28T08:30:00+07:00" },
  { ID: 1101, product_id: "product-002", factory_id: 1, import_quantity: 240, lost_quantity: 0, status: "processing", station: 1, shipping_time: "12:00:00", start_time: "2025-11-27T10:00:00+07:00" },
];

// --- Utility Functions ---
const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('th-TH');
};

const formatTime = (dateString: string) => {
  return new Date(dateString).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });
};

// --- Components ---

const Modal = ({ isOpen, onClose, title, children }: { isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-fade-in-up">
        <div className="bg-gray-100 px-6 py-4 flex justify-between items-center border-b">
          <h3 className="text-lg font-bold text-gray-800">{title}</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-red-500 transition-colors">
            <X size={24} />
          </button>
        </div>
        <div className="p-6">
          {children}
        </div>
      </div>
    </div>
  );
};

export default function ShopfloorApp() {
  const [activeStation, setActiveStation] = useState<number>(1);
  const [data, setData] = useState<ProductionDisplay[]>([]);
  
  // Filter States
  const [filterProduct, setFilterProduct] = useState('');
  const [filterFactory, setFilterFactory] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [filterShipping, setFilterShipping] = useState('');

  // Modal State
  const [isProblemModalOpen, setIsProblemModalOpen] = useState(false);
  const [selectedProblemItem, setSelectedProblemItem] = useState<ProductionDisplay | null>(null);
  const [problemTopic, setProblemTopic] = useState('วัตถุดิบหมด');
  const [problemQuantity, setProblemQuantity] = useState<string>('');

  // Initial Data Processing
  useEffect(() => {
    const processed = PRODUCTIONS.map(item => {
      const product = PRODUCTS.find(p => p.id === item.product_id);
      const produced = item.import_quantity - item.lost_quantity;
      const piecePerTray = product ? product.piece_per_tray : 1;
      return {
        ...item,
        product_name: product ? product.name : 'Unknown Product',
        piece_per_tray: piecePerTray,
        produced_quantity: produced,
        total_trays: Math.floor(produced / piecePerTray)
      };
    });
    setData(processed);
  }, []);

  // Filter Logic
  const filteredData = useMemo(() => {
    return data.filter(item => {
      const matchStation = item.station === activeStation;
      const matchProduct = filterProduct ? item.product_name === filterProduct : true;
      const matchFactory = filterFactory ? item.factory_id.toString() === filterFactory : true;
      const matchStatus = filterStatus ? item.status === filterStatus : true;
      const matchDate = filterDate ? formatDate(item.start_time) === filterDate : true;
      const matchShipping = filterShipping ? item.shipping_time === filterShipping : true;
      
      return matchStation && matchProduct && matchFactory && matchStatus && matchDate && matchShipping;
    });
  }, [data, activeStation, filterProduct, filterFactory, filterStatus, filterDate, filterShipping]);

  // Unique values for dropdowns
  const uniqueProducts = [...new Set(data.map(d => d.product_name))];
  const uniqueFactories = [...new Set(data.map(d => d.factory_id))];
  const uniqueStatuses = [...new Set(data.map(d => d.status))];
  const uniqueDates = [...new Set(data.map(d => formatDate(d.start_time)))];
  const uniqueShippingTimes = [...new Set(data.map(d => d.shipping_time))];

  // Actions
  const handleShip = (item: ProductionDisplay, inputTrays: string) => {
    const trays = parseInt(inputTrays);

    if (!inputTrays || inputTrays.trim() === '') {
      alert("กรุณากรอกจำนวนถาดที่จะส่ง");
      return;
    }

    if (isNaN(trays) || trays < 0 || trays > item.total_trays) {
      alert("จำนวนไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง");
      return;
    }

    const piecesSent = trays * item.piece_per_tray;
    const now = new Date();
    
    alert(`
=== ยืนยันการส่งสินค้า ===
ProductName: ${item.product_name}
Shipping Time: ${item.shipping_time}
Factory: ${item.factory_id}
จำนวนถาดที่ส่ง: ${trays}
จำนวนชิ้นที่ส่ง: ${piecesSent}
Station ที่ส่ง: ${item.station}
เวลาที่ส่ง: ${now.toLocaleTimeString('th-TH')}
    `);
  };

  const openReportModal = (item: ProductionDisplay) => {
    setSelectedProblemItem(item);
    setProblemTopic('วัตถุดิบหมด');
    setProblemQuantity('');
    setIsProblemModalOpen(true);
  };

  const submitProblem = () => {
    if (!selectedProblemItem) return;

    const qty = parseInt(problemQuantity);
    if (isNaN(qty) || qty <= 0 || qty > selectedProblemItem.import_quantity) {
      alert(`จำนวนชิ้นที่มีปัญหาต้องไม่เกินจำนวนชิ้นทั้งหมด (${selectedProblemItem.import_quantity} ชิ้น)`);
      return;
    }

    const now = new Date();
    alert(`
=== แจ้งปัญหาการผลิต ===
ProductName: ${selectedProblemItem.product_name}
Shipping Time: ${selectedProblemItem.shipping_time}
Factory: ${selectedProblemItem.factory_id}
จำนวนชิ้นที่มีปัญหา: ${qty}
หัวข้อปัญหา: ${problemTopic}
Station ที่ส่ง: ${selectedProblemItem.station}
เวลาที่ส่ง: ${now.toLocaleTimeString('th-TH')}
    `);

    setIsProblemModalOpen(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 font-sans">
      {/* --- Header --- */}
      <header className="bg-white shadow-sm sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-lg text-white">
               <Factory size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 leading-tight">Production Shopfloor</h1>
              <p className="text-xs text-gray-500">Real-time Production Monitoring</p>
            </div>
          </div>
          <div className="text-right hidden sm:block">
            <div className="text-sm font-medium text-gray-900">{new Date().toLocaleDateString('th-TH', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* --- Tab Station --- */}
        <div className="flex space-x-2 mb-6 bg-white p-1 rounded-xl shadow-sm border border-gray-100 w-fit">
          {[1, 2, 3].map(station => (
            <button
              key={station}
              onClick={() => setActiveStation(station)}
              className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 ${
                activeStation === station 
                  ? 'bg-blue-600 text-white shadow-md' 
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`}
            >
              <div className={`w-2 h-2 rounded-full ${activeStation === station ? 'bg-white' : 'bg-gray-400'}`} />
              Station {station}
            </button>
          ))}
        </div>

        {/* --- Filters --- */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 mb-6">
          <div className="flex items-center gap-2 mb-3 text-gray-700 font-semibold">
            <Search size={18} />
            <h2>ตัวกรองข้อมูล (Filters)</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            <select className="form-select w-full rounded-lg border-gray-300 text-sm focus:ring-blue-500 focus:border-blue-500" value={filterProduct} onChange={e => setFilterProduct(e.target.value)}>
              <option value="">ทุกสินค้า (All Products)</option>
              {uniqueProducts.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
            <select className="form-select w-full rounded-lg border-gray-300 text-sm focus:ring-blue-500 focus:border-blue-500" value={filterFactory} onChange={e => setFilterFactory(e.target.value)}>
              <option value="">ทุกโรงงาน (All Factories)</option>
              {uniqueFactories.map(f => <option key={f} value={f}>Factory {f}</option>)}
            </select>
            <select className="form-select w-full rounded-lg border-gray-300 text-sm focus:ring-blue-500 focus:border-blue-500" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
              <option value="">ทุกสถานะ (All Status)</option>
              {uniqueStatuses.map(s => <option key={s} value={s}>{s.toUpperCase()}</option>)}
            </select>
            <select className="form-select w-full rounded-lg border-gray-300 text-sm focus:ring-blue-500 focus:border-blue-500" value={filterDate} onChange={e => setFilterDate(e.target.value)}>
              <option value="">ทุกวัน (All Dates)</option>
              {uniqueDates.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
            <select className="form-select w-full rounded-lg border-gray-300 text-sm focus:ring-blue-500 focus:border-blue-500" value={filterShipping} onChange={e => setFilterShipping(e.target.value)}>
              <option value="">ทุกรอบส่ง (All Shipping)</option>
              {uniqueShippingTimes.map(t => <option key={t} value={t}>{t} น.</option>)}
            </select>
          </div>
        </div>

        {/* --- Content: Row Cards --- */}
        <div className="space-y-4">
          {filteredData.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-xl border border-dashed border-gray-300">
              <Package size={48} className="mx-auto text-gray-300 mb-3" />
              <p className="text-gray-500">ไม่พบข้อมูลใน Station {activeStation} ตามเงื่อนไขที่เลือก</p>
            </div>
          ) : (
            filteredData.map(item => (
              <CardRow key={item.ID} item={item} onShip={handleShip} onReport={openReportModal} />
            ))
          )}
        </div>
      </main>

      {/* --- Modal แจ้งปัญหา --- */}
      <Modal
        isOpen={isProblemModalOpen}
        onClose={() => setIsProblemModalOpen(false)}
        title="แจ้งปัญหาการผลิต (Report Problem)"
      >
        <div className="space-y-4">
          <div className="bg-gray-50 p-3 rounded-lg border border-gray-200 text-sm">
            <p><span className="font-semibold">สินค้า:</span> {selectedProblemItem?.product_name}</p>
            <p><span className="font-semibold">จำนวนชิ้นทั้งหมด:</span> {selectedProblemItem?.import_quantity} ชิ้น</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">หัวข้อปัญหา</label>
            <select 
              className="w-full rounded-lg border-gray-300 shadow-sm focus:border-red-500 focus:ring-red-500"
              value={problemTopic}
              onChange={e => setProblemTopic(e.target.value)}
            >
              <option value="วัตถุดิบหมด">วัตถุดิบหมด</option>
              <option value="เครื่องเสีย">เครื่องเสีย</option>
              <option value="ไหม้">ไหม้</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">จำนวนชิ้นที่มีปัญหา</label>
            <input 
              type="number" 
              className="w-full rounded-lg border-gray-300 shadow-sm focus:border-red-500 focus:ring-red-500"
              placeholder="ระบุจำนวน (ชิ้น)"
              value={problemQuantity}
              onChange={e => setProblemQuantity(e.target.value)}
            />
          </div>

          <div className="pt-4 flex gap-3">
            <button 
              onClick={() => setIsProblemModalOpen(false)}
              className="flex-1 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium"
            >
              ปุ่มปิด Modal
            </button>
            <button 
              onClick={submitProblem}
              className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium shadow-sm flex justify-center items-center gap-2"
            >
              <AlertTriangle size={18} />
              ปุ่มแจ้งปัญหา
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

// --- Sub-Component: CardRow (Updated for Better Responsive Layout) ---
const CardRow = ({ item, onShip, onReport }: { item: ProductionDisplay, onShip: (i: ProductionDisplay, v: string) => void, onReport: (i: ProductionDisplay) => void }) => {
  const [shipInput, setShipInput] = useState('');

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow duration-300">
      <div className="p-4 sm:p-5">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 gap-3 border-b border-gray-100 pb-3">
          <div className="w-full md:w-auto">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <h3 className="text-lg font-bold text-gray-900 leading-tight">
                {item.product_name}
              </h3>
              <span className={`text-xs px-2 py-1 rounded-full whitespace-nowrap ${item.status === 'finished' ? 'bg-green-100 text-green-800' : item.status === 'processing' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'}`}>
                {item.status}
              </span>
            </div>
            
            {/* Metadata with wrapping enabled for small screens */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-gray-500 mt-2">
              <span className="flex items-center gap-1 whitespace-nowrap"><Truck size={14}/> Shipping: {item.shipping_time}</span>
              <span className="flex items-center gap-1 whitespace-nowrap"><Factory size={14}/> Factory: {item.factory_id}</span>
              <span className="flex items-center gap-1 whitespace-nowrap"><Calendar size={14}/> {formatDate(item.start_time)}</span>
            </div>
          </div>
          
          <div className="text-left md:text-right mt-2 md:mt-0 w-full md:w-auto flex flex-row md:flex-col justify-between items-center md:items-end">
            <span className="text-sm text-gray-500 md:hidden">Stock:</span>
            <div className="text-3xl font-bold text-blue-600 leading-none">{item.total_trays} <span className="text-sm font-normal text-gray-500">ถาด</span></div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-2 sm:gap-4 mb-4 sm:mb-6 bg-gray-50 p-3 rounded-lg">
          <div className="text-center">
            <p className="text-xs text-gray-500 mb-1">ทั้งหมด (ชิ้น)</p>
            <p className="font-bold text-gray-800 text-lg">{item.import_quantity}</p>
          </div>
          <div className="text-center border-l border-gray-200">
            <p className="text-xs text-gray-500 mb-1">ผลิตได้ (ชิ้น)</p>
            <p className="font-bold text-green-600 text-lg">{item.produced_quantity}</p>
          </div>
          <div className="text-center border-l border-gray-200">
            <p className="text-xs text-gray-500 mb-1">เสีย (ชิ้น)</p>
            <p className="font-bold text-red-500 text-lg">{item.lost_quantity}</p>
          </div>
        </div>

        {/* Action Section */}
        <div className="flex flex-col sm:flex-row items-end sm:items-center gap-3">
          <div className="w-full sm:flex-1">
            <label className="block text-xs font-medium text-gray-700 mb-1 ml-1">จำนวนถาดที่จะส่ง</label>
            <div className="relative">
              <input 
                type="number" 
                className="block w-full rounded-lg border-gray-300 pl-3 pr-12 focus:border-blue-500 focus:ring-blue-500 sm:text-sm py-2"
                placeholder={`0 - ${item.total_trays}`}
                value={shipInput}
                onChange={(e) => setShipInput(e.target.value)}
              />
              <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                <span className="text-gray-500 sm:text-sm">ถาด</span>
              </div>
            </div>
          </div>
          
          <div className="flex w-full sm:w-auto gap-2 mt-1 sm:mt-0">
            <button 
              onClick={() => onShip(item, shipInput)}
              className="flex-1 sm:flex-none bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 font-medium shadow-sm flex items-center justify-center gap-2 transition-colors text-sm whitespace-nowrap"
            >
              <CheckCircle size={16} />
              ส่งสินค้า
            </button>
            <button 
              onClick={() => onReport(item)}
              className="flex-1 sm:flex-none bg-white text-red-600 border border-red-200 px-4 py-2 rounded-lg hover:bg-red-50 font-medium flex items-center justify-center gap-2 transition-colors text-sm whitespace-nowrap"
            >
              <AlertTriangle size={16} />
              แจ้งปัญหา
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};