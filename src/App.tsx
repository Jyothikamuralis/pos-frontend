import { useEffect, useState } from "react";
import "./App.css";

interface Item {
  _id: string;
  name: string;
  price: number;
}

interface BillItem {
  name: string;
  quantity: number;
  originalTotal: number;
  discount: number;
  finalTotal: number;
  offerApplied: string;
  freeQty?: number;
}

function App() {
  const [items, setItems] = useState<Item[]>([]);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [bill, setBill] = useState<BillItem[]>([]);
  const [grandTotal, setGrandTotal] = useState(0);

  useEffect(() => {
    fetch("http://localhost:5000/items")
      .then(res => res.json())
      .then(data => setItems(data));
  }, []);

  const addToCart = (id: string) => {
    setCart(prev => ({
      ...prev,
      [id]: (prev[id] || 0) + 1
    }));
  };

  const generateBill = async () => {
    const payload = {
      items: Object.entries(cart).map(([itemId, quantity]) => ({
        itemId,
        quantity
      }))
    };

    const res = await fetch("http://localhost:5000/billing", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const data = await res.json();
    setBill(data.items);
    setGrandTotal(data.grandTotal);
  };

  return (
    <div className="app-container">
      <h1 className="title">🧾 POS Billing System</h1>

      <div className="items-grid">
        {items.map(item => {
          const qty = cart[item._id] || 0;
          const displayName =
            item.name === "5rs Chips" ? "Bingo Chips" : item.name;

          return (
            <div className="item-card" key={item._id}>
              <h3>{displayName}</h3>
              <p className="price">₹{item.price}</p>

              {qty > 0 && (
                <p className="qty-text">Added: <b>{qty}</b></p>
              )}

              <button className="add-btn" onClick={() => addToCart(item._id)}>
                Add
              </button>
            </div>
          );
        })}
      </div>

      <button className="generate-btn" onClick={generateBill}>
        Generate Bill
      </button>

      {bill.length > 0 && (
        <div className="bill-summary">
          <h2>Bill Summary</h2>

          {bill.map((b, i) => (
            <div className="bill-card" key={i}>
              <h4>{b.name}</h4>
              <p>Qty: {b.quantity}</p>
              <p>Original: ₹{b.originalTotal}</p>
              <p>Discount: ₹{b.discount}</p>
              <p>Offer: {b.offerApplied || "None"}</p>
              {b.freeQty && <p>Free Qty: {b.freeQty}</p>}
              <p className="final">Final: ₹{b.finalTotal}</p>
            </div>
          ))}

          <h2 className="grand-total">Grand Total: ₹{grandTotal}</h2>
        </div>
      )}
    </div>
  );
}

export default App;
