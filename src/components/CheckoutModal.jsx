import React, { useState } from 'react';
import { X, CheckCircle2, CreditCard, MapPin, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';

export function CheckoutModal() {
  const {
    checkoutOpen,
    setCheckoutOpen,
    cart,
    cartSummary,
    appliedPromo,
    formatPrice,
    placeOrder,
    user,
  } = useStore();

  const [step, setStep] = useState(1);
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [address, setAddress] = useState({
    fullName: user ? `${user.firstName} ${user.lastName}`.trim() : '',
    email: user?.email || '',
    phone: '',
    street: '',
    city: '',
    pincode: '',
  });
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [error, setError] = useState('');

  if (!checkoutOpen) return null;

  const handleClose = () => {
    setCheckoutOpen(false);
    setTimeout(() => {
      setStep(1);
      setConfirmedOrder(null);
      setError('');
    }, 200);
  };

  const handleNext = (e) => {
    e.preventDefault();
    if (
      !address.fullName.trim() ||
      !address.email.trim() ||
      !address.street.trim() ||
      !address.city.trim() ||
      !address.pincode.trim()
    ) {
      setError('Please complete all required shipping fields.');
      return;
    }
    setError('');
    setStep(2);
  };

  const handlePlaceOrder = async () => {
    try {
      const order = await placeOrder({ shippingAddress: address, paymentMethod });
      setConfirmedOrder(order);
      setStep(3);
    } catch (err) {
      setError(err.message || 'Could not place order.');
    }
  };

  return (
    <div
      className="modal-overlay active"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkoutTitle"
    >
      <div className="checkout-modal">
        <div className="modal-header-row">
          <div>
            <span className="section-label-sm">SECURE CHECKOUT</span>
            <h2 id="checkoutTitle">
              {step === 3 ? 'Order Confirmed' : 'Complete Your Order'}
            </h2>
          </div>
          <button
            type="button"
            className="icon-close-btn"
            onClick={handleClose}
            aria-label="Close checkout"
          >
            <X size={22} />
          </button>
        </div>

        {step < 3 && (
          <div className="checkout-steps">
            <span className={step >= 1 ? 'active' : ''}>1. Shipping</span>
            <span className={step >= 2 ? 'active' : ''}>2. Payment</span>
            <span>3. Confirmation</span>
          </div>
        )}

        {step === 1 && (
          <form className="checkout-form" onSubmit={handleNext}>
            <div className="form-grid-2">
              <label>
                Full Name *
                <input
                  type="text"
                  value={address.fullName}
                  onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                  placeholder="Aarav Sharma"
                  required
                />
              </label>
              <label>
                Email Address *
                <input
                  type="email"
                  value={address.email}
                  onChange={(e) => setAddress({ ...address, email: e.target.value })}
                  placeholder="aarav@example.com"
                  required
                />
              </label>
            </div>
            <label>
              Street Address *
              <input
                type="text"
                value={address.street}
                onChange={(e) => setAddress({ ...address, street: e.target.value })}
                placeholder="42 MG Road, Apt 5B"
                required
              />
            </label>
            <div className="form-grid-3">
              <label>
                City *
                <input
                  type="text"
                  value={address.city}
                  onChange={(e) => setAddress({ ...address, city: e.target.value })}
                  placeholder="Bengaluru"
                  required
                />
              </label>
              <label>
                Postal Code *
                <input
                  type="text"
                  value={address.pincode}
                  onChange={(e) => setAddress({ ...address, pincode: e.target.value })}
                  placeholder="560001"
                  required
                />
              </label>
              <label>
                Phone
                <input
                  type="tel"
                  value={address.phone}
                  onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                  placeholder="+91 98765 43210"
                />
              </label>
            </div>
            {error && <p className="form-error">{error}</p>}

            <div className="checkout-summary-strip">
              <span>
                <MapPin size={14} /> {cartSummary.itemCount} item(s) · Total:{' '}
                <strong>{formatPrice(cartSummary.totalInr)}</strong>
              </span>
              <button type="submit" className="primary-btn">
                Continue to Payment
              </button>
            </div>
          </form>
        )}

        {step === 2 && (
          <div className="checkout-payment-step">
            <div className="payment-methods">
              {[
                { id: 'upi', title: 'UPI / Instant Pay', desc: 'Google Pay, PhonePe, BHIM' },
                { id: 'card', title: 'Credit / Debit Card', desc: 'Visa, Mastercard, RuPay' },
                { id: 'cod', title: 'Cash on Delivery', desc: 'Pay when your order arrives' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className={`payment-option ${paymentMethod === m.id ? 'selected' : ''}`}
                  onClick={() => setPaymentMethod(m.id)}
                >
                  <CreditCard size={18} />
                  <div>
                    <strong>{m.title}</strong>
                    <span>{m.desc}</span>
                  </div>
                </button>
              ))}
            </div>

            <div className="order-review-box">
              <h4>Order Review ({cart.length} product line(s))</h4>
              {cart.map((item) => (
                <div key={item.id} className="review-line">
                  <span>
                    {item.name} × {item.quantity}
                  </span>
                  <strong>{formatPrice(item.priceInr * item.quantity)}</strong>
                </div>
              ))}
              {appliedPromo && (
                <div className="review-line discount-line">
                  <span>Promo ({appliedPromo})</span>
                  <strong>−{formatPrice(cartSummary.discountInr)}</strong>
                </div>
              )}
              <div className="review-line">
                <span>Shipping</span>
                <strong>
                  {cartSummary.shippingInr === 0
                    ? 'FREE'
                    : formatPrice(cartSummary.shippingInr)}
                </strong>
              </div>
              <div className="review-line total">
                <strong>Grand Total</strong>
                <strong>{formatPrice(cartSummary.totalInr)}</strong>
              </div>
            </div>

            <p className="demo-checkout-note">
              <ShieldCheck size={14} /> Frontend demo checkout — no real payment is charged.
            </p>

            <div className="checkout-footer-btns">
              <button type="button" className="secondary-btn" onClick={() => setStep(1)}>
                ← Back
              </button>
              <button type="button" className="primary-btn" onClick={handlePlaceOrder}>
                Confirm Order · {formatPrice(cartSummary.totalInr)}
              </button>
            </div>
          </div>
        )}

        {step === 3 && confirmedOrder && (
          <div className="order-confirmed-box">
            <CheckCircle2 size={54} className="confirm-icon" />
            <h3>Thank you for shopping with NOVAMART AI!</h3>
            <p>
              Order <strong>{confirmedOrder.id}</strong> has been saved to your account
              order history.
            </p>
            <div className="confirmed-meta">
              <div>
                <span>Total Paid</span>
                <strong>{formatPrice(confirmedOrder.totalInr)}</strong>
              </div>
              <div>
                <span>Deliver To</span>
                <strong>
                  {confirmedOrder.shippingAddress.city},{' '}
                  {confirmedOrder.shippingAddress.pincode}
                </strong>
              </div>
              <div>
                <span>Status</span>
                <strong>{confirmedOrder.status}</strong>
              </div>
            </div>
            <button type="button" className="primary-btn" onClick={handleClose}>
              Continue Shopping
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
