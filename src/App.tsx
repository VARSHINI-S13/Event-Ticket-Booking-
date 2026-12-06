import { useState, useEffect } from "react";
import Navbar from "./components/Navbar";
import EventGrid from "./components/EventGrid";
import SeatMap from "./components/SeatMap";
import PaymentGateway from "./components/PaymentGateway";
import TicketCard from "./components/TicketCard";
import AdminDashboard from "./components/AdminDashboard";
import { EventTour, Schedule, Booking } from "./types";
import { MapPin, Ticket, ArrowLeft } from "lucide-react";

export default function App() {
  const [view, setView] = useState<'user' | 'admin'>('user');
  const [events, setEvents] = useState<EventTour[]>([]);

  // User flow choices
  const [selectedEvent, setSelectedEvent] = useState<EventTour | null>(null);
  const [selectedSchedule, setSelectedSchedule] = useState<Schedule | null>(null);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  
  // Checkout sequence states
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // User sandbox details
  const userEmail = "varshini@gmail.com";
  const userPhone = "+91 6383365279";

  // Fetch standard events
  const fetchEvents = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch("/api/events");
      if (!res.ok) throw new Error("Could not construct events inventory.");
      const data = await res.json();
      setEvents(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An error occurred fetching events.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  // Sync scheduled timeline if selected event updates
  useEffect(() => {
    if (selectedEvent && selectedEvent.schedules.length > 0) {
      setSelectedSchedule(selectedEvent.schedules[0]);
    } else {
      setSelectedSchedule(null);
    }
    // Wipe selected seats on change
    setSelectedSeats([]);
  }, [selectedEvent]);

  // Seat toggle handler
  const handleSeatToggle = (seatId: string) => {
    setSelectedSeats(prev => 
      prev.includes(seatId) ? prev.filter(id => id !== seatId) : [...prev, seatId]
    );
  };

  // Submit secure booking order
  const handleCheckoutSuccess = async (paymentDetails: {
    method: 'UPI' | 'Card' | 'Netbanking';
    details: string;
    userInfo: Record<string, string>;
  }) => {
    if (!selectedEvent || !selectedSchedule) return;

    // Calculate final price matching category multiplier sums
    // Fetch seat map details to look up selected price ranges
    try {
      const resSeat = await fetch(`/api/shows/${selectedSchedule.id}/seats?basePrice=${selectedEvent.basePrice}`);
      if (!resSeat.ok) throw new Error("Failed syncing finalized seat multipliers.");
      const seatLayout = await resSeat.json() as Array<{ id: string; price: number }>;

      const finalAmountSum = selectedSeats.reduce((sum, id) => {
        const match = seatLayout.find((seat) => seat.id === id);
        return sum + (match ? match.price : selectedEvent.basePrice);
      }, 0);

      // Save order inside database via REST Checkout API
      const resOrder = await fetch("/api/bookings/checkout", {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId: selectedEvent.id,
          scheduleId: selectedSchedule.id,
          seats: selectedSeats,
          totalPrice: finalAmountSum,
          userInfo: paymentDetails.userInfo,
          paymentMethod: paymentDetails.method,
          paymentDetails: paymentDetails.details
        })
      });

      if (!resOrder.ok) {
        const errVal = await resOrder.json();
        throw new Error(errVal.error || "Order settlement failed.");
      }

      const orderResult = await resOrder.json();
      setConfirmedBooking(orderResult.booking);
      setIsCheckingOut(false);
      setSelectedSeats([]);
      fetchEvents(); // Refresh seats map representation in admin dashboard
    } catch (err: unknown) {
      const message = err instanceof Error
        ? err.message
        : "An unexpected error took place during banking confirmation route.";
      alert(`Settlement Error: ${message}`);
    }
  };

  // Return to lists reset
  const handleResetFlow = () => {
    setSelectedEvent(null);
    setSelectedSchedule(null);
    setSelectedSeats([]);
    setIsCheckingOut(false);
    setConfirmedBooking(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      
      {/* Visual Navigation Layer */}
      <Navbar currentView={view} setView={setView} userEmail={userEmail}/>
     

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {view === 'admin' ? (
          
          <div className="space-y-6">
            <div className="flex justify-between items-center pb-4 border-b border-slate-200">
              <div>
                <h2 className="text-xl font-extrabold text-slate-950 font-sans tracking-tight">Admin Flight-Deck control</h2>
                <p className="text-xs text-slate-500 mt-1">Configure tour templates, intermediate route schedules, transit stops and view daily statistics.</p>
              </div>
            </div>
            
            <AdminDashboard 
              events={events} 
              onRefreshEvents={async () => {
                await fetchEvents();
                // Safe-lock reset selected details if event was deleted
                if (selectedEvent && !events.some(e => e.id === selectedEvent.id)) {
                  handleResetFlow();
                }
              }} 
            />
          </div>

        ) : (
          
          <div className="space-y-6">
            
            {confirmedBooking ? (
              
              <div className="space-y-6">
                <TicketCard booking={confirmedBooking} eventsList={events} />
                <div className="text-center">
                  <button
                    onClick={handleResetFlow}
                    className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs uppercase tracking-wider transition"
                  >
                    Back to Browse Experiences
                  </button>
                </div>
              </div>

            ) : isCheckingOut && selectedEvent && selectedSchedule ? (

              <div className="space-y-4">
                <PaymentGateway
                  totalAmount={selectedSeats.reduce((acc, id) => {
                    // Approximate dynamic calculation for payment gateway headers
                    const rowLetter = id.charAt(0);
                    let mult = 1.0;
                    if (rowLetter === 'A' || rowLetter === 'B') mult = 1.5;
                    else if (['C', 'D', 'E', 'F'].includes(rowLetter)) mult = 1.2;
                    return acc + Math.round(selectedEvent.basePrice * mult);
                  }, 0)}
                  seatsCount={selectedSeats.length}
                  initialName="Varshu"
                  initialEmail={userEmail}
                  onPaymentSuccess={handleCheckoutSuccess}
                  onCancel={() => setIsCheckingOut(false)}
                />
              </div>

            ) : selectedEvent ? (

              <div className="space-y-6">
                
                <button
                  onClick={handleResetFlow}
                  className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-indigo-700 transition cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" /> Back to listings
                </button>

                <section className="bg-white rounded-3xl border border-slate-200/60 shadow-md p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  <div className="md:col-span-4 h-48 rounded-2xl overflow-hidden bg-slate-50">
                    <img
                      src={selectedEvent.bannerUrl}
                      alt={selectedEvent.title}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  <div className="md:col-span-8 space-y-4">
                    <div className="space-y-1">
                      <span className="text-[10px] bg-indigo-50 border border-indigo-100 text-indigo-700 px-2 py-0.5 rounded-md font-bold uppercase tracking-wider">
                        {selectedEvent.category} Experience
                      </span>
                      <h2 className="text-lg font-black text-slate-950">{selectedEvent.title}</h2>
                      <p className="text-xs text-slate-500 leading-relaxed font-sans mt-1.5">{selectedEvent.description}</p>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="space-y-1.5">
                        <span className="block text-[9px] text-slate-400 font-mono font-bold uppercase">Select show/tour schedule date:</span>
                        <div className="flex flex-wrap gap-1.5">
                          {selectedEvent.schedules.map((sch) => (
                            <button
                              key={sch.id}
                              onClick={() => { setSelectedSchedule(sch); setSelectedSeats([]); }}
                              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                                selectedSchedule?.id === sch.id
                                  ? "bg-indigo-600 text-white shadow"
                                  : "bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100"
                              }`}
                            >
                              {sch.date} ({sch.time})
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="text-slate-700 font-mono text-xs">
                        <span className="block text-[8px] text-slate-400 font-bold uppercase mb-0.5">Base Fare</span>
                        <span className="text-base font-black text-slate-900">₹{selectedEvent.basePrice}</span>
                      </div>
                    </div>
                  </div>
                </section>

                {selectedSchedule && (
                  <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    
                    <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl shadow-sm p-5 space-y-4">
                      
                      <div className="space-y-1">
                        <span className="block text-[9px] font-mono tracking-wider font-bold text-slate-400 uppercase">Boarding Port / Assembly Station</span>
                        <p className="text-xs font-bold text-slate-900 leading-normal flex items-start gap-1">
                          <MapPin className="w-4 h-4 text-rose-500 mt-0.5 flex-shrink-0" />
                          {selectedSchedule.venue}
                        </p>
                      </div>

                      <div className="space-y-3 pt-4 border-t border-slate-100">
                        <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Scheduled Stop Connections sequence:</h4>
                        
                        {selectedSchedule.routeStops && selectedSchedule.routeStops.length > 0 ? (
                          <div className="relative pl-3 border-l-2 border-slate-200 space-y-4">
                            {selectedSchedule.routeStops.map((st, sIdx) => (
                              <div key={st.id} className="relative text-[11px] text-slate-700 font-sans">
                                <span className="absolute -left-[17px] top-1 w-2.5 h-2.5 rounded-full bg-slate-300 border-2 border-white" />
                                <div className="flex justify-between items-center font-bold">
                                  <span>{st.cityName}</span>
                                  <span className="text-indigo-600 font-mono text-[9px]">{st.arrivalTime} - {st.departureTime}</span>
                                </div>
                                <p className="text-[10px] text-slate-400 mt-0.5">{st.venueName}</p>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-[10px] font-mono text-slate-400 bg-slate-50 p-2.5 rounded border border-slate-200/50">
                            Scheduled non-stop line. No intermediate stops configured today.
                          </p>
                        )}
                      </div>

                    </div>

                    <div className="lg:col-span-8">
                      <SeatMap
                        scheduleId={selectedSchedule.id}
                        basePrice={selectedEvent.basePrice}
                        selectedSeats={selectedSeats}
                        onSeatToggle={handleSeatToggle}
                        onConfirmSelection={() => setIsCheckingOut(true)}
                      />
                    </div>

                  </section>
                )}

              </div>

            ) : (

              <div className="space-y-8">
                
                <div className="bg-slate-900 rounded-3xl text-white p-8 grid grid-cols-1 md:grid-cols-2 shadow-2xl items-center relative overflow-hidden h-72">
                  <div className="absolute inset-0 opacity-15">
                    <div className="w-full h-full bg-linear-to-tr from-indigo-500 to-rose-500 opacity-40" />
                  </div>

                  <div className="relative space-y-4 max-w-lg">
                    <span className="inline-block px-2.5 py-1 bg-indigo-500/20 text-indigo-400 rounded-lg text-[10px] font-black uppercase tracking-widest">
                      Live Seating Sandbox Gateway
                    </span>
                    <h2 className="text-xl md:text-2xl font-black tracking-tight leading-tight">
                      Instantly Reserve Premium Seats, Shows &amp; Transits in India.
                    </h2>
                    <p className="text-[11px] text-slate-400 leading-normal">
                      Secure ticket reservations featuring real-time seating graphs, automated barcode boarding passes, SMS verification, and sandbox Indian UPI gateway transactions.
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-sm font-extrabold text-slate-950 uppercase tracking-widest flex items-center gap-1.5">
                    <Ticket className="w-5 h-5 text-indigo-600" /> Browse Available Indian Experiences
                  </h3>
                  
                  {loading ? (
                    <div className="flex flex-col items-center justify-center py-16 text-center space-y-3">
                      <svg className="animate-spin h-8 w-8 text-indigo-600" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      <p className="text-xs font-mono text-slate-400 tracking-wider">LOAD LIVE INDEXING...</p>
                    </div>
                  ) : error ? (
                    <div className="p-8 text-center bg-red-50 border border-red-200 rounded-2xl text-red-700">
                      <p className="font-semibold text-xs">{error}</p>
                      <button onClick={fetchEvents} className="mt-2 text-xs font-bold text-indigo-600 underline">Retry connection</button>
                    </div>
                  ) : (
                    <EventGrid events={events} onSelectEvent={setSelectedEvent} />
                  )}
                </div>

              </div>

            )}

          </div>
        )}

      </main>

      <footer className="bg-slate-900 border-t border-slate-800 py-6 text-center text-slate-500 text-[10px] font-mono mt-12">
        <div className="max-w-7xl mx-auto px-4">
          <p>© 2026 IndiaTicket Technologies Pvt. Ltd. Verified Safe® IRCTC Licensed &amp; BHIM UPI Enabled.</p>
          <p className="mt-1 opacity-70">Sandbox Session Active • Port 3000 Standard Routing Protocol</p>
        </div>
      </footer>

    </div>
  );
}
