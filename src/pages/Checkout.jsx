import React, { useState, useEffect } from "react";
import "./Checkout.css";

function Checkout() {
  const cart = JSON.parse(localStorage.getItem("cart") || "[]");

  // FIX: store total BEFORE clearing cart
  const initialTotal = cart.reduce((sum, item) => sum + Number(item.price), 0);
  const [finalTotal] = useState(initialTotal);

  const [step, setStep] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState("");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [timer, setTimer] = useState(30);

  const formatPrice = (n) =>
    Number(n).toLocaleString("fr-FR") + " FCFA";

  useEffect(() => {
    if (step === 3 && timer > 0) {
      const t = setTimeout(() => setTimer(timer - 1), 1000);
      return () => clearTimeout(t);
    }
  }, [step, timer]);

  const startPayment = (method) => {
    setPaymentMethod(method);
    setStep(2);
  };

  const submitPhone = () => {
    if (phone.length < 8) return alert("Enter a valid phone number");
    setStep(3);
  };

  const confirmCode = () => {
    if (code === "1234") {
      localStorage.removeItem("cart");
      setStep(4);
    } else {
      alert("Incorrect confirmation code. Try 1234.");
    }
  };

  return (
    <div className="checkout-container">

      {/* LEFT PANEL */}
      <div className="checkout-left">
        <h1 className="checkout-title">Checkout</h1>

        {/* SUCCESS */}
        {step === 4 && (
          <div className="checkout-card success-box">
            <h2>✔ Payment Successful!</h2>
            <p>Amount: {formatPrice(finalTotal)}</p>
            <p>Method: {paymentMethod}</p>
            <p>Phone: {phone}</p>

            <button className="btn-red" onClick={() => (window.location.href = "/")}>
              Return to Home
            </button>
          </div>
        )}

        {/* STEP 1 – Payment methods */}
        {step === 1 && (
          <div className="checkout-card">
            <h2>Select a Payment Method</h2>

            <div className="method-grid">

              <div className="method-card" onClick={() => startPayment("MTN Money")}>
                <img src="/payment/logo_momo_fond_jaune.png-1280x775.jpg" alt="MTN" />
                <span>MTN Mobile Money</span>
              </div>

              <div className="method-card" onClick={() => startPayment("Orange Money")}>
                <img src="/payment/Orange-Money_Logo.png" alt="Orange" />
                <span>Orange Money</span>
              </div>

              <div className="method-card" onClick={() => startPayment("Moov Money")}>
                <img src="/payment/Moov-Money.webp" alt="Moov" />
                <span>Moov Money</span>
              </div>

              <div className="method-card" onClick={() => startPayment("Wave")}>
                <img src="/payment/OIP.webp" alt="Wave" />
                <span>Wave</span>
              </div>

            </div>
          </div>
        )}

        {/* STEP 2 – Phone number */}
        {step === 2 && (
          <div className="checkout-card">
            <h2>{paymentMethod}</h2>
            <p>Enter your phone number:</p>

            <input
              type="text"
              className="input-field"
              value={phone}
              placeholder="Ex: 07070707"
              onChange={(e) => setPhone(e.target.value)}
            />

            <button className="btn-red" onClick={submitPhone}>Continue</button>
          </div>
        )}

        {/* STEP 3 – Confirm code */}
        {step === 3 && (
          <div className="checkout-card">
            <h2>Confirm Payment</h2>

            <p>Enter the confirmation code (Use 1234)</p>

            <input
              type="text"
              className="input-field"
              value={code}
              placeholder="4-digit code"
              onChange={(e) => setCode(e.target.value)}
            />

            <p className="timer">⏳ {timer}s remaining</p>

            <button className="btn-red" onClick={confirmCode}>Confirm</button>
          </div>
        )}

      </div>

      {/* RIGHT PANEL */}
      <div className="checkout-right">
        <div className="summary-card">
          <h2>Order Summary</h2>

          {cart.map((item, i) => (
            <p key={i}>{item.title} — {formatPrice(item.price)}</p>
          ))}

          <hr />
          <h3>Total: {formatPrice(finalTotal)}</h3>
        </div>
      </div>

    </div>
  );
}

export default Checkout;
