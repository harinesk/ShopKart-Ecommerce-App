import { useState, useEffect } from "react";
import "./style.css";

const defaultProducts = [
  { id: 1, name: "Wireless Headphones", price: 1999, category: "Electronics", brand: "SoundMax", emoji: "🎧", description: "Bluetooth headphones with clear sound" },
  { id: 2, name: "Running Shoes", price: 2499, category: "Fashion", brand: "RunFast", emoji: "👟", description: "Lightweight shoes for daily running" },
  { id: 3, name: "Smart Watch", price: 3999, category: "Electronics", brand: "TechFit", emoji: "⌚", description: "Fitness tracking and notifications" },
  { id: 4, name: "Cotton T-Shirt", price: 799, category: "Fashion", brand: "StyleCo", emoji: "👕", description: "Soft cotton t-shirt" },
  { id: 5, name: "Programming Book", price: 599, category: "Books", brand: "CodePress", emoji: "📚", description: "Learn programming step by step" },
  { id: 6, name: "Orange Juice Pack", price: 299, category: "Grocery", brand: "FreshFarm", emoji: "🧃", description: "Fresh orange juice, pack of 6" },
];

function App() {
  const [view, setView] = useState("shop");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("shopUser")) || null; }
    catch { return null; }
  });

  const [products, setProducts] = useState(() => {
    try { return JSON.parse(localStorage.getItem("shopProducts")) || defaultProducts; }
    catch { return defaultProducts; }
  });

  const [cart, setCart] = useState(() => {
    try { return JSON.parse(localStorage.getItem("shopCart")) || []; }
    catch { return []; }
  });

  const [orders, setOrders] = useState(() => {
    try { return JSON.parse(localStorage.getItem("shopOrders")) || []; }
    catch { return []; }
  });

  const [loginForm, setLoginForm] = useState({ name: "", email: "", role: "User" });
  const [productForm, setProductForm] = useState({ name: "", price: "", category: "Electronics", brand: "", emoji: "🛍️", description: "" });
  const [checkoutForm, setCheckoutForm] = useState({ address: "", payment: "UPI" });

  useEffect(() => { localStorage.setItem("shopUser", JSON.stringify(user)); }, [user]);
  useEffect(() => { localStorage.setItem("shopProducts", JSON.stringify(products)); }, [products]);
  useEffect(() => { localStorage.setItem("shopCart", JSON.stringify(cart)); }, [cart]);
  useEffect(() => { localStorage.setItem("shopOrders", JSON.stringify(orders)); }, [orders]);

  const categories = ["All", ...new Set(products.map((p) => p.category))];

  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.brand.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === "All" || p.category === category;
    return matchesSearch && matchesCategory;
  });

  const cartItems = cart
    .map((item) => ({ ...products.find((p) => p.id === item.id), qty: item.qty }))
    .filter((item) => item.name);

  const cartTotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  const addToCart = (id) => {
    const existing = cart.find((item) => item.id === id);
    if (existing) {
      setCart(cart.map((item) => item.id === id ? { ...item, qty: item.qty + 1 } : item));
    } else {
      setCart([...cart, { id, qty: 1 }]);
    }
    alert("Added to cart");
  };

  const updateQty = (id, qty) => {
    if (qty < 1) {
      setCart(cart.filter((item) => item.id !== id));
    } else {
      setCart(cart.map((item) => item.id === id ? { ...item, qty } : item));
    }
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (!loginForm.name.trim() || !loginForm.email.trim()) return;
    setUser(loginForm);
    setView("shop");
  };

  const handleCheckout = (e) => {
    e.preventDefault();
    if (!user) {
      alert("Please login first");
      setView("login");
      return;
    }
    if (cartItems.length === 0) return;

    const newOrder = {
      id: Date.now(),
      customer: user.name,
      email: user.email,
      address: checkoutForm.address,
      payment: checkoutForm.payment,
      items: cartItems.map((item) => `${item.name} x ${item.qty}`).join(", "),
      total: cartTotal,
      status: "Pending",
      date: new Date().toLocaleDateString(),
    };

    setOrders([newOrder, ...orders]);
    setCart([]);
    setCheckoutForm({ address: "", payment: "UPI" });
    setView("orders");
    alert("Order placed successfully");
  };

  const addProduct = (e) => {
    e.preventDefault();
    if (!productForm.name.trim() || !productForm.price) return;

    setProducts([
      ...products,
      {
        id: Date.now(),
        name: productForm.name,
        price: Number(productForm.price),
        category: productForm.category,
        brand: productForm.brand || "MyBrand",
        emoji: productForm.emoji || "🛍️",
        description: productForm.description || "New product",
      },
    ]);

    setProductForm({ name: "", price: "", category: "Electronics", brand: "", emoji: "🛍️", description: "" });
    alert("Product added");
  };

  const deleteProduct = (id) => {
    setProducts(products.filter((p) => p.id !== id));
    setCart(cart.filter((item) => item.id !== id));
  };

  const updateOrderStatus = (id, status) => {
    setOrders(orders.map((order) => order.id === id ? { ...order, status } : order));
  };

  return (
    <div className="app">
      <header className="header">
        <h1>🛒 ShopKart</h1>
        <p>{user ? `Welcome ${user.name} (${user.role})` : "Welcome Guest"}</p>

        <nav>
          <button onClick={() => setView("shop")}>Shop</button>
          <button onClick={() => setView("cart")}>Cart ({cartCount})</button>
          <button onClick={() => setView("orders")}>My Orders</button>
          {user?.role === "Admin" && (
            <button onClick={() => setView("admin")}>Admin</button>
          )}
          {user ? (
            <button onClick={() => { setUser(null); setView("shop"); }}>Logout</button>
          ) : (
            <button onClick={() => setView("login")}>Login</button>
          )}
        </nav>
      </header>

      {view === "shop" && (
        <main>
          <div className="filters">
            <input
              placeholder="Search products, brand or category"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              {categories.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div className="product-grid">
            {filteredProducts.map((product) => (
              <div className="product-card" key={product.id}>
                <div className="product-emoji">{product.emoji}</div>
                <h3>{product.name}</h3>
                <p>{product.description}</p>
                <small>{product.brand} • {product.category}</small>
                <h4>₹{product.price}</h4>
                <button onClick={() => addToCart(product.id)}>Add to Cart</button>
              </div>
            ))}
          </div>

          {filteredProducts.length === 0 && <p className="empty">No products found</p>}
        </main>
      )}

      {view === "cart" && (
        <main className="box">
          <h2>Your Cart</h2>

          {cartItems.length === 0 && <p>Your cart is empty</p>}

          {cartItems.map((item) => (
            <div className="cart-row" key={item.id}>
              <span>{item.emoji} {item.name}</span>
              <span>₹{item.price}</span>
              <div>
                <button onClick={() => updateQty(item.id, item.qty - 1)}>-</button>
                <strong> {item.qty} </strong>
                <button onClick={() => updateQty(item.id, item.qty + 1)}>+</button>
              </div>
              <button onClick={() => updateQty(item.id, 0)}>Remove</button>
            </div>
          ))}

          {cartItems.length > 0 && (
            <form onSubmit={handleCheckout} className="form">
              <h3>Total: ₹{cartTotal}</h3>
              <input
                placeholder="Delivery address"
                value={checkoutForm.address}
                onChange={(e) => setCheckoutForm({ ...checkoutForm, address: e.target.value })}
                required
              />
              <select
                value={checkoutForm.payment}
                onChange={(e) => setCheckoutForm({ ...checkoutForm, payment: e.target.value })}
              >
                <option>UPI</option>
                <option>Card</option>
                <option>Cash on Delivery</option>
                <option>Pay Offline</option>
              </select>
              <button type="submit">Checkout</button>
            </form>
          )}
        </main>
      )}

      {view === "orders" && (
        <main className="box">
          <h2>Order Tracking</h2>
          {orders.length === 0 && <p>No orders yet</p>}

          {orders.map((order) => (
            <div className="order-card" key={order.id}>
              <p><strong>Order #{order.id}</strong> • {order.date}</p>
              <p>{order.items}</p>
              <p>Customer: {order.customer} • {order.payment}</p>
              <p>Address: {order.address}</p>
              <p>Total: ₹{order.total}</p>
              <p>Status: <strong>{order.status}</strong></p>

              {user?.role === "Admin" && (
                <select
                  value={order.status}
                  onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                >
                  <option>Pending</option>
                  <option>Paid</option>
                  <option>Shipped</option>
                  <option>Delivered</option>
                  <option>Cancelled</option>
                </select>
              )}
            </div>
          ))}
        </main>
      )}

      {view === "login" && (
        <main className="box">
          <h2>Login / Register</h2>
          <form onSubmit={handleLogin} className="form">
            <input
              placeholder="Your name"
              value={loginForm.name}
              onChange={(e) => setLoginForm({ ...loginForm, name: e.target.value })}
              required
            />
            <input
              type="email"
              placeholder="Email"
              value={loginForm.email}
              onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
              required
            />
            <select
              value={loginForm.role}
              onChange={(e) => setLoginForm({ ...loginForm, role: e.target.value })}
            >
              <option>User</option>
              <option>Admin</option>
            </select>
            <button type="submit">Login</button>
          </form>
        </main>
      )}

      {view === "admin" && user?.role === "Admin" && (
        <main className="box">
          <h2>Admin — Product Management</h2>

          <form onSubmit={addProduct} className="form">
            <input placeholder="Product name" value={productForm.name}
              onChange={(e) => setProductForm({ ...productForm, name: e.target.value })} required />
            <input type="number" placeholder="Price" value={productForm.price}
              onChange={(e) => setProductForm({ ...productForm, price: e.target.value })} required />
            <input placeholder="Brand" value={productForm.brand}
              onChange={(e) => setProductForm({ ...productForm, brand: e.target.value })} />
            <input placeholder="Emoji" value={productForm.emoji}
              onChange={(e) => setProductForm({ ...productForm, emoji: e.target.value })} />
            <select value={productForm.category}
              onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}>
              <option>Electronics</option>
              <option>Fashion</option>
              <option>Books</option>
              <option>Grocery</option>
            </select>
            <input placeholder="Description" value={productForm.description}
              onChange={(e) => setProductForm({ ...productForm, description: e.target.value })} />
            <button type="submit">Add Product</button>
          </form>

          <h3>All Products</h3>
          {products.map((product) => (
            <div className="cart-row" key={product.id}>
              <span>{product.emoji} {product.name}</span>
              <span>₹{product.price}</span>
              <button onClick={() => deleteProduct(product.id)}>Delete</button>
            </div>
          ))}

          <h3>All Orders</h3>
          <p>Total orders: {orders.length}</p>
          <button onClick={() => setView("orders")}>View / Update Orders</button>
        </main>
      )}
    </div>
  );
}

export default App;