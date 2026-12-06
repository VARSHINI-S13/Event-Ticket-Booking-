import React, { useState, useEffect } from "react";
import { ShieldCheck, Laptop, Phone, CreditCard, ArrowLeft, Check, Smartphone, Landmark, QrCode } from "lucide-react";

interface PaymentGatewayProps {
  totalAmount: number;
  seatsCount: number;
  initialName?: string;
  initialEmail?: string;
  onPaymentSuccess: (details: { method: 'UPI' | 'Card' | 'Netbanking'; details: string; userInfo: any }) => void;
  onCancel: () => void;
}

export default function PaymentGateway({
  totalAmount,
  seatsCount,
  initialName = "",
  initialEmail = "",
  onPaymentSuccess,
  onCancel
}: PaymentGatewayProps) {
  const [method, setMethod] = useState<'UPI' | 'Card' | 'Netbanking'>('UPI');
  
  // User profiles
  const [name, setName] = useState(initialName);
  const [email, setEmail] = useState(initialEmail);
  const [phone, setPhone] = useState("+91 ");

  // UPI fields
  const [upiId, setUpiId] = useState("");
  
  // Card fields
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");

  // Netbanking Selected Bank
  const [selectedBank, setSelectedBank] = useState("HDFC Bank");

  // Gateway status cycle
  const [processingState, setProcessingState] = useState<'idle' | 'processing' | 'otp_challenge' | 'finalizing'>('idle');
  const [otpValue, setOtpValue] = useState("");
  const [otpError, setOtpError] = useState("");
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Reset UPI validation errors
  useEffect(() => {
    setFormErrors({});
  }, [method]);

  // Handle phone format
  const handlePhoneChange = (v: string) => {
    if (!v.startsWith("+91 ")) {
      setPhone("+91 ");
    } else {
      setPhone(v);
    }
  };

  // Indian Payment validator
  const validateForm = () => {
    const errorMap: Record<string, string> = {};
    if (!name.trim()) errorMap.name = "Full Name is required";
    if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) errorMap.email = "Valid Email is required";
    
    // Validate Indian phone bounds (+91 plus 10 digits)
    const rawPhone = phone.replace("+91 ", "").trim();
    if (rawPhone.length !== 10 || isNaN(Number(rawPhone))) {
      errorMap.phone = "Specify a valid 10-digit Indian Mobile number";
    }

    if (method === 'UPI') {
      const upiPattern = /^[a-zA-Z0-9.\-_]{2,49}@[a-zA-Z]{2,15}$/;
      if (!upiId.trim() || !upiPattern.test(upiId)) {
        errorMap.upi = "Invalid UPI Address format (e.g. name@okhdfcbank, user@paytm)";
      }
    } else if (method === 'Card') {
      const cleanCard = cardNumber.replace(/\s+/g, "");
      if (cleanCard.length < 15 || cleanCard.length > 16 || isNaN(Number(cleanCard))) {
        errorMap.card = "Enter a valid 16-digit debit/credit card number";
      }
      
      const expiryPattern = /^(0[1-9]|1[0-2])\/?([0-9]{2})$/;
      if (!cardExpiry || !expiryPattern.test(cardExpiry)) {
        errorMap.expiry = "Specify valid MM/YY expiry date (e.g. 08/29)";
      }

      if (cardCvv.length !== 3 || isNaN(Number(cardCvv))) {
        errorMap.cvv = "Specify valid 3-digit CVV number";
      }
    }

    setFormErrors(errorMap);
    return Object.keys(errorMap).length === 0;
  };

  // Trigger payment execution
  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setProcessingState('processing');

    // Simulate standard Indian gateway delay
    setTimeout(() => {
      if (method === 'Card') {
        // Debit card demands transaction secure OTP passcodes in India
        setProcessingState('otp_challenge');
      } else {
        // UPI & Netbanking are authorized directly in Sandbox
        setProcessingState('finalizing');
        setTimeout(() => {
          onPaymentSuccess({
            method,
            details: method === 'UPI' ? upiId : `Netbanking via ${selectedBank}`,
            userInfo: { name, email, phone }
          });
        }, 1500);
      }
    }, 1800);
  };

  // Validating multi-factor mock OTP
  const verifyOTP = () => {
    if (otpValue.length !== 6 || isNaN(Number(otpValue))) {
      setOtpError("Must be a 6 digit code received via simulated SMS.");
      return;
    }
    setOtpError("");
    setProcessingState('finalizing');

    setTimeout(() => {
      onPaymentSuccess({
        method: 'Card',
        details: `💳 Card ending in ${cardNumber.substring(cardNumber.length - 4) || "4321"}`,
        userInfo: { name, email, phone }
      });
    }, 1500);
  };

  // Input cleaners for formatting
  const handleCardFormat = (v: string) => {
    const clean = v.replace(/\D/g, '').substring(0, 16);
    const parts = [];
    for (let i = 0; i < clean.length; i += 4) {
      parts.push(clean.substring(i, i + 4));
    }
    setCardNumber(parts.join(" "));
  };

  const handleExpiryFormat = (v: string) => {
    const clean = v.replace(/\D/g, '').substring(0, 4);
    if (clean.length >= 3) {
      setCardExpiry(`${clean.substring(0, 2)}/${clean.substring(2, 4)}`);
    } else {
      setCardExpiry(clean);
    }
  };

  // If executing states, render appropriate animated layouts
  if (processingState === 'processing') {
    return (
      <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-xl max-w-md mx-auto text-center space-y-6">
        <div className="mx-auto w-16 h-16 rounded-full bg-indigo-50 flex items-center justify-center">
          <svg className="animate-spin h-8 w-8 text-indigo-600" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        </div>
        <div className="space-y-2">
          <h4 className="text-base font-extrabold text-slate-950">Initializing Secure Connection...</h4>
          <p className="text-xs text-slate-500 font-mono">India BillDesk &amp; UPI Gateway Handshake</p>
        </div>
        <p className="text-xs text-slate-400">Please do not refresh this window or click the back button.</p>
      </div>
    );
  }

  if (processingState === 'finalizing') {
    return (
      <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-xl max-w-md mx-auto text-center space-y-6">
        <div className="mx-auto w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center">
          <Check className="h-8 w-8 text-emerald-600 animate-bounce" />
        </div>
        <div className="space-y-1">
          <h4 className="text-base font-extrabold text-slate-950">Transaction Authorized Successfully!</h4>
          <p className="text-xs text-slate-500 font-mono">Settled with Indian Clearing Bank</p>
        </div>
        <p className="text-[11px] text-slate-400">Generating secure electronic tickets and boarding documents...</p>
      </div>
    );
  }

  if (processingState === 'otp_challenge') {
    return (
      <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-xl max-w-md mx-auto space-y-6">
        <div className="text-center space-y-1.5">
          <span className="inline-block px-2.5 py-1 rounded bg-indigo-50 border border-indigo-100 text-[10px] text-indigo-700 font-bold tracking-widest uppercase font-mono">Otp Verified Secure</span>
          <h4 className="text-base font-extrabold text-slate-950">Gateway 3D Secure Code</h4>
          <p className="text-xs text-slate-500 leading-normal">
            To authorize payment of <strong className="text-slate-800">₹{totalAmount}</strong>, key in the OTP code sent to your mock phone number <strong className="text-slate-800">{phone}</strong>.
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-[10px] font-mono tracking-wider font-extrabold uppercase text-slate-500 mb-1.5">Verification OTP Code (Key in any 6-digit number)</label>
            <input
              id="payment-otp-input"
              type="text"
              maxLength={6}
              value={otpValue}
              onChange={(e) => setOtpValue(e.target.value.replace(/\D/g, ""))}
              placeholder="123456"
              className="w-full text-center tracking-widest font-mono font-bold text-lg px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none"
            />
            {otpError && <p className="text-red-500 font-mono text-[10px] mt-1.5">{otpError}</p>}
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => setProcessingState('idle')}
              className="flex-1 py-2 border border-slate-200 text-slate-600 rounded-lg text-xs font-semibold hover:bg-slate-50 transition"
            >
              Cancel
            </button>
            <button
              id="verify-otp-btn"
              onClick={verifyOTP}
              className="flex-1 py-2 bg-indigo-600 text-white rounded-lg text-xs font-bold hover:bg-indigo-700 transition"
            >
              Confirm OTP
            </button>
          </div>
        </div>

        <p className="text-center text-[10px] text-slate-400 font-mono">
          Simulator OTP is pre-populated: <br/><strong>123456</strong> or enter any 6 digits
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-xl overflow-hidden max-w-4xl mx-auto">
      
      {/* Title with live safety banner */}
      <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <button 
            type="button" 
            onClick={onCancel}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h3 className="text-sm font-bold flex items-center gap-1.5">
              Secure Checkout Gateway
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
            </h3>
            <p className="text-[10px] text-slate-400 font-mono">SSL Secure • India Payment Standards</p>
          </div>
        </div>

        <div className="text-right font-mono text-xs">
          <span className="block text-[8px] opacity-75 uppercase">Amount Due:</span>
          <span className="text-emerald-400 font-extrabold text-sm">₹{totalAmount}</span>
        </div>
      </div>

      <form onSubmit={handleCheckoutSubmit} className="p-6 grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* Customer Information Section (Left Col) */}
        <div className="md:col-span-5 space-y-4 border-b md:border-b-0 md:border-r border-slate-100 pb-6 md:pb-0 md:pr-6">
          <h4 className="text-xs font-black uppercase text-slate-900 tracking-wider">
            1. Guest/Customer Contact
          </h4>

          <div className="space-y-3">
            <div>
              <label className="block text-[10px] font-semibold text-slate-500 mb-1">Full Name</label>
              <input
                id="user-name-input"
                type="text"
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500"
                placeholder="Dinesh Kumar"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              {formErrors.name && <p className="text-red-500 text-[10px] mt-0.5">{formErrors.name}</p>}
            </div>

            <div>
              <label className="block text-[10px] font-semibold text-slate-500 mb-1">Email Address</label>
              <input
                id="user-email-input"
                type="email"
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500"
                placeholder="etherservices.dinesh@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              {formErrors.email && <p className="text-red-500 text-[10px] mt-0.5">{formErrors.email}</p>}
            </div>

            <div>
              <label className="block text-[10px] font-semibold text-slate-500 mb-1">Mobile Number (India)</label>
              <input
                id="user-phone-input"
                type="text"
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg text-slate-800 font-mono focus:outline-hidden focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500"
                placeholder="+91 98765 43210"
                value={phone}
                onChange={(e) => handlePhoneChange(e.target.value)}
              />
              {formErrors.phone && <p className="text-red-500 text-[10px] mt-0.5">{formErrors.phone}</p>}
            </div>
          </div>

          <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
            <span className="block text-[9px] text-slate-500 font-bold uppercase mb-1">Order Summary</span>
            <div className="flex justify-between text-xs text-slate-600 font-medium font-mono">
              <span>Selected Seats ({seatsCount})</span>
              <span>₹{totalAmount}</span>
            </div>
            <div className="flex justify-between text-xs text-slate-600 font-medium font-mono mt-1 border-t border-slate-200/50 pt-1">
              <span>Platform Fee</span>
              <span className="text-emerald-600 font-bold">FREE</span>
            </div>
          </div>
        </div>

        {/* Payment Methods Section (Right Col) */}
        <div className="md:col-span-7 space-y-4">
          <h4 className="text-xs font-black uppercase text-slate-900 tracking-wider">
            2. Choose Indian Payment Option
          </h4>

          {/* Selector tabs */}
          <div className="grid grid-cols-3 gap-2">
            <button
              id="pay-method-upi"
              type="button"
              onClick={() => setMethod('UPI')}
              className={`py-2 px-1 rounded-xl border text-xs font-black flex flex-col items-center gap-1.5 transition ${
                method === 'UPI'
                  ? 'bg-indigo-50/50 border-indigo-500 text-indigo-700'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Smartphone className="w-4 h-4" />
              <span>UPI (PhonePe/GPay)</span>
            </button>
            <button
              id="pay-method-card"
              type="button"
              onClick={() => setMethod('Card')}
              className={`py-2 px-1 rounded-xl border text-xs font-black flex flex-col items-center gap-1.5 transition ${
                method === 'Card'
                  ? 'bg-indigo-50/50 border-indigo-500 text-indigo-700'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <CreditCard className="w-4 h-4" />
              <span>Credit / Debit Card</span>
            </button>
            <button
              id="pay-method-netbanking"
              type="button"
              onClick={() => setMethod('Netbanking')}
              className={`py-2 px-1 rounded-xl border text-xs font-black flex flex-col items-center gap-1.5 transition ${
                method === 'Netbanking'
                  ? 'bg-indigo-50/50 border-indigo-500 text-indigo-700'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Landmark className="w-4 h-4" />
              <span>Netbanking</span>
            </button>
          </div>

          {/* Method Area forms */}
          <div className="p-4 bg-slate-50/85 border border-slate-200/60 rounded-xl min-h-[180px] flex flex-col justify-between">
            {method === 'UPI' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1">
                    Your UPI Address (VPA)
                  </label>
                  <input
                    id="upi-id-input"
                    type="text"
                    placeholder="user@okhdfcbank"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    className="w-full text-xs font-mono font-medium px-3 py-2 border border-slate-200 rounded-lg text-slate-800 bg-white"
                  />
                  {formErrors.upi && <p className="text-red-500 text-[10px] mt-0.5">{formErrors.upi}</p>}
                </div>
                <div className="p-3 bg-white rounded-lg border border-slate-200/60 flex items-center gap-3">
                  <div className="p-2 bg-indigo-50 rounded text-indigo-700">
                    <QrCode className="w-5 h-5" />
                  </div>
                  <div>
                    <h5 className="text-[10px] font-black uppercase text-slate-900">Scan &amp; Authorize Sandbox</h5>
                    <p className="text-[9px] text-slate-400">
                      Standard UPI flow will send a push payment request to your applet credentials below.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {method === 'Card' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1">Card Number</label>
                  <input
                    id="card-number-input"
                    type="text"
                    maxLength={19}
                    placeholder="4532 9823 4821 9582"
                    value={cardNumber}
                    onChange={(e) => handleCardFormat(e.target.value)}
                    className="w-full text-xs font-mono px-3 py-2 border border-slate-200 rounded-lg text-slate-800 bg-white"
                  />
                  {formErrors.card && <p className="text-red-500 text-[10px] mt-0.5">{formErrors.card}</p>}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1">Expiry Date</label>
                    <input
                      id="card-expiry-input"
                      type="text"
                      maxLength={5}
                      placeholder="MM/YY"
                      value={cardExpiry}
                      onChange={(e) => handleExpiryFormat(e.target.value)}
                      className="w-full text-xs font-mono px-3 py-2 border border-slate-200 rounded-lg text-slate-800 bg-white text-center"
                    />
                    {formErrors.expiry && <p className="text-red-500 text-[10px] mt-0.5">{formErrors.expiry}</p>}
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1">3-Digit CVV</label>
                    <input
                      id="card-cvv-input"
                      type="password"
                      maxLength={3}
                      placeholder="•••"
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ""))}
                      className="w-full text-xs font-mono px-3 py-2 border border-slate-200 rounded-lg text-slate-800 bg-white text-center"
                    />
                    {formErrors.cvv && <p className="text-red-500 text-[10px] mt-0.5">{formErrors.cvv}</p>}
                  </div>
                </div>
              </div>
            )}

            {method === 'Netbanking' && (
              <div className="space-y-3">
                <label className="block text-[10px] font-bold text-slate-500 mb-1">Select Bank</label>
                <select
                  id="netbanking-select"
                  value={selectedBank}
                  onChange={(e) => setSelectedBank(e.target.value)}
                  className="w-full text-xs font-semibold px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-700 cursor-pointer"
                >
                  <option value="HDFC Bank">HDFC Bank</option>
                  <option value="State Bank of India">State Bank of India (SBI)</option>
                  <option value="ICICI Bank">ICICI Bank</option>
                  <option value="Axis Bank">Axis Bank</option>
                  <option value="Kotak Mahindra Bank">Kotak Mahindra Bank</option>
                </select>
                <p className="text-[10px] text-slate-400 font-mono leading-relaxed bg-white p-2 border border-slate-250/55 rounded-lg">
                  Redirects to {selectedBank}&apos;s secure web sandbox on authorization. Any credentials pass.
                </p>
              </div>
            )}

            <button
              id="submit-payment-btn"
              type="submit"
              className="w-full mt-4 py-2.5 bg-slate-950 hover:bg-slate-900 group-hover:bg-indigo-600 text-white rounded-xl text-xs font-black uppercase tracking-wider transition"
            >
              Authorize Transaction (₹{totalAmount})
            </button>
          </div>
        </div>

      </form>
    </div>
  );
}
