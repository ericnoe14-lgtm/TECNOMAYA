import { useState, useEffect, useCallback } from "react";

// ═══════════════════════════════════════════════════════════════════════════════
//  INDEXEDDB — Capa de persistencia sin límites
//  Base de datos: tecnomaya_db  v1
//  Stores: "sales"  (keyPath: id)  |  "inventory"  (keyPath: id)
// ═══════════════════════════════════════════════════════════════════════════════
const DB_NAME    = "tecnomaya_db";
const DB_VERSION = 1;
let   _db        = null;   // instancia singleton

function openDB() {
  return new Promise((resolve, reject) => {
    if (_db) return resolve(_db);
    const req = indexedDB.open(DB_NAME, DB_VERSION);

    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains("sales")) {
        const s = db.createObjectStore("sales", { keyPath: "id" });
        s.createIndex("date",   "date",   { unique: false });
        s.createIndex("tipo",   "tipo",   { unique: false });
      }
      if (!db.objectStoreNames.contains("inventory")) {
        db.createObjectStore("inventory", { keyPath: "id" });
      }
    };

    req.onsuccess = (e) => { _db = e.target.result; resolve(_db); };
    req.onerror   = (e) => reject(e.target.error);
  });
}

// Leer todos los registros de un store
async function dbGetAll(store) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx  = db.transaction(store, "readonly");
    const req = tx.objectStore(store).getAll();
    req.onsuccess = () => resolve(req.result);
    req.onerror   = () => reject(req.error);
  });
}

// Insertar o actualizar un registro
async function dbPut(store, record) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx  = db.transaction(store, "readwrite");
    const req = tx.objectStore(store).put(record);
    req.onsuccess = () => resolve(req.result);
    req.onerror   = () => reject(req.error);
  });
}

// Eliminar un registro por id
async function dbDelete(store, id) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx  = db.transaction(store, "readwrite");
    const req = tx.objectStore(store).delete(id);
    req.onsuccess = () => resolve();
    req.onerror   = () => reject(req.error);
  });
}

// Insertar muchos registros de una vez (bulk seed)
async function dbBulkPut(store, records) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, "readwrite");
    const os = tx.objectStore(store);
    records.forEach(r => os.put(r));
    tx.oncomplete = () => resolve();
    tx.onerror    = () => reject(tx.error);
  });
}

// Contar registros en un store
async function dbCount(store) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx  = db.transaction(store, "readonly");
    const req = tx.objectStore(store).count();
    req.onsuccess = () => resolve(req.result);
    req.onerror   = () => reject(req.error);
  });
}

// ═══════════════════════════════════════════════════════════════════════════════
//  DATOS DE DEMO  (se cargan solo si la BD está vacía)
// ═══════════════════════════════════════════════════════════════════════════════
const DEMO_SALES = [
  { id: 1,  date:"2026-05-12", tipo:"venta",     producto:"iPhone 15",                   categoria:"Teléfonos",  qty:1, precio:14500, costo:12500, nota:"" },
  { id: 2,  date:"2026-05-12", tipo:"venta",     producto:"Cable USB-C",                 categoria:"Accesorios", qty:3, precio:120,   costo:50,    nota:"" },
  { id: 3,  date:"2026-05-13", tipo:"venta",     producto:"Samsung Galaxy A55",          categoria:"Teléfonos",  qty:1, precio:8500,  costo:7100,  nota:"" },
  { id: 4,  date:"2026-05-13", tipo:"venta",     producto:"Funda iPhone 15",             categoria:"Accesorios", qty:2, precio:220,   costo:80,    nota:"" },
  { id: 5,  date:"2026-05-14", tipo:"reparacion",producto:"Cambio pantalla iPhone 12",   categoria:"Reparación", qty:1, precio:2200,  costo:900,   nota:"Cliente: Juan Pérez" },
  { id: 6,  date:"2026-05-15", tipo:"reparacion",producto:"Limpieza laptop HP",          categoria:"Reparación", qty:1, precio:650,   costo:100,   nota:"Garantía 30 días" },
  { id: 7,  date:"2026-05-15", tipo:"venta",     producto:"AirPods Pro",                 categoria:"Accesorios", qty:1, precio:4800,  costo:3700,  nota:"" },
  { id: 8,  date:"2026-05-16", tipo:"venta",     producto:"Xiaomi Redmi 13",             categoria:"Teléfonos",  qty:2, precio:5200,  costo:4300,  nota:"" },
  { id: 9,  date:"2026-05-17", tipo:"reparacion",producto:"Cambio batería Samsung",      categoria:"Reparación", qty:1, precio:900,   costo:300,   nota:"" },
  { id: 10, date:"2026-05-18", tipo:"venta",     producto:"Protector de pantalla",       categoria:"Accesorios", qty:5, precio:95,    costo:30,    nota:"" },
  { id: 11, date:"2026-05-19", tipo:"venta",     producto:"iPhone 14 Pro",               categoria:"Teléfonos",  qty:1, precio:19000, costo:16500, nota:"" },
  { id: 12, date:"2026-05-20", tipo:"reparacion",producto:"Placa madre laptop Dell",     categoria:"Reparación", qty:1, precio:3200,  costo:1500,  nota:"Urgente" },
  { id: 13, date:"2026-05-21", tipo:"venta",     producto:"Power Bank 20000mAh",         categoria:"Accesorios", qty:2, precio:850,   costo:480,   nota:"" },
  { id: 14, date:"2026-05-22", tipo:"reparacion",producto:"Cambio pantalla Samsung A54", categoria:"Reparación", qty:1, precio:1600,  costo:650,   nota:"" },
  { id: 15, date:"2026-05-22", tipo:"venta",     producto:"Moto G84",                    categoria:"Teléfonos",  qty:1, precio:7400,  costo:6100,  nota:"" },
];

const DEMO_INVENTORY = [
  { id:1, nombre:"iPhone 15",           categoria:"Teléfonos",  stock:4,  costo:12500, precio:14500 },
  { id:2, nombre:"Samsung Galaxy A55",  categoria:"Teléfonos",  stock:6,  costo:7100,  precio:8500  },
  { id:3, nombre:"Xiaomi Redmi 13",     categoria:"Teléfonos",  stock:10, costo:4300,  precio:5200  },
  { id:4, nombre:"Moto G84",            categoria:"Teléfonos",  stock:5,  costo:6100,  precio:7400  },
  { id:5, nombre:"AirPods Pro",         categoria:"Accesorios", stock:8,  costo:3700,  precio:4800  },
  { id:6, nombre:"Cable USB-C",         categoria:"Accesorios", stock:50, costo:50,    precio:120   },
  { id:7, nombre:"Funda iPhone 15",     categoria:"Accesorios", stock:20, costo:80,    precio:220   },
  { id:8, nombre:"Protector pantalla",  categoria:"Accesorios", stock:40, costo:30,    precio:95    },
  { id:9, nombre:"Power Bank 20000mAh", categoria:"Accesorios", stock:12, costo:480,   precio:850   },
];

// ═══════════════════════════════════════════════════════════════════════════════
//  PALETA
// ═══════════════════════════════════════════════════════════════════════════════
const C = {
  bg:"#0A0E1A", card:"#111827", cardBorder:"#1E2A3A",
  accent:"#00D4FF", accentSoft:"#00D4FF22",
  green:"#00E676",  greenSoft:"#00E67622",
  orange:"#FF6D00", orangeSoft:"#FF6D0022",
  purple:"#A855F7", purpleSoft:"#A855F722",
  red:"#FF4444", text:"#E8F0FE", textMuted:"#7B8FAE", textDim:"#3D4F6E",
};

// ═══════════════════════════════════════════════════════════════════════════════
//  UTILIDADES
// ═══════════════════════════════════════════════════════════════════════════════
const fmt = (n) =>
  "L " + Number(n || 0).toLocaleString("es-HN", { minimumFractionDigits:2, maximumFractionDigits:2 });

const today = () => new Date().toISOString().split("T")[0];

const weekLabel = (d) => {
  const dt = new Date(d + "T12:00:00");
  const sw = new Date(dt);
  sw.setDate(dt.getDate() - dt.getDay());
  return sw.toLocaleDateString("es-HN", { day:"2-digit", month:"short" });
};

// ═══════════════════════════════════════════════════════════════════════════════
//  COMPONENTES UI REUTILIZABLES
// ═══════════════════════════════════════════════════════════════════════════════
function KpiCard({ icon, label, value, sub, color=C.accent, trend }) {
  return (
    <div style={{ background:C.card, border:`1px solid ${C.cardBorder}`, borderRadius:16,
      padding:"20px 22px", position:"relative", overflow:"hidden", boxShadow:`0 0 30px ${color}18` }}>
      <div style={{ position:"absolute", top:-20, right:-20, width:90, height:90,
        borderRadius:"50%", background:color+"18" }} />
      <div style={{ fontSize:26, marginBottom:6 }}>{icon}</div>
      <div style={{ color:C.textMuted, fontSize:12, fontFamily:"'Rajdhani',sans-serif",
        letterSpacing:1, textTransform:"uppercase" }}>{label}</div>
      <div style={{ color, fontSize:22, fontWeight:800, fontFamily:"'Orbitron',sans-serif",
        margin:"4px 0", wordBreak:"break-word" }}>{value}</div>
      {sub && <div style={{ color:C.textMuted, fontSize:12 }}>{sub}</div>}
      {trend !== undefined && (
        <div style={{ color:trend>=0?C.green:C.red, fontSize:12, marginTop:4, fontWeight:700 }}>
          {trend>=0?"▲":"▼"} {Math.abs(trend).toFixed(1)}% vs semana anterior
        </div>
      )}
    </div>
  );
}

function Tag({ label, color }) {
  return (
    <span style={{ background:color+"22", color, border:`1px solid ${color}44`,
      borderRadius:6, padding:"2px 10px", fontSize:11, fontWeight:700,
      fontFamily:"'Rajdhani',sans-serif", letterSpacing:0.5, textTransform:"uppercase" }}>
      {label}
    </span>
  );
}

function Input({ label, type="text", value, onChange, options, min, placeholder }) {
  const style = {
    width:"100%", background:"#0D1525", border:`1px solid ${C.cardBorder}`,
    borderRadius:8, padding:"9px 12px", color:C.text, fontSize:14,
    outline:"none", fontFamily:"'Rajdhani',sans-serif", boxSizing:"border-box", marginTop:4,
  };
  return (
    <div style={{ marginBottom:12 }}>
      <div style={{ color:C.textMuted, fontSize:12, fontFamily:"'Rajdhani',sans-serif", letterSpacing:1 }}>{label}</div>
      {options ? (
        <select value={value} onChange={e=>onChange(e.target.value)} style={style}>
          {options.map(o=><option key={o} value={o}>{o}</option>)}
        </select>
      ) : (
        <input type={type} value={value} min={min} placeholder={placeholder}
          onChange={e=>onChange(e.target.value)} style={style} />
      )}
    </div>
  );
}

function BarChart({ data, color=C.accent }) {
  const max = Math.max(...data.map(d=>d.value), 1);
  return (
    <div style={{ display:"flex", alignItems:"flex-end", gap:6, height:80, marginTop:8 }}>
      {data.map((d,i) => (
        <div key={i} style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
          <div title={fmt(d.value)} style={{
            width:"100%", height:Math.max((d.value/max)*70,3),
            background:`linear-gradient(180deg,${color},${color}66)`,
            borderRadius:"4px 4px 0 0", boxShadow:`0 0 8px ${color}55`,
            transition:"height 0.5s ease",
          }} />
          <div style={{ color:C.textMuted, fontSize:10, whiteSpace:"nowrap" }}>{d.label}</div>
        </div>
      ))}
    </div>
  );
}

function Spinner() {
  return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center",
      justifyContent:"center", height:"60vh", gap:16 }}>
      <div style={{
        width:48, height:48, border:`3px solid ${C.cardBorder}`,
        borderTop:`3px solid ${C.accent}`, borderRadius:"50%",
        animation:"spin 0.8s linear infinite",
      }} />
      <div style={{ color:C.textMuted, fontFamily:"'Rajdhani',sans-serif", letterSpacing:2 }}>
        CARGANDO BASE DE DATOS...
      </div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
//  HOOK: useDB — gestiona todo el estado sincronizado con IndexedDB
// ═══════════════════════════════════════════════════════════════════════════════
function useDB() {
  const [sales,    setSalesState]   = useState([]);
  const [inv,      setInvState]     = useState([]);
  const [loading,  setLoading]      = useState(true);
  const [dbError,  setDbError]      = useState(null);

  // ── Cargar datos al montar ──────────────────────────────────────────────────
  useEffect(() => {
    (async () => {
      try {
        // Si los stores están vacíos, cargar demo
        const [sc, ic] = await Promise.all([dbCount("sales"), dbCount("inventory")]);
        if (sc === 0) await dbBulkPut("sales",     DEMO_SALES);
        if (ic === 0) await dbBulkPut("inventory", DEMO_INVENTORY);

        const [s, i] = await Promise.all([dbGetAll("sales"), dbGetAll("inventory")]);
        setSalesState(s);
        setInvState(i);
      } catch (err) {
        setDbError("No se pudo abrir IndexedDB: " + err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // ── Operaciones de Ventas ───────────────────────────────────────────────────
  const addSale = useCallback(async (record) => {
    const r = { ...record, id: Date.now() };
    await dbPut("sales", r);
    setSalesState(prev => [...prev, r]);
  }, []);

  const deleteSale = useCallback(async (id) => {
    await dbDelete("sales", id);
    setSalesState(prev => prev.filter(s => s.id !== id));
  }, []);

  // ── Operaciones de Inventario ───────────────────────────────────────────────
  const addItem = useCallback(async (record) => {
    const r = { ...record, id: Date.now() };
    await dbPut("inventory", r);
    setInvState(prev => [...prev, r]);
  }, []);

  const deleteItem = useCallback(async (id) => {
    await dbDelete("inventory", id);
    setInvState(prev => prev.filter(i => i.id !== id));
  }, []);

  const updateItemStock = useCallback(async (id, delta) => {
    setInvState(prev => {
      const next = prev.map(i => i.id === id ? { ...i, stock:Math.max(0, i.stock + delta) } : i);
      const updated = next.find(i => i.id === id);
      if (updated) dbPut("inventory", updated);
      return next;
    });
  }, []);

  return { sales, inv, loading, dbError, addSale, deleteSale, addItem, deleteItem, updateItemStock };
}

// ═══════════════════════════════════════════════════════════════════════════════
//  PÁGINA: DASHBOARD
// ═══════════════════════════════════════════════════════════════════════════════
function Dashboard({ sales }) {
  const now        = new Date();
  const weekAgo    = new Date(now); weekAgo.setDate(now.getDate() - 7);
  const twoWksAgo  = new Date(now); twoWksAgo.setDate(now.getDate() - 14);

  const thisWeek = sales.filter(s => new Date(s.date+"T12:00:00") >= weekAgo);
  const lastWeek = sales.filter(s => {
    const d = new Date(s.date+"T12:00:00");
    return d >= twoWksAgo && d < weekAgo;
  });

  const metrics = (list) => {
    const v = list.filter(s=>s.tipo==="venta");
    const r = list.filter(s=>s.tipo==="reparacion");
    return {
      ingV:  v.reduce((a,s)=>a+s.precio*s.qty,0),
      ganV:  v.reduce((a,s)=>a+(s.precio-s.costo)*s.qty,0),
      ingR:  r.reduce((a,s)=>a+s.precio*s.qty,0),
      ganR:  r.reduce((a,s)=>a+(s.precio-s.costo)*s.qty,0),
      tx:    list.length,
    };
  };
  const tw  = metrics(thisWeek);
  const lw  = metrics(lastWeek);
  const pct = (a,b) => b===0 ? 0 : ((a-b)/b)*100;

  const prodMap = {};
  sales.filter(s=>s.tipo==="venta").forEach(s=>{
    prodMap[s.producto] = (prodMap[s.producto]||0) + (s.precio-s.costo)*s.qty;
  });
  const topProds = Object.entries(prodMap).sort((a,b)=>b[1]-a[1]).slice(0,5);

  const days = Array.from({length:7},(_,i)=>{
    const d = new Date(now); d.setDate(now.getDate()-(6-i));
    const ds = d.toISOString().split("T")[0];
    return {
      label: d.toLocaleDateString("es-HN",{weekday:"short"}).slice(0,3),
      value: sales.filter(s=>s.date===ds).reduce((a,s)=>a+s.precio*s.qty,0),
    };
  });

  const repMap = {};
  sales.filter(s=>s.tipo==="reparacion").forEach(s=>{
    repMap[s.producto] = (repMap[s.producto]||0) + (s.precio-s.costo)*s.qty;
  });
  const topReps = Object.entries(repMap).sort((a,b)=>b[1]-a[1]).slice(0,5);

  return (
    <div>
      <div style={{ marginBottom:24 }}>
        <h2 style={{ color:C.text, fontFamily:"'Orbitron',sans-serif", fontSize:18, margin:0 }}>
          📊 Dashboard Semanal
        </h2>
        <p style={{ color:C.textMuted, margin:"4px 0 0", fontSize:13 }}>
          Resumen de los últimos 7 días —{" "}
          {now.toLocaleDateString("es-HN",{weekday:"long",day:"numeric",month:"long"})}
        </p>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))", gap:14, marginBottom:24 }}>
        <KpiCard icon="📱" label="Ingresos Ventas"   value={fmt(tw.ingV)}         sub="esta semana"       color={C.accent} trend={pct(tw.ingV,lw.ingV)} />
        <KpiCard icon="💰" label="Ganancia Ventas"   value={fmt(tw.ganV)}         sub="utilidad neta"     color={C.green}  trend={pct(tw.ganV,lw.ganV)} />
        <KpiCard icon="🔧" label="Ingresos Reparac." value={fmt(tw.ingR)}         sub="esta semana"       color={C.orange} trend={pct(tw.ingR,lw.ingR)} />
        <KpiCard icon="🛠️" label="Ganancia Reparac." value={fmt(tw.ganR)}         sub="utilidad neta"     color={C.purple} trend={pct(tw.ganR,lw.ganR)} />
        <KpiCard icon="📋" label="Transacciones"     value={tw.tx}                sub="operaciones"       color={C.accent} trend={pct(tw.tx,lw.tx)} />
        <KpiCard icon="💵" label="Ganancia Total"    value={fmt(tw.ganV+tw.ganR)} sub="ventas + reparac." color={C.green} />
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14, marginBottom:24 }}>
        <div style={{ background:C.card, border:`1px solid ${C.cardBorder}`, borderRadius:16, padding:20 }}>
          <div style={{ color:C.text, fontWeight:700, fontSize:14, fontFamily:"'Rajdhani',sans-serif" }}>
            📈 Ingresos diarios (últimos 7 días)
          </div>
          <BarChart data={days} color={C.accent} />
        </div>
        <div style={{ background:C.card, border:`1px solid ${C.cardBorder}`, borderRadius:16, padding:20 }}>
          <div style={{ color:C.text, fontWeight:700, fontSize:14, fontFamily:"'Rajdhani',sans-serif", marginBottom:12 }}>
            🏆 Top Productos por Ganancia
          </div>
          {topProds.length===0 && <div style={{color:C.textMuted,fontSize:13}}>Sin datos aún</div>}
          {topProds.map(([nombre,ganancia],i)=>{
            const p = (ganancia/topProds[0][1])*100;
            return (
              <div key={nombre} style={{ marginBottom:8 }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:3 }}>
                  <span style={{ color:C.textMuted, fontSize:12 }}>{i+1}. {nombre}</span>
                  <span style={{ color:C.green, fontSize:12, fontWeight:700 }}>{fmt(ganancia)}</span>
                </div>
                <div style={{ height:4, background:C.cardBorder, borderRadius:4 }}>
                  <div style={{ width:`${p}%`, height:"100%", background:`linear-gradient(90deg,${C.green},${C.accent})`, borderRadius:4 }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ background:C.card, border:`1px solid ${C.cardBorder}`, borderRadius:16, padding:20 }}>
        <div style={{ color:C.text, fontWeight:700, fontSize:14, fontFamily:"'Rajdhani',sans-serif", marginBottom:12 }}>
          🔧 Top Reparaciones por Ganancia
        </div>
        {topReps.length===0 && <div style={{color:C.textMuted,fontSize:13}}>Sin reparaciones registradas</div>}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))", gap:10 }}>
          {topReps.map(([nombre,ganancia],i)=>(
            <div key={nombre} style={{ background:C.bg, borderRadius:10, padding:"12px 16px", border:`1px solid ${C.cardBorder}` }}>
              <div style={{ color:C.textMuted, fontSize:11 }}>#{i+1}</div>
              <div style={{ color:C.text, fontSize:13, fontWeight:700, margin:"4px 0" }}>{nombre}</div>
              <div style={{ color:C.orange, fontSize:18, fontWeight:800, fontFamily:"'Orbitron',sans-serif" }}>
                {fmt(ganancia)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
//  PÁGINA: OPERACIONES
// ═══════════════════════════════════════════════════════════════════════════════
function Ventas({ sales, addSale, deleteSale }) {
  const emptyForm = { date:today(), tipo:"venta", producto:"", categoria:"Teléfonos", qty:1, precio:"", costo:"", nota:"" };
  const [form,     setForm]     = useState(emptyForm);
  const [filter,   setFilter]   = useState("todos");
  const [search,   setSearch]   = useState("");
  const [showForm, setShowForm] = useState(false);
  const [saving,   setSaving]   = useState(false);

  const handleAdd = async () => {
    if (!form.producto || !form.precio || !form.costo) return;
    setSaving(true);
    await addSale({ ...form, qty:Number(form.qty), precio:Number(form.precio), costo:Number(form.costo) });
    setForm(emptyForm);
    setShowForm(false);
    setSaving(false);
  };

  const filtered = sales
    .filter(s => filter==="todos" || s.tipo===filter)
    .filter(s => s.producto.toLowerCase().includes(search.toLowerCase()))
    .sort((a,b) => b.date.localeCompare(a.date));

  const totalGanancia = filtered.reduce((a,s)=>(a+(s.precio-s.costo)*s.qty),0);

  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
        <h2 style={{ color:C.text, fontFamily:"'Orbitron',sans-serif", fontSize:18, margin:0 }}>
          📋 Registro de Operaciones
        </h2>
        <button onClick={()=>setShowForm(!showForm)} style={{
          background:`linear-gradient(135deg,${C.accent},#0099CC)`,
          color:"#000", border:"none", borderRadius:10,
          padding:"10px 20px", fontWeight:800, fontFamily:"'Rajdhani',sans-serif",
          cursor:"pointer", fontSize:14,
        }}>
          {showForm ? "✕ Cancelar" : "+ Nueva operación"}
        </button>
      </div>

      {showForm && (
        <div style={{ background:C.card, border:`1px solid ${C.accent}44`, borderRadius:16, padding:20, marginBottom:20 }}>
          <div style={{ color:C.accent, fontFamily:"'Rajdhani',sans-serif", fontWeight:700, marginBottom:14, fontSize:15 }}>
            Nueva operación
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))", gap:"0 16px" }}>
            <Input label="Fecha"              type="date"   value={form.date}       onChange={v=>setForm(p=>({...p,date:v}))} />
            <Input label="Tipo"                             value={form.tipo}       onChange={v=>setForm(p=>({...p,tipo:v}))}      options={["venta","reparacion"]} />
            <Input label="Producto / Servicio"              value={form.producto}   onChange={v=>setForm(p=>({...p,producto:v}))}  placeholder="Ej: iPhone 15" />
            <Input label="Categoría"                        value={form.categoria}  onChange={v=>setForm(p=>({...p,categoria:v}))} options={["Teléfonos","Accesorios","Reparación"]} />
            <Input label="Cantidad"           type="number" value={form.qty}        onChange={v=>setForm(p=>({...p,qty:v}))}       min="1" />
            <Input label="Precio de venta (L)" type="number" value={form.precio}   onChange={v=>setForm(p=>({...p,precio:v}))} />
            <Input label="Costo / insumos (L)" type="number" value={form.costo}    onChange={v=>setForm(p=>({...p,costo:v}))} />
            <Input label="Nota (opcional)"                  value={form.nota}       onChange={v=>setForm(p=>({...p,nota:v}))}      placeholder="Cliente, garantía..." />
          </div>
          <div style={{ display:"flex", gap:10, marginTop:4, alignItems:"center", flexWrap:"wrap" }}>
            {form.precio && form.costo && (
              <div style={{ background:C.greenSoft, border:`1px solid ${C.green}44`, borderRadius:8,
                padding:"8px 16px", color:C.green, fontSize:13, fontWeight:700 }}>
                Ganancia unitaria: {fmt(form.precio-form.costo)} × {form.qty} = {fmt((form.precio-form.costo)*form.qty)}
              </div>
            )}
            <button onClick={handleAdd} disabled={saving} style={{
              background:saving?"#2a3a2a":C.green, color:"#000", border:"none",
              borderRadius:8, padding:"8px 20px", fontWeight:800,
              cursor:saving?"not-allowed":"pointer", fontFamily:"'Rajdhani',sans-serif",
            }}>
              {saving ? "⏳ Guardando..." : "✓ Guardar"}
            </button>
          </div>
        </div>
      )}

      {/* Filtros */}
      <div style={{ display:"flex", gap:10, marginBottom:16, flexWrap:"wrap", alignItems:"center" }}>
        {["todos","venta","reparacion"].map(f=>(
          <button key={f} onClick={()=>setFilter(f)} style={{
            background:filter===f?C.accent:C.card,
            color:filter===f?"#000":C.textMuted,
            border:`1px solid ${filter===f?C.accent:C.cardBorder}`,
            borderRadius:8, padding:"6px 16px", cursor:"pointer",
            fontFamily:"'Rajdhani',sans-serif", fontWeight:700, fontSize:13, textTransform:"capitalize",
          }}>{f}</button>
        ))}
        <input placeholder="🔍 Buscar producto..." value={search}
          onChange={e=>setSearch(e.target.value)}
          style={{ background:C.card, border:`1px solid ${C.cardBorder}`, borderRadius:8,
            padding:"6px 14px", color:C.text, fontSize:13, outline:"none",
            fontFamily:"'Rajdhani',sans-serif" }} />
        <div style={{ marginLeft:"auto", color:C.green, fontWeight:700, fontSize:13, fontFamily:"'Rajdhani',sans-serif" }}>
          Ganancia visible: {fmt(totalGanancia)}
        </div>
      </div>

      {/* Tabla */}
      <div style={{ background:C.card, border:`1px solid ${C.cardBorder}`, borderRadius:16, overflow:"hidden" }}>
        <div style={{
          display:"grid", gridTemplateColumns:"100px 1fr 110px 55px 110px 110px 110px 36px",
          background:"#0D1525", padding:"10px 16px",
          color:C.textMuted, fontSize:11, fontFamily:"'Rajdhani',sans-serif",
          letterSpacing:1, textTransform:"uppercase",
        }}>
          {["Fecha","Producto","Tipo","Qty","Precio","Costo","Ganancia",""].map(h=><div key={h}>{h}</div>)}
        </div>
        {filtered.length===0 && (
          <div style={{ padding:30, textAlign:"center", color:C.textMuted }}>Sin registros</div>
        )}
        {filtered.map((s,i) => {
          const g = (s.precio-s.costo)*s.qty;
          return (
            <div key={s.id} style={{
              display:"grid", gridTemplateColumns:"100px 1fr 110px 55px 110px 110px 110px 36px",
              padding:"11px 16px", borderTop:`1px solid ${C.cardBorder}`,
              background:i%2===0?"transparent":"#0D152533", alignItems:"center",
            }}>
              <div style={{ color:C.textMuted, fontSize:12 }}>{s.date}</div>
              <div>
                <div style={{ color:C.text, fontSize:13, fontWeight:600 }}>{s.producto}</div>
                {s.nota && <div style={{ color:C.textDim, fontSize:11 }}>{s.nota}</div>}
              </div>
              <div><Tag label={s.tipo} color={s.tipo==="venta"?C.accent:C.orange} /></div>
              <div style={{ color:C.textMuted, fontSize:13 }}>{s.qty}</div>
              <div style={{ color:C.text, fontSize:13, fontWeight:600 }}>{fmt(s.precio*s.qty)}</div>
              <div style={{ color:C.textMuted, fontSize:13 }}>{fmt(s.costo*s.qty)}</div>
              <div style={{ color:g>=0?C.green:C.red, fontWeight:700, fontSize:13 }}>{fmt(g)}</div>
              <button onClick={()=>deleteSale(s.id)}
                style={{ background:"none", border:"none", color:C.red, cursor:"pointer", fontSize:16 }}>🗑</button>
            </div>
          );
        })}
      </div>

      {/* Total de registros */}
      <div style={{ color:C.textDim, fontSize:12, marginTop:10, textAlign:"right",
        fontFamily:"'Rajdhani',sans-serif" }}>
        {filtered.length} registros mostrados · {sales.length} total en base de datos
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
//  PÁGINA: INVENTARIO
// ═══════════════════════════════════════════════════════════════════════════════
function Inventario({ inv, addItem, deleteItem, updateItemStock }) {
  const emptyForm = { nombre:"", categoria:"Teléfonos", stock:"", costo:"", precio:"" };
  const [form,     setForm]     = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [saving,   setSaving]   = useState(false);

  const handleAdd = async () => {
    if (!form.nombre || !form.stock || !form.precio) return;
    setSaving(true);
    await addItem({ ...form, stock:Number(form.stock), costo:Number(form.costo), precio:Number(form.precio) });
    setForm(emptyForm);
    setShowForm(false);
    setSaving(false);
  };

  const totalValor     = inv.reduce((a,i)=>a+i.stock*i.costo,0);
  const totalPotencial = inv.reduce((a,i)=>a+i.stock*i.precio,0);

  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
        <h2 style={{ color:C.text, fontFamily:"'Orbitron',sans-serif", fontSize:18, margin:0 }}>
          📦 Inventario
        </h2>
        <button onClick={()=>setShowForm(!showForm)} style={{
          background:`linear-gradient(135deg,${C.purple},#7C3AED)`,
          color:"#fff", border:"none", borderRadius:10,
          padding:"10px 20px", fontWeight:800,
          fontFamily:"'Rajdhani',sans-serif", cursor:"pointer", fontSize:14,
        }}>
          {showForm ? "✕ Cancelar" : "+ Agregar producto"}
        </button>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))", gap:14, marginBottom:20 }}>
        <KpiCard icon="📦" label="Total productos"    value={inv.length}                          color={C.purple} />
        <KpiCard icon="💰" label="Valor inventario"   value={fmt(totalValor)}     sub="costo total"          color={C.orange} />
        <KpiCard icon="📈" label="Valor potencial"    value={fmt(totalPotencial)} sub="si vendes todo"       color={C.green} />
        <KpiCard icon="🏦" label="Ganancia potencial" value={fmt(totalPotencial-totalValor)} sub="margen total" color={C.accent} />
      </div>

      {showForm && (
        <div style={{ background:C.card, border:`1px solid ${C.purple}44`, borderRadius:16, padding:20, marginBottom:20 }}>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(150px,1fr))", gap:"0 16px" }}>
            <Input label="Nombre del producto"  value={form.nombre}    onChange={v=>setForm(p=>({...p,nombre:v}))}    placeholder="Ej: Samsung A35" />
            <Input label="Categoría"            value={form.categoria} onChange={v=>setForm(p=>({...p,categoria:v}))} options={["Teléfonos","Accesorios","Refacciones"]} />
            <Input label="Stock inicial"        type="number" value={form.stock}  onChange={v=>setForm(p=>({...p,stock:v}))} />
            <Input label="Costo (L)"            type="number" value={form.costo}  onChange={v=>setForm(p=>({...p,costo:v}))} />
            <Input label="Precio de venta (L)"  type="number" value={form.precio} onChange={v=>setForm(p=>({...p,precio:v}))} />
          </div>
          {form.precio && form.costo && (
            <div style={{ color:C.green, fontSize:13, fontWeight:700, marginBottom:10 }}>
              Margen: {fmt(form.precio-form.costo)} ({form.costo>0?((( form.precio-form.costo)/form.costo)*100).toFixed(1):0}%)
            </div>
          )}
          <button onClick={handleAdd} disabled={saving} style={{
            background:saving?"#2a2a3a":C.purple, color:"#fff", border:"none",
            borderRadius:8, padding:"8px 20px", fontWeight:800,
            cursor:saving?"not-allowed":"pointer", fontFamily:"'Rajdhani',sans-serif",
          }}>
            {saving?"⏳ Guardando...":"✓ Agregar"}
          </button>
        </div>
      )}

      {["Teléfonos","Accesorios","Refacciones"].map(cat=>{
        const items = inv.filter(i=>i.categoria===cat);
        if (items.length===0) return null;
        return (
          <div key={cat} style={{ marginBottom:20 }}>
            <div style={{ color:C.textMuted, fontFamily:"'Rajdhani',sans-serif", fontSize:12,
              letterSpacing:2, textTransform:"uppercase", marginBottom:8, marginTop:8 }}>{cat}</div>
            <div style={{ display:"grid", gap:8 }}>
              {items.map(item=>(
                <div key={item.id} style={{
                  background:C.card,
                  border:`1px solid ${item.stock<=2?C.red+"66":C.cardBorder}`,
                  borderRadius:12, padding:"14px 18px",
                  display:"grid", gridTemplateColumns:"1fr 110px 110px 110px 110px 60px",
                  alignItems:"center", gap:10,
                }}>
                  <div>
                    <div style={{ color:C.text, fontWeight:700, fontSize:14 }}>{item.nombre}</div>
                    {item.stock<=2 && <div style={{ color:C.red, fontSize:11, fontWeight:700 }}>⚠ STOCK BAJO</div>}
                    {item.stock===0 && <div style={{ color:C.red, fontSize:11, fontWeight:700 }}>🚫 AGOTADO</div>}
                  </div>
                  <div style={{ textAlign:"center" }}>
                    <div style={{ color:C.textMuted, fontSize:11 }}>Stock</div>
                    <div style={{ display:"flex", alignItems:"center", gap:6, justifyContent:"center", marginTop:4 }}>
                      <button onClick={()=>updateItemStock(item.id,-1)}
                        style={{ background:C.red+"33", border:"none", color:C.red,
                          borderRadius:4, width:22, height:22, cursor:"pointer", fontSize:14, lineHeight:1 }}>−</button>
                      <span style={{ color:item.stock<=2?C.red:C.text, fontWeight:800,
                        fontFamily:"'Orbitron',sans-serif", fontSize:15, minWidth:24, textAlign:"center" }}>
                        {item.stock}
                      </span>
                      <button onClick={()=>updateItemStock(item.id,1)}
                        style={{ background:C.green+"33", border:"none", color:C.green,
                          borderRadius:4, width:22, height:22, cursor:"pointer", fontSize:14, lineHeight:1 }}>+</button>
                    </div>
                  </div>
                  <div style={{ textAlign:"center" }}>
                    <div style={{ color:C.textMuted, fontSize:11 }}>Costo</div>
                    <div style={{ color:C.orange, fontWeight:700 }}>{fmt(item.costo)}</div>
                  </div>
                  <div style={{ textAlign:"center" }}>
                    <div style={{ color:C.textMuted, fontSize:11 }}>Precio</div>
                    <div style={{ color:C.text, fontWeight:700 }}>{fmt(item.precio)}</div>
                  </div>
                  <div style={{ textAlign:"center" }}>
                    <div style={{ color:C.textMuted, fontSize:11 }}>Margen</div>
                    <div style={{ color:C.green, fontWeight:700 }}>{fmt(item.precio-item.costo)}</div>
                  </div>
                  <button onClick={()=>deleteItem(item.id)}
                    style={{ background:"none", border:"none", color:C.red, cursor:"pointer", fontSize:18 }}>🗑</button>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
//  PÁGINA: REPORTES
// ═══════════════════════════════════════════════════════════════════════════════
function Reportes({ sales }) {
  const weekMap = {};
  sales.forEach(s=>{
    const wk = weekLabel(s.date);
    if (!weekMap[wk]) weekMap[wk]=[];
    weekMap[wk].push(s);
  });

  const weeks = Object.entries(weekMap).map(([label,items])=>{
    const v=items.filter(i=>i.tipo==="venta");
    const r=items.filter(i=>i.tipo==="reparacion");
    return {
      label,
      ingV: v.reduce((a,i)=>a+i.precio*i.qty,0),
      ganV: v.reduce((a,i)=>a+(i.precio-i.costo)*i.qty,0),
      ingR: r.reduce((a,i)=>a+i.precio*i.qty,0),
      ganR: r.reduce((a,i)=>a+(i.precio-i.costo)*i.qty,0),
      nV:   v.length, nR: r.length,
    };
  });

  const catMap = {};
  sales.filter(s=>s.tipo==="venta").forEach(s=>{
    catMap[s.categoria]=(catMap[s.categoria]||0)+(s.precio-s.costo)*s.qty;
  });

  const totalGeneral = sales.reduce((a,s)=>a+(s.precio-s.costo)*s.qty,0);
  const totalIngresos = sales.reduce((a,s)=>a+s.precio*s.qty,0);

  return (
    <div>
      <h2 style={{ color:C.text, fontFamily:"'Orbitron',sans-serif", fontSize:18, marginBottom:20, marginTop:0 }}>
        📆 Reportes Semanales
      </h2>

      {/* Totales históricos */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))", gap:14, marginBottom:24 }}>
        <KpiCard icon="📊" label="Ingresos históricos" value={fmt(totalIngresos)}   sub="todos los registros" color={C.accent} />
        <KpiCard icon="💵" label="Ganancia histórica"  value={fmt(totalGeneral)}    sub="todos los registros" color={C.green} />
        <KpiCard icon="📋" label="Total operaciones"   value={sales.length}         sub="registros en BD"     color={C.purple} />
        <KpiCard icon="📅" label="Semanas registradas" value={weeks.length}         sub="semanas con datos"   color={C.orange} />
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14, marginBottom:24 }}>
        <div style={{ background:C.card, border:`1px solid ${C.cardBorder}`, borderRadius:16, padding:20 }}>
          <div style={{ color:C.text, fontWeight:700, fontSize:14, fontFamily:"'Rajdhani',sans-serif" }}>
            💰 Ganancia de Ventas por Semana
          </div>
          <BarChart data={weeks.slice(-8).map(w=>({label:w.label,value:w.ganV}))} color={C.green} />
        </div>
        <div style={{ background:C.card, border:`1px solid ${C.cardBorder}`, borderRadius:16, padding:20 }}>
          <div style={{ color:C.text, fontWeight:700, fontSize:14, fontFamily:"'Rajdhani',sans-serif" }}>
            🔧 Ganancia de Reparaciones por Semana
          </div>
          <BarChart data={weeks.slice(-8).map(w=>({label:w.label,value:w.ganR}))} color={C.orange} />
        </div>
      </div>

      {/* Tabla semanal */}
      <div style={{ background:C.card, border:`1px solid ${C.cardBorder}`, borderRadius:16, overflow:"hidden", marginBottom:24 }}>
        <div style={{
          display:"grid", gridTemplateColumns:"100px 1fr 1fr 1fr 1fr 55px 55px",
          background:"#0D1525", padding:"10px 16px",
          color:C.textMuted, fontSize:11, fontFamily:"'Rajdhani',sans-serif", letterSpacing:1,
        }}>
          {["Semana","Ingresos Ventas","Ganancia Ventas","Ingresos Reparac.","Ganancia Reparac.","Ventas","Reps"].map(h=><div key={h}>{h}</div>)}
        </div>
        {weeks.length===0 && (
          <div style={{ padding:30, textAlign:"center", color:C.textMuted }}>Sin datos</div>
        )}
        {weeks.map((w,i)=>(
          <div key={w.label} style={{
            display:"grid", gridTemplateColumns:"100px 1fr 1fr 1fr 1fr 55px 55px",
            padding:"12px 16px", borderTop:`1px solid ${C.cardBorder}`,
            background:i%2===0?"transparent":"#0D152533",
          }}>
            <div style={{ color:C.accent, fontWeight:700, fontFamily:"'Orbitron',sans-serif", fontSize:11 }}>{w.label}</div>
            <div style={{ color:C.text, fontSize:13 }}>{fmt(w.ingV)}</div>
            <div style={{ color:C.green, fontWeight:700, fontSize:13 }}>{fmt(w.ganV)}</div>
            <div style={{ color:C.text, fontSize:13 }}>{fmt(w.ingR)}</div>
            <div style={{ color:C.orange, fontWeight:700, fontSize:13 }}>{fmt(w.ganR)}</div>
            <div style={{ color:C.textMuted, fontSize:13, textAlign:"center" }}>{w.nV}</div>
            <div style={{ color:C.textMuted, fontSize:13, textAlign:"center" }}>{w.nR}</div>
          </div>
        ))}
      </div>

      {/* Ganancia por categoría */}
      <div style={{ background:C.card, border:`1px solid ${C.cardBorder}`, borderRadius:16, padding:20 }}>
        <div style={{ color:C.text, fontWeight:700, fontSize:14, fontFamily:"'Rajdhani',sans-serif", marginBottom:14 }}>
          🏷 Ganancia por Categoría (histórico total)
        </div>
        {Object.keys(catMap).length===0 && <div style={{color:C.textMuted}}>Sin datos</div>}
        {Object.entries(catMap).map(([cat,val])=>{
          const total  = Object.values(catMap).reduce((a,b)=>a+b,0);
          const pctVal = (val/total)*100;
          const color  = cat==="Teléfonos"?C.accent:cat==="Accesorios"?C.purple:C.orange;
          return (
            <div key={cat} style={{ marginBottom:12 }}>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
                <span style={{ color:C.text, fontSize:14 }}>{cat}</span>
                <span style={{ color, fontWeight:700 }}>
                  {fmt(val)} <span style={{ color:C.textMuted, fontWeight:400, fontSize:12 }}>({pctVal.toFixed(1)}%)</span>
                </span>
              </div>
              <div style={{ height:6, background:C.cardBorder, borderRadius:4 }}>
                <div style={{ width:`${pctVal}%`, height:"100%", background:color,
                  borderRadius:4, boxShadow:`0 0 8px ${color}66` }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
//  APP PRINCIPAL
// ═══════════════════════════════════════════════════════════════════════════════
export default function App() {
  const [page, setPage] = useState("dashboard");
  const { sales, inv, loading, dbError, addSale, deleteSale, addItem, deleteItem, updateItemStock } = useDB();

  const nav = [
    { id:"dashboard",  icon:"📊", label:"Dashboard"   },
    { id:"ventas",     icon:"💳", label:"Operaciones"  },
    { id:"inventario", icon:"📦", label:"Inventario"   },
    { id:"reportes",   icon:"📆", label:"Reportes"     },
  ];

  const stockBajo = inv.filter(i=>i.stock<=2).length;

  if (dbError) return (
    <div style={{ background:C.bg, minHeight:"100vh", display:"flex", alignItems:"center",
      justifyContent:"center", flexDirection:"column", gap:16, fontFamily:"'Rajdhani',sans-serif" }}>
      <div style={{ fontSize:48 }}>⚠️</div>
      <div style={{ color:C.red, fontFamily:"'Orbitron',sans-serif", fontSize:18 }}>Error de base de datos</div>
      <div style={{ color:C.textMuted, maxWidth:400, textAlign:"center" }}>{dbError}</div>
      <div style={{ color:C.textDim, fontSize:12 }}>
        Verifica que tu navegador soporte IndexedDB y no estés en modo incógnito con restricciones.
      </div>
    </div>
  );

  return (
    <div style={{ background:C.bg, minHeight:"100vh", fontFamily:"'Rajdhani',sans-serif" }}>
      {/* Header */}
      <div style={{
        background:"linear-gradient(90deg,#0A0E1A,#0D1525)",
        borderBottom:`1px solid ${C.cardBorder}`,
        padding:"0 24px",
        display:"flex", alignItems:"center", justifyContent:"space-between",
        height:60, position:"sticky", top:0, zIndex:100,
        boxShadow:"0 2px 20px #00000066",
      }}>
        {/* Logo */}
        <div style={{ display:"flex", alignItems:"center", gap:14 }}>
          <div style={{
            width:36, height:36, borderRadius:10,
            background:`linear-gradient(135deg,${C.accent},#0066AA)`,
            display:"flex", alignItems:"center", justifyContent:"center",
            fontSize:18, boxShadow:`0 0 16px ${C.accent}55`,
          }}>📱</div>
          <div>
            <div style={{ color:C.text, fontFamily:"'Orbitron',sans-serif", fontWeight:900, fontSize:16, letterSpacing:2 }}>
              TECNO<span style={{ color:C.accent }}>MAYA</span>
            </div>
            <div style={{ color:C.textMuted, fontSize:10, letterSpacing:1 }}>SISTEMA DE CONTROL · IndexedDB</div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ display:"flex", gap:4 }}>
          {nav.map(n=>(
            <button key={n.id} onClick={()=>setPage(n.id)} style={{
              background:page===n.id?C.accentSoft:"transparent",
              color:page===n.id?C.accent:C.textMuted,
              border:`1px solid ${page===n.id?C.accent+"44":"transparent"}`,
              borderRadius:8, padding:"6px 14px", cursor:"pointer",
              fontFamily:"'Rajdhani',sans-serif", fontWeight:700, fontSize:13,
              transition:"all 0.2s", display:"flex", alignItems:"center", gap:6,
            }}>
              <span>{n.icon}</span>
              <span>{n.label}</span>
              {n.id==="inventario" && stockBajo>0 && (
                <span style={{ background:C.red, color:"#fff", borderRadius:10,
                  fontSize:10, padding:"1px 6px", fontWeight:800 }}>{stockBajo}</span>
              )}
            </button>
          ))}
        </nav>

        {/* Fecha + indicador BD */}
        <div style={{ display:"flex", flexDirection:"column", alignItems:"flex-end", gap:2 }}>
          <div style={{ color:C.textMuted, fontSize:12 }}>
            {new Date().toLocaleDateString("es-HN",{weekday:"long",day:"numeric",month:"long",year:"numeric"})}
          </div>
          {!loading && (
            <div style={{ color:C.green, fontSize:10, fontFamily:"'Rajdhani',sans-serif" }}>
              ● BD activa · {sales.length} ops · {inv.length} productos
            </div>
          )}
        </div>
      </div>

      {/* Contenido */}
      <div style={{ maxWidth:1200, margin:"0 auto", padding:"24px 24px 60px" }}>
        {loading ? <Spinner /> : (
          <>
            {page==="dashboard"  && <Dashboard  sales={sales} />}
            {page==="ventas"     && <Ventas      sales={sales} addSale={addSale} deleteSale={deleteSale} />}
            {page==="inventario" && <Inventario  inv={inv}     addItem={addItem} deleteItem={deleteItem} updateItemStock={updateItemStock} />}
            {page==="reportes"   && <Reportes    sales={sales} />}
          </>
        )}
      </div>
    </div>
  );
}
