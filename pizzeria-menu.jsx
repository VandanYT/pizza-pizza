import { useState, useEffect, useRef } from "react";

const ADMIN_PIN = "1234";

const DEFAULT_SETTINGS = {
  name: "Pizza Nova",
  description: "La mejor pizza artesanal de la ciudad",
  logo: "🍕",
  primaryColor: "#C0392B",
  accentColor: "#E67E22",
  bgColor: "#1a0a00",
};

const DEFAULT_PRODUCTS = [
  { id: 1, category: "combos", name: "Combo Familiar", description: "Pizza grande + 4 refrescos + pan de ajo", price: 320, image: "🍕", available: true },
  { id: 2, category: "combos", name: "Combo Pareja", description: "Pizza mediana + 2 refrescos", price: 185, image: "🍕", available: true },
  { id: 3, category: "combos", name: "Combo Personal", description: "Pizza personal + 1 refresco + palitos", price: 120, image: "🍕", available: true },
  { id: 4, category: "pizzas", name: "Margarita", description: "Salsa de tomate, mozzarella, albahaca fresca", price: 95, image: "🍕", available: true },
  { id: 5, category: "pizzas", name: "Pepperoni", description: "Salsa de tomate, mozzarella, pepperoni premium", price: 115, image: "🍕", available: true },
  { id: 6, category: "pizzas", name: "Hawaiana", description: "Salsa de tomate, mozzarella, jamón, piña", price: 110, image: "🍕", available: true },
  { id: 7, category: "pizzas", name: "BBQ Pollo", description: "Salsa BBQ, mozzarella, pollo asado, cebolla", price: 125, image: "🍕", available: true },
  { id: 8, category: "pizzas", name: "4 Quesos", description: "Mozzarella, gorgonzola, parmesano, gouda", price: 130, image: "🍕", available: false },
  { id: 9, category: "acompañamientos", name: "Pan de Ajo", description: "Pan artesanal con mantequilla de ajo y perejil", price: 35, image: "🥖", available: true },
  { id: 10, category: "acompañamientos", name: "Palitos de Queso", description: "Palitos dorados rellenos de mozzarella", price: 45, image: "🧀", available: true },
  { id: 11, category: "acompañamientos", name: "Ensalada César", description: "Lechuga romana, crutones, aderezo César", price: 55, image: "🥗", available: true },
  { id: 12, category: "acompañamientos", name: "Alitas Buffalo", description: "Alitas crujientes con salsa buffalo picante", price: 75, image: "🍗", available: true },
  { id: 13, category: "refrescos", name: "Coca-Cola", description: "350ml bien fría", price: 25, image: "🥤", available: true },
  { id: 14, category: "refrescos", name: "Sprite", description: "350ml bien fría", price: 25, image: "🥤", available: true },
  { id: 15, category: "refrescos", name: "Agua Natural", description: "500ml", price: 18, image: "💧", available: true },
  { id: 16, category: "bebidas", name: "Limonada Natural", description: "Limonada fresca con hierbabuena", price: 35, image: "🍋", available: true },
  { id: 17, category: "bebidas", name: "Té Helado", description: "Té negro con limón y menta", price: 30, image: "🧊", available: true },
  { id: 18, category: "bebidas", name: "Cerveza", description: "Botella 355ml", price: 45, image: "🍺", available: true },
];

const CATEGORIES = [
  { id: "todos", label: "Todo el Menú", icon: "🍽️" },
  { id: "combos", label: "Combos", icon: "🎁" },
  { id: "pizzas", label: "Pizzas", icon: "🍕" },
  { id: "acompañamientos", label: "Acompañamientos", icon: "🥗" },
  { id: "refrescos", label: "Refrescos", icon: "🥤" },
  { id: "bebidas", label: "Bebidas", icon: "🍹" },
];

const PAYMENT_METHODS = [
  { id: "efectivo", label: "Efectivo", icon: "💵" },
  { id: "tarjeta", label: "Tarjeta", icon: "💳" },
];

export default function App() {
  const [view, setView] = useState("menu");
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [products, setProducts] = useState(DEFAULT_PRODUCTS);
  const [cart, setCart] = useState([]);
  const [category, setCategory] = useState("todos");
  const [cartOpen, setCartOpen] = useState(false);
  const [orderStep, setOrderStep] = useState(null);
  const [orderInfo, setOrderInfo] = useState({ mesa: "", tipo: "", metodoPago: "" });
  const [orderErrors, setOrderErrors] = useState({});
  const [orders, setOrders] = useState([]);
  const [orderSuccess, setOrderSuccess] = useState(null);
  const [adminPin, setAdminPin] = useState("");
  const [adminError, setAdminError] = useState("");
  const [adminTab, setAdminTab] = useState("productos");
  const [editProduct, setEditProduct] = useState(null);
  const [newProduct, setNewProduct] = useState(null);
  const [qrCodes, setQrCodes] = useState([
    { id: 1, label: "Mesa 1", url: "https://pizzanova.mx/mesa/1", createdAt: "2024-01-15" },
    { id: 2, label: "Mesa 2", url: "https://pizzanova.mx/mesa/2", createdAt: "2024-01-15" },
  ]);
  const [newQr, setNewQr] = useState({ label: "", url: "" });
  const [editSettings, setEditSettings] = useState(null);
  const [toast, setToast] = useState(null);
  const nextOrderId = useRef(1001);
  const nextProductId = useRef(100);

  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(null), 2500);
      return () => clearTimeout(t);
    }
  }, [toast]);

  const showToast = (msg, type = "success") => setToast({ msg, type });

  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === product.id);
      if (existing) return prev.map(i => i.id === product.id ? { ...i, qty: i.qty + 1 } : i);
      return [...prev, { ...product, qty: 1 }];
    });
    showToast(`${product.name} agregado al carrito`);
  };

  const updateQty = (id, delta) => {
    setCart(prev => {
      const updated = prev.map(i => i.id === id ? { ...i, qty: Math.max(0, i.qty + delta) } : i);
      return updated.filter(i => i.qty > 0);
    });
  };

  const removeFromCart = (id) => setCart(prev => prev.filter(i => i.id !== id));

  const cartTotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const cartCount = cart.reduce((s, i) => s + i.qty, 0);

  const filtered = category === "todos"
    ? products
    : products.filter(p => p.category === category);

  const validateOrder = () => {
    const errs = {};
    if (!orderInfo.mesa.trim()) errs.mesa = "Especifica el número de mesa";
    if (!orderInfo.tipo) errs.tipo = "Indica si es para comer aquí o para llevar";
    if (!orderInfo.metodoPago) errs.metodoPago = "Selecciona un método de pago";
    setOrderErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const submitOrder = () => {
    if (!validateOrder()) return;
    const id = nextOrderId.current++;
    const order = {
      id,
      items: [...cart],
      total: cartTotal,
      mesa: orderInfo.mesa,
      tipo: orderInfo.tipo,
      metodoPago: orderInfo.metodoPago,
      status: "nueva",
      createdAt: new Date().toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" }),
    };
    setOrders(prev => [order, ...prev]);
    setOrderSuccess(order);
    setCart([]);
    setOrderInfo({ mesa: "", tipo: "", metodoPago: "" });
    setOrderStep(null);
    setCartOpen(false);
    showToast("¡Orden enviada a cocina!", "success");
  };

  const adminLogin = () => {
    if (adminPin === ADMIN_PIN) {
      setView("admin");
      setAdminPin("");
      setAdminError("");
    } else {
      setAdminError("PIN incorrecto");
    }
  };

  const saveProduct = (prod) => {
    if (prod.id) {
      setProducts(prev => prev.map(p => p.id === prod.id ? prod : p));
      showToast("Producto actualizado");
    } else {
      setProducts(prev => [...prev, { ...prod, id: nextProductId.current++ }]);
      showToast("Producto agregado");
    }
    setEditProduct(null);
    setNewProduct(null);
  };

  const deleteProduct = (id) => {
    setProducts(prev => prev.filter(p => p.id !== id));
    showToast("Producto eliminado");
  };

  const toggleAvailable = (id) => {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, available: !p.available } : p));
  };

  const addQr = () => {
    if (!newQr.label || !newQr.url) return;
    setQrCodes(prev => [...prev, { id: Date.now(), ...newQr, createdAt: new Date().toLocaleDateString("es-MX") }]);
    setNewQr({ label: "", url: "" });
    showToast("Código QR creado");
  };

  const deleteQr = (id) => {
    setQrCodes(prev => prev.filter(q => q.id !== id));
    showToast("Código QR eliminado");
  };

  const primaryHex = settings.primaryColor;

  return (
    <div style={{ fontFamily: "'Georgia', serif", background: settings.bgColor, minHeight: "100vh", color: "#fff", position: "relative" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700;900&family=Lato:wght@300;400;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: ${settings.bgColor}; }
        .pf { font-family: 'Playfair Display', serif; }
        .lt { font-family: 'Lato', sans-serif; }
        .btn-primary { background: ${primaryHex}; color: #fff; border: none; border-radius: 8px; padding: 12px 24px; cursor: pointer; font-family: 'Lato', sans-serif; font-weight: 700; font-size: 14px; letter-spacing: 0.5px; transition: filter 0.2s; }
        .btn-primary:hover { filter: brightness(1.15); }
        .btn-outline { background: transparent; color: ${primaryHex}; border: 1.5px solid ${primaryHex}; border-radius: 8px; padding: 10px 20px; cursor: pointer; font-family: 'Lato', sans-serif; font-weight: 700; font-size: 13px; transition: all 0.2s; }
        .btn-outline:hover { background: ${primaryHex}; color: #fff; }
        .card { background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1); border-radius: 16px; }
        .input-field { background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.2); border-radius: 8px; padding: 10px 14px; color: #fff; font-family: 'Lato', sans-serif; font-size: 14px; width: 100%; outline: none; }
        .input-field:focus { border-color: ${primaryHex}; }
        .input-field::placeholder { color: rgba(255,255,255,0.4); }
        .badge { background: ${primaryHex}; color: #fff; border-radius: 50%; width: 20px; height: 20px; font-size: 11px; font-weight: 700; display: flex; align-items: center; justify-content: center; font-family: 'Lato', sans-serif; }
        .tab-btn { background: transparent; border: none; color: rgba(255,255,255,0.5); padding: 8px 16px; cursor: pointer; font-family: 'Lato', sans-serif; font-size: 13px; font-weight: 700; border-bottom: 2px solid transparent; transition: all 0.2s; }
        .tab-btn.active { color: #fff; border-bottom-color: ${primaryHex}; }
        .overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.7); z-index: 50; display: flex; align-items: flex-end; justify-content: center; }
        .drawer { background: #1a0800; border-radius: 20px 20px 0 0; width: 100%; max-width: 640px; padding: 24px; max-height: 85vh; overflow-y: auto; }
        .order-card { background: rgba(255,255,255,0.05); border-radius: 12px; padding: 16px; border-left: 3px solid ${primaryHex}; }
        .chip { background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2); border-radius: 20px; padding: 8px 16px; cursor: pointer; font-family: 'Lato', sans-serif; font-size: 13px; transition: all 0.2s; white-space: nowrap; }
        .chip.selected { background: ${primaryHex}; border-color: ${primaryHex}; color: #fff; }
        .admin-panel { background: #fff; min-height: 100vh; color: #1a0a00; }
        .admin-input { background: #f8f5f0; border: 1px solid #ddd; border-radius: 8px; padding: 10px 14px; color: #333; font-family: 'Lato', sans-serif; font-size: 14px; width: 100%; outline: none; }
        .admin-input:focus { border-color: ${primaryHex}; }
        .toggle { width: 44px; height: 24px; border-radius: 12px; border: none; cursor: pointer; position: relative; transition: background 0.2s; }
        .toggle::after { content: ''; position: absolute; top: 3px; left: 3px; width: 18px; height: 18px; border-radius: 50%; background: #fff; transition: transform 0.2s; }
        .toggle.on { background: #22c55e; }
        .toggle.on::after { transform: translateX(20px); }
        .toggle.off { background: #ef4444; }
        .qr-placeholder { width: 120px; height: 120px; background: #f0e8dc; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 48px; }
      `}</style>

      {/* TOAST */}
      {toast && (
        <div style={{ position: "fixed", top: 20, left: "50%", transform: "translateX(-50%)", background: toast.type === "success" ? "#22c55e" : "#ef4444", color: "#fff", padding: "12px 24px", borderRadius: 24, zIndex: 999, fontFamily: "'Lato', sans-serif", fontSize: 14, fontWeight: 700, boxShadow: "0 4px 20px rgba(0,0,0,0.3)" }}>
          {toast.msg}
        </div>
      )}

      {/* ORDER SUCCESS MODAL */}
      {orderSuccess && (
        <div className="overlay" onClick={() => setOrderSuccess(null)}>
          <div className="drawer" style={{ background: "#0d0500", textAlign: "center" }} onClick={e => e.stopPropagation()}>
            <div style={{ fontSize: 64, marginBottom: 16 }}>✅</div>
            <h2 className="pf" style={{ fontSize: 28, color: "#fff", marginBottom: 8 }}>¡Orden Enviada!</h2>
            <p className="lt" style={{ color: "rgba(255,255,255,0.6)", marginBottom: 24 }}>Tu pedido ha llegado a la cocina</p>
            <div className="card" style={{ padding: 20, marginBottom: 24, textAlign: "left" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
                <span className="lt" style={{ color: "rgba(255,255,255,0.5)", fontSize: 13 }}>Número de orden</span>
                <span className="pf" style={{ fontSize: 22, color: primaryHex }}>#{orderSuccess.id}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span className="lt" style={{ color: "rgba(255,255,255,0.5)", fontSize: 13 }}>Mesa</span>
                <span className="lt" style={{ fontWeight: 700 }}>{orderSuccess.mesa}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span className="lt" style={{ color: "rgba(255,255,255,0.5)", fontSize: 13 }}>Tipo</span>
                <span className="lt" style={{ fontWeight: 700 }}>{orderSuccess.tipo === "aqui" ? "Para comer aquí" : "Para llevar"}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span className="lt" style={{ color: "rgba(255,255,255,0.5)", fontSize: 13 }}>Pago</span>
                <span className="lt" style={{ fontWeight: 700 }}>{orderSuccess.metodoPago === "efectivo" ? "💵 Efectivo" : "💳 Tarjeta"}</span>
              </div>
              <div style={{ borderTop: "1px solid rgba(255,255,255,0.1)", paddingTop: 12, marginTop: 12, display: "flex", justifyContent: "space-between" }}>
                <span className="lt" style={{ color: "rgba(255,255,255,0.5)", fontSize: 13 }}>Total</span>
                <span className="pf" style={{ fontSize: 20, color: primaryHex }}>${orderSuccess.total.toFixed(2)}</span>
              </div>
            </div>
            <button className="btn-primary" style={{ width: "100%" }} onClick={() => setOrderSuccess(null)}>Cerrar</button>
          </div>
        </div>
      )}

      {/* ===================== ADMIN VIEW ===================== */}
      {view === "admin" && (
        <div className="admin-panel">
          <div style={{ background: primaryHex, padding: "16px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div>
              <div className="pf" style={{ color: "#fff", fontSize: 20, fontWeight: 700 }}>Panel Administrador</div>
              <div className="lt" style={{ color: "rgba(255,255,255,0.7)", fontSize: 12 }}>{settings.name}</div>
            </div>
            <button onClick={() => setView("menu")} style={{ background: "rgba(255,255,255,0.2)", border: "none", color: "#fff", padding: "8px 16px", borderRadius: 8, cursor: "pointer", fontFamily: "'Lato', sans-serif", fontWeight: 700, fontSize: 13 }}>← Ir al Menú</button>
          </div>

          <div style={{ display: "flex", borderBottom: "1px solid #eee", padding: "0 24px", overflowX: "auto" }}>
            {["productos", "ordenes", "qr", "ajustes"].map(t => (
              <button key={t} className={`tab-btn ${adminTab === t ? "active" : ""}`} style={{ color: adminTab === t ? primaryHex : "#888", borderBottomColor: adminTab === t ? primaryHex : "transparent" }} onClick={() => setAdminTab(t)}>
                {t === "productos" ? "📋 Productos" : t === "ordenes" ? "🧾 Órdenes" : t === "qr" ? "📱 Códigos QR" : "⚙️ Ajustes"}
              </button>
            ))}
          </div>

          <div style={{ padding: 24, maxWidth: 900, margin: "0 auto" }}>

            {/* ---- PRODUCTOS TAB ---- */}
            {adminTab === "productos" && (
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                  <h2 className="pf" style={{ fontSize: 22, color: "#1a0a00" }}>Gestión de Productos</h2>
                  <button className="btn-primary" onClick={() => setNewProduct({ id: null, name: "", description: "", price: "", category: "pizzas", image: "🍕", available: true })}>+ Nuevo Producto</button>
                </div>

                {/* PRODUCT FORM */}
                {(editProduct || newProduct) && (() => {
                  const prod = editProduct || newProduct;
                  const setProd = editProduct ? setEditProduct : setNewProduct;
                  return (
                    <div style={{ background: "#fff8f0", border: `2px solid ${primaryHex}`, borderRadius: 12, padding: 20, marginBottom: 24 }}>
                      <h3 className="pf" style={{ color: primaryHex, marginBottom: 16 }}>{prod.id ? "Editar Producto" : "Nuevo Producto"}</h3>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                        <div>
                          <label className="lt" style={{ fontSize: 12, color: "#666", display: "block", marginBottom: 4 }}>Nombre</label>
                          <input className="admin-input" value={prod.name} onChange={e => setProd({ ...prod, name: e.target.value })} placeholder="Nombre del producto" />
                        </div>
                        <div>
                          <label className="lt" style={{ fontSize: 12, color: "#666", display: "block", marginBottom: 4 }}>Precio ($MXN)</label>
                          <input className="admin-input" type="number" value={prod.price} onChange={e => setProd({ ...prod, price: Number(e.target.value) })} placeholder="0.00" />
                        </div>
                        <div style={{ gridColumn: "1/-1" }}>
                          <label className="lt" style={{ fontSize: 12, color: "#666", display: "block", marginBottom: 4 }}>Descripción</label>
                          <input className="admin-input" value={prod.description} onChange={e => setProd({ ...prod, description: e.target.value })} placeholder="Describe el producto" />
                        </div>
                        <div>
                          <label className="lt" style={{ fontSize: 12, color: "#666", display: "block", marginBottom: 4 }}>Categoría</label>
                          <select className="admin-input" value={prod.category} onChange={e => setProd({ ...prod, category: e.target.value })}>
                            <option value="combos">Combos</option>
                            <option value="pizzas">Pizzas</option>
                            <option value="acompañamientos">Acompañamientos</option>
                            <option value="refrescos">Refrescos</option>
                            <option value="bebidas">Bebidas</option>
                          </select>
                        </div>
                        <div>
                          <label className="lt" style={{ fontSize: 12, color: "#666", display: "block", marginBottom: 4 }}>Emoji / Icono</label>
                          <input className="admin-input" value={prod.image} onChange={e => setProd({ ...prod, image: e.target.value })} placeholder="🍕" />
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
                        <button className="btn-primary" onClick={() => saveProduct(prod)}>Guardar</button>
                        <button className="btn-outline" style={{ color: "#666", borderColor: "#ccc" }} onClick={() => { setEditProduct(null); setNewProduct(null); }}>Cancelar</button>
                      </div>
                    </div>
                  );
                })()}

                {/* PRODUCTS LIST */}
                {CATEGORIES.filter(c => c.id !== "todos").map(cat => {
                  const catProducts = products.filter(p => p.category === cat.id);
                  if (!catProducts.length) return null;
                  return (
                    <div key={cat.id} style={{ marginBottom: 24 }}>
                      <h3 className="pf" style={{ fontSize: 16, color: "#333", marginBottom: 10, paddingBottom: 6, borderBottom: "1px solid #eee" }}>{cat.icon} {cat.label}</h3>
                      {catProducts.map(p => (
                        <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0", borderBottom: "1px solid #f5f5f5" }}>
                          <span style={{ fontSize: 28 }}>{p.image}</span>
                          <div style={{ flex: 1 }}>
                            <div className="lt" style={{ fontWeight: 700, color: "#1a0a00", fontSize: 14 }}>{p.name}</div>
                            <div className="lt" style={{ color: "#888", fontSize: 12 }}>{p.description}</div>
                            <div className="pf" style={{ color: primaryHex, fontSize: 15, marginTop: 2 }}>${p.price}</div>
                          </div>
                          <button className={`toggle ${p.available ? "on" : "off"}`} onClick={() => toggleAvailable(p.id)} title={p.available ? "Disponible" : "Agotado"} />
                          <button onClick={() => setEditProduct(p)} style={{ background: "#f0f0f0", border: "none", borderRadius: 8, padding: "6px 12px", cursor: "pointer", fontFamily: "'Lato', sans-serif", fontSize: 12 }}>✏️ Editar</button>
                          <button onClick={() => deleteProduct(p.id)} style={{ background: "#fee", border: "none", borderRadius: 8, padding: "6px 12px", cursor: "pointer", fontFamily: "'Lato', sans-serif", fontSize: 12, color: "#c00" }}>🗑️ Borrar</button>
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>
            )}

            {/* ---- ORDENES TAB ---- */}
            {adminTab === "ordenes" && (
              <div>
                <h2 className="pf" style={{ fontSize: 22, color: "#1a0a00", marginBottom: 20 }}>Control de Órdenes</h2>
                {orders.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "60px 0", color: "#aaa" }}>
                    <div style={{ fontSize: 48, marginBottom: 12 }}>🍽️</div>
                    <div className="lt" style={{ fontSize: 15 }}>Aún no hay órdenes registradas</div>
                  </div>
                ) : orders.map(o => (
                  <div key={o.id} style={{ background: "#fff8f0", border: "1px solid #f0e0cc", borderRadius: 12, padding: 20, marginBottom: 16, borderLeft: `4px solid ${primaryHex}` }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                      <div>
                        <div className="pf" style={{ fontSize: 20, color: primaryHex }}>Orden #{o.id}</div>
                        <div className="lt" style={{ fontSize: 12, color: "#888" }}>{o.createdAt}</div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <div style={{ background: o.tipo === "aqui" ? "#dbeafe" : "#dcfce7", color: o.tipo === "aqui" ? "#1d4ed8" : "#166534", borderRadius: 20, padding: "4px 12px", fontSize: 12, fontFamily: "'Lato', sans-serif", fontWeight: 700 }}>
                          {o.tipo === "aqui" ? "🪑 Comer aquí" : "🥡 Para llevar"}
                        </div>
                        <div className="lt" style={{ marginTop: 4, fontSize: 13, fontWeight: 700, color: "#555" }}>Mesa: {o.mesa}</div>
                      </div>
                    </div>
                    <div style={{ borderTop: "1px solid #eee", paddingTop: 12 }}>
                      {o.items.map(item => (
                        <div key={item.id} className="lt" style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "#333", marginBottom: 4 }}>
                          <span>{item.image} {item.name} ×{item.qty}</span>
                          <span>${(item.price * item.qty).toFixed(2)}</span>
                        </div>
                      ))}
                      <div style={{ display: "flex", justifyContent: "space-between", borderTop: "1px solid #eee", marginTop: 8, paddingTop: 8 }}>
                        <span className="lt" style={{ fontWeight: 700, color: "#333" }}>Total — {o.metodoPago === "efectivo" ? "💵 Efectivo" : "💳 Tarjeta"}</span>
                        <span className="pf" style={{ fontSize: 18, color: primaryHex }}>${o.total.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* ---- QR TAB ---- */}
            {adminTab === "qr" && (
              <div>
                <h2 className="pf" style={{ fontSize: 22, color: "#1a0a00", marginBottom: 20 }}>Gestión de Códigos QR</h2>
                <div style={{ background: "#fff8f0", border: `2px solid ${primaryHex}`, borderRadius: 12, padding: 20, marginBottom: 24 }}>
                  <h3 className="pf" style={{ color: primaryHex, marginBottom: 12 }}>Crear nuevo código QR</h3>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: 12, marginBottom: 12 }}>
                    <div>
                      <label className="lt" style={{ fontSize: 12, color: "#666", display: "block", marginBottom: 4 }}>Etiqueta</label>
                      <input className="admin-input" value={newQr.label} onChange={e => setNewQr({ ...newQr, label: e.target.value })} placeholder="Ej: Mesa 5, Terraza, Barra" />
                    </div>
                    <div>
                      <label className="lt" style={{ fontSize: 12, color: "#666", display: "block", marginBottom: 4 }}>URL del menú</label>
                      <input className="admin-input" value={newQr.url} onChange={e => setNewQr({ ...newQr, url: e.target.value })} placeholder="https://pizzanova.mx/mesa/5" />
                    </div>
                  </div>
                  <button className="btn-primary" onClick={addQr}>Crear código QR</button>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16 }}>
                  {qrCodes.map(qr => (
                    <div key={qr.id} style={{ background: "#fff", border: "1px solid #e0d0c0", borderRadius: 12, padding: 20, textAlign: "center" }}>
                      <div className="qr-placeholder" style={{ margin: "0 auto 12px" }}>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 3, width: 72 }}>
                          {[...Array(9)].map((_, i) => (
                            <div key={i} style={{ width: 20, height: 20, background: i === 4 ? "#fff" : "#1a0a00", borderRadius: [0, 2, 8].includes(i) ? 4 : 0 }} />
                          ))}
                        </div>
                      </div>
                      <div className="pf" style={{ fontWeight: 700, color: "#1a0a00", fontSize: 15, marginBottom: 4 }}>{qr.label}</div>
                      <div className="lt" style={{ fontSize: 11, color: "#999", marginBottom: 4, wordBreak: "break-all" }}>{qr.url}</div>
                      <div className="lt" style={{ fontSize: 11, color: "#bbb", marginBottom: 12 }}>Creado: {qr.createdAt}</div>
                      <button onClick={() => deleteQr(qr.id)} style={{ background: "#fee", border: "none", borderRadius: 8, padding: "6px 16px", cursor: "pointer", color: "#c00", fontFamily: "'Lato', sans-serif", fontSize: 12, fontWeight: 700 }}>🗑️ Eliminar</button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ---- AJUSTES TAB ---- */}
            {adminTab === "ajustes" && (() => {
              const s = editSettings || settings;
              const setS = editSettings ? setEditSettings : (v) => setEditSettings(v || settings);
              return (
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                    <h2 className="pf" style={{ fontSize: 22, color: "#1a0a00" }}>Ajustes del Restaurante</h2>
                    {!editSettings && <button className="btn-primary" onClick={() => setEditSettings({ ...settings })}>Editar ajustes</button>}
                  </div>
                  <div style={{ background: "#fff8f0", border: "1px solid #e0d0c0", borderRadius: 12, padding: 24 }}>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                      <div>
                        <label className="lt" style={{ fontSize: 12, color: "#666", display: "block", marginBottom: 4 }}>Logo (emoji)</label>
                        <input className="admin-input" value={s.logo} onChange={e => setS({ ...s, logo: e.target.value })} disabled={!editSettings} style={{ fontSize: 24 }} />
                      </div>
                      <div>
                        <label className="lt" style={{ fontSize: 12, color: "#666", display: "block", marginBottom: 4 }}>Nombre del restaurante</label>
                        <input className="admin-input" value={s.name} onChange={e => setS({ ...s, name: e.target.value })} disabled={!editSettings} />
                      </div>
                      <div style={{ gridColumn: "1/-1" }}>
                        <label className="lt" style={{ fontSize: 12, color: "#666", display: "block", marginBottom: 4 }}>Descripción</label>
                        <input className="admin-input" value={s.description} onChange={e => setS({ ...s, description: e.target.value })} disabled={!editSettings} />
                      </div>
                      <div>
                        <label className="lt" style={{ fontSize: 12, color: "#666", display: "block", marginBottom: 4 }}>Color principal</label>
                        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                          <input type="color" value={s.primaryColor} onChange={e => setS({ ...s, primaryColor: e.target.value })} disabled={!editSettings} style={{ width: 44, height: 36, border: "1px solid #ddd", borderRadius: 8, cursor: editSettings ? "pointer" : "default" }} />
                          <input className="admin-input" value={s.primaryColor} onChange={e => setS({ ...s, primaryColor: e.target.value })} disabled={!editSettings} style={{ flex: 1 }} />
                        </div>
                      </div>
                      <div>
                        <label className="lt" style={{ fontSize: 12, color: "#666", display: "block", marginBottom: 4 }}>Color de fondo</label>
                        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                          <input type="color" value={s.bgColor} onChange={e => setS({ ...s, bgColor: e.target.value })} disabled={!editSettings} style={{ width: 44, height: 36, border: "1px solid #ddd", borderRadius: 8, cursor: editSettings ? "pointer" : "default" }} />
                          <input className="admin-input" value={s.bgColor} onChange={e => setS({ ...s, bgColor: e.target.value })} disabled={!editSettings} style={{ flex: 1 }} />
                        </div>
                      </div>
                    </div>
                    {editSettings && (
                      <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
                        <button className="btn-primary" onClick={() => { setSettings(editSettings); setEditSettings(null); showToast("Ajustes guardados"); }}>Guardar cambios</button>
                        <button className="btn-outline" style={{ color: "#666", borderColor: "#ccc" }} onClick={() => setEditSettings(null)}>Cancelar</button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* ===================== ADMIN LOGIN ===================== */}
      {view === "adminLogin" && (
        <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
          <div className="card" style={{ padding: 40, maxWidth: 360, width: "100%", textAlign: "center" }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>{settings.logo}</div>
            <h2 className="pf" style={{ fontSize: 24, marginBottom: 4 }}>Acceso Administrador</h2>
            <p className="lt" style={{ color: "rgba(255,255,255,0.5)", fontSize: 13, marginBottom: 24 }}>Ingresa tu PIN de administrador</p>
            <input className="input-field" type="password" inputMode="numeric" maxLength={4} value={adminPin} onChange={e => setAdminPin(e.target.value)} onKeyDown={e => e.key === "Enter" && adminLogin()} placeholder="••••" style={{ textAlign: "center", fontSize: 24, letterSpacing: 12, marginBottom: 8 }} />
            {adminError && <div className="lt" style={{ color: "#f87171", fontSize: 13, marginBottom: 12 }}>{adminError}</div>}
            <div style={{ marginTop: 16, display: "flex", gap: 10 }}>
              <button className="btn-primary" style={{ flex: 1 }} onClick={adminLogin}>Entrar</button>
              <button className="btn-outline" style={{ flex: 1 }} onClick={() => setView("menu")}>Cancelar</button>
            </div>
            <p className="lt" style={{ marginTop: 16, fontSize: 11, color: "rgba(255,255,255,0.25)" }}>PIN demo: 1234</p>
          </div>
        </div>
      )}

      {/* ===================== MENU VIEW ===================== */}
      {view === "menu" && (
        <>
          {/* HEADER */}
          <div style={{ background: `linear-gradient(180deg, rgba(0,0,0,0.8) 0%, transparent 100%)`, padding: "20px 20px 0", position: "sticky", top: 0, zIndex: 30, backdropFilter: "blur(10px)" }}>
            <div style={{ maxWidth: 700, margin: "0 auto" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontSize: 36 }}>{settings.logo}</span>
                  <div>
                    <div className="pf" style={{ fontSize: 20, fontWeight: 900, letterSpacing: "-0.5px" }}>{settings.name}</div>
                    <div className="lt" style={{ fontSize: 11, color: "rgba(255,255,255,0.5)" }}>{settings.description}</div>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  <button onClick={() => setView("adminLogin")} style={{ background: "rgba(255,255,255,0.1)", border: "none", color: "rgba(255,255,255,0.5)", borderRadius: 8, padding: "6px 10px", cursor: "pointer", fontSize: 16 }} title="Admin">⚙️</button>
                  <button onClick={() => setCartOpen(true)} style={{ background: primaryHex, border: "none", borderRadius: 12, padding: "10px 16px", cursor: "pointer", display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
                    <span style={{ fontSize: 18 }}>🛒</span>
                    {cartCount > 0 && <div className="badge" style={{ position: "absolute", top: -6, right: -6 }}>{cartCount}</div>}
                    {cartCount > 0 && <span className="lt" style={{ color: "#fff", fontWeight: 700, fontSize: 13 }}>${cartTotal.toFixed(2)}</span>}
                  </button>
                </div>
              </div>

              {/* CATEGORY FILTER */}
              <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 16, scrollbarWidth: "none" }}>
                {CATEGORIES.map(c => (
                  <button key={c.id} className={`chip ${category === c.id ? "selected" : ""}`} onClick={() => setCategory(c.id)}>
                    {c.icon} {c.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* PRODUCTS GRID */}
          <div style={{ padding: "16px 20px 120px", maxWidth: 700, margin: "0 auto" }}>
            {CATEGORIES.filter(c => c.id !== "todos").map(cat => {
              const catProds = filtered.filter(p => p.category === cat.id);
              if (!catProds.length) return null;
              return (
                <div key={cat.id} style={{ marginBottom: 32 }}>
                  {category === "todos" && (
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
                      <span style={{ fontSize: 20 }}>{cat.icon}</span>
                      <h2 className="pf" style={{ fontSize: 20, fontWeight: 700 }}>{cat.label}</h2>
                      <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.1)", marginLeft: 8 }} />
                    </div>
                  )}
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                    {catProds.map(p => (
                      <div key={p.id} className="card" style={{ padding: 16, position: "relative", opacity: p.available ? 1 : 0.5, transition: "transform 0.15s", cursor: p.available ? "pointer" : "default" }}
                        onClick={() => p.available && addToCart(p)}>
                        {!p.available && (
                          <div style={{ position: "absolute", top: 10, right: 10, background: "#ef4444", color: "#fff", fontSize: 10, fontWeight: 700, padding: "3px 8px", borderRadius: 20, fontFamily: "'Lato', sans-serif" }}>AGOTADO</div>
                        )}
                        <div style={{ fontSize: 40, marginBottom: 10, textAlign: "center" }}>{p.image}</div>
                        <div className="pf" style={{ fontSize: 15, fontWeight: 700, marginBottom: 4, lineHeight: 1.2 }}>{p.name}</div>
                        <div className="lt" style={{ fontSize: 11, color: "rgba(255,255,255,0.5)", marginBottom: 10, lineHeight: 1.4 }}>{p.description}</div>
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                          <span className="pf" style={{ fontSize: 18, color: primaryHex, fontWeight: 700 }}>${p.price}</span>
                          {p.available && (
                            <div style={{ background: primaryHex, borderRadius: 8, width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, color: "#fff" }}>+</div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* CART DRAWER */}
          {cartOpen && (
            <div className="overlay" onClick={() => { setCartOpen(false); setOrderStep(null); }}>
              <div className="drawer" onClick={e => e.stopPropagation()}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
                  <h2 className="pf" style={{ fontSize: 22 }}>
                    {orderStep === "detalles" ? "📋 Detalles del pedido" : orderStep === "pago" ? "💳 Método de pago" : "🛒 Tu carrito"}
                  </h2>
                  <button onClick={() => { setCartOpen(false); setOrderStep(null); }} style={{ background: "rgba(255,255,255,0.1)", border: "none", color: "#fff", borderRadius: 8, padding: "6px 12px", cursor: "pointer", fontFamily: "'Lato', sans-serif" }}>✕</button>
                </div>

                {/* STEP: CART ITEMS */}
                {!orderStep && (
                  <>
                    {cart.length === 0 ? (
                      <div style={{ textAlign: "center", padding: "40px 0" }}>
                        <div style={{ fontSize: 48, marginBottom: 12 }}>🛒</div>
                        <div className="lt" style={{ color: "rgba(255,255,255,0.5)" }}>Tu carrito está vacío</div>
                      </div>
                    ) : (
                      <>
                        {cart.map(item => (
                          <div key={item.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
                            <span style={{ fontSize: 28 }}>{item.image}</span>
                            <div style={{ flex: 1 }}>
                              <div className="lt" style={{ fontWeight: 700, fontSize: 14 }}>{item.name}</div>
                              <div className="lt" style={{ color: primaryHex, fontSize: 13 }}>${item.price} c/u</div>
                            </div>
                            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                              <button onClick={() => updateQty(item.id, -1)} style={{ width: 28, height: 28, border: "1px solid rgba(255,255,255,0.2)", background: "transparent", color: "#fff", borderRadius: 8, cursor: "pointer", fontSize: 16 }}>−</button>
                              <span className="lt" style={{ fontWeight: 700, minWidth: 20, textAlign: "center" }}>{item.qty}</span>
                              <button onClick={() => updateQty(item.id, 1)} style={{ width: 28, height: 28, background: primaryHex, border: "none", color: "#fff", borderRadius: 8, cursor: "pointer", fontSize: 16 }}>+</button>
                              <button onClick={() => removeFromCart(item.id)} style={{ background: "rgba(239,68,68,0.15)", border: "none", color: "#f87171", borderRadius: 8, padding: "4px 8px", cursor: "pointer", fontSize: 14 }}>🗑️</button>
                            </div>
                          </div>
                        ))}
                        <div style={{ display: "flex", justifyContent: "space-between", padding: "16px 0", borderTop: "1px solid rgba(255,255,255,0.15)" }}>
                          <span className="lt" style={{ fontWeight: 700 }}>Total ({cartCount} productos)</span>
                          <span className="pf" style={{ fontSize: 22, color: primaryHex }}>${cartTotal.toFixed(2)}</span>
                        </div>
                        <button className="btn-primary" style={{ width: "100%", padding: "14px" }} onClick={() => setOrderStep("detalles")}>Continuar al pedido →</button>
                      </>
                    )}
                  </>
                )}

                {/* STEP: ORDER DETAILS */}
                {orderStep === "detalles" && (
                  <div>
                    <p className="lt" style={{ color: "rgba(255,255,255,0.5)", fontSize: 13, marginBottom: 20 }}>Completa los datos de tu orden antes de continuar al pago.</p>

                    <div style={{ marginBottom: 20 }}>
                      <label className="lt" style={{ display: "block", fontSize: 13, fontWeight: 700, marginBottom: 8, color: "#fff" }}>Número de mesa *</label>
                      <input className="input-field" value={orderInfo.mesa} onChange={e => setOrderInfo({ ...orderInfo, mesa: e.target.value })} placeholder="Ej: Mesa 3, Barra, Terraza..." />
                      {orderErrors.mesa && <div className="lt" style={{ color: "#f87171", fontSize: 12, marginTop: 4 }}>⚠️ {orderErrors.mesa}</div>}
                    </div>

                    <div style={{ marginBottom: 24 }}>
                      <label className="lt" style={{ display: "block", fontSize: 13, fontWeight: 700, marginBottom: 8, color: "#fff" }}>Tipo de orden *</label>
                      <div style={{ display: "flex", gap: 10 }}>
                        <button className={`chip ${orderInfo.tipo === "aqui" ? "selected" : ""}`} style={{ flex: 1 }} onClick={() => setOrderInfo({ ...orderInfo, tipo: "aqui" })}>🪑 Comer aquí</button>
                        <button className={`chip ${orderInfo.tipo === "llevar" ? "selected" : ""}`} style={{ flex: 1 }} onClick={() => setOrderInfo({ ...orderInfo, tipo: "llevar" })}>🥡 Para llevar</button>
                      </div>
                      {orderErrors.tipo && <div className="lt" style={{ color: "#f87171", fontSize: 12, marginTop: 4 }}>⚠️ {orderErrors.tipo}</div>}
                    </div>

                    <div style={{ marginBottom: 24 }}>
                      <label className="lt" style={{ display: "block", fontSize: 13, fontWeight: 700, marginBottom: 8, color: "#fff" }}>Método de pago *</label>
                      <div style={{ display: "flex", gap: 10 }}>
                        {PAYMENT_METHODS.map(pm => (
                          <button key={pm.id} className={`chip ${orderInfo.metodoPago === pm.id ? "selected" : ""}`} style={{ flex: 1 }} onClick={() => setOrderInfo({ ...orderInfo, metodoPago: pm.id })}>
                            {pm.icon} {pm.label}
                          </button>
                        ))}
                      </div>
                      {orderErrors.metodoPago && <div className="lt" style={{ color: "#f87171", fontSize: 12, marginTop: 4 }}>⚠️ {orderErrors.metodoPago}</div>}
                    </div>

                    <div className="card" style={{ padding: 16, marginBottom: 20 }}>
                      <div className="lt" style={{ fontSize: 12, color: "rgba(255,255,255,0.5)", marginBottom: 8 }}>Resumen del pedido</div>
                      {cart.map(item => (
                        <div key={item.id} className="lt" style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }}>
                          <span>{item.name} ×{item.qty}</span>
                          <span>${(item.price * item.qty).toFixed(2)}</span>
                        </div>
                      ))}
                      <div style={{ borderTop: "1px solid rgba(255,255,255,0.1)", paddingTop: 8, marginTop: 8, display: "flex", justifyContent: "space-between" }}>
                        <span className="lt" style={{ fontWeight: 700 }}>Total</span>
                        <span className="pf" style={{ color: primaryHex, fontSize: 18 }}>${cartTotal.toFixed(2)}</span>
                      </div>
                    </div>

                    <div style={{ display: "flex", gap: 10 }}>
                      <button className="btn-outline" style={{ flex: 1 }} onClick={() => setOrderStep(null)}>← Volver</button>
                      <button className="btn-primary" style={{ flex: 2, padding: "14px" }} onClick={submitOrder}>✅ Confirmar y Ordenar</button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
