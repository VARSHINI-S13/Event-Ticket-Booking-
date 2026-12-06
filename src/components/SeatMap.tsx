import { useState, useEffect } from "react";
import { Seat, SeatCategory } from "../types";
import { CreditCard, Timer, Sparkles, CheckSquare, Heart } from "lucide-react";

interface SeatMapProps {
  scheduleId: string;
  basePrice: number;
  selectedSeats: string[];
  onSeatToggle: (seatId: string) => void;
  onConfirmSelection: () => void;
}

export default function SeatMap({
  scheduleId,
  basePrice,
  selectedSeats,
  onSeatToggle,
  onConfirmSelection
}: SeatMapProps) {
  const [seats, setSeats] = useState<Seat[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Real-time lock hold timer
  const [lockTimer, setLockTimer] = useState<number>(180); // 3 minutes standard countdown

  // Retrieve current seat occupancy and statuses on schedule change
  const fetchSeats = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(`/api/shows/${scheduleId}/seats?basePrice=${basePrice}`);
      if (!res.ok) throw new Error("Seat map failed to load.");
      const data = await res.json();
      setSeats(data);
    } catch (err: any) {
      setError(err.message || "An error occurred fetching seat status.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSeats();
    setLockTimer(180); // reset countdown
  }, [scheduleId, basePrice]);

  // Handle countdown ticks if any seats are selected
  useEffect(() => {
    if (selectedSeats.length === 0) return;
    const interval = setInterval(() => {
      setLockTimer(prev => {
        if (prev <= 1) {
          // Time expired - clear selection and refresh map
          clearInterval(interval);
          fetchSeats();
          return 180;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [selectedSeats]);

  // Send lock API request when seat is clicked
  const handleSeatClick = async (seat: Seat) => {
    if (seat.status === 'booked') return;
    
    const isCurrentlySelected = selectedSeats.includes(seat.id);
    
    try {
      // Optimistic state lock call
      const res = await fetch(`/api/shows/${scheduleId}/reserve?basePrice=${basePrice}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          seatIds: [seat.id],
          lock: !isCurrentlySelected
        })
      });

      if (!res.ok) {
        const errData = await res.json();
        alert(errData.error || "Could not lock seat. It may have been selected by another user.");
        fetchSeats(); // Reload live grid
        return;
      }

      onSeatToggle(seat.id);
      
      // Update local seat status
      setSeats(prev => prev.map(s => {
        if (s.id === seat.id) {
          return {
            ...s,
            status: !isCurrentlySelected ? 'locked' : 'available'
          };
        }
        return s;
      }));
    } catch (err) {
      alert("Verification timeout. Retrying seat registration...");
      fetchSeats();
    }
  };

  // Organize seats into rows for grid visualization
  const rowsMap: Record<string, Seat[]> = {};
  seats.forEach(s => {
    if (!rowsMap[s.row]) rowsMap[s.row] = [];
    rowsMap[s.row].push(s);
  });

  // Sort rows alphabetically
  const rowKeys = Object.keys(rowsMap).sort();

  // Price calculations
  const calculateTotal = () => {
    return selectedSeats.reduce((sum, seatId) => {
      const match = seats.find(s => s.id === seatId);
      return sum + (match ? match.price : 0);
    }, 0);
  };

  const formattedTime = () => {
    const mins = Math.floor(lockTimer / 60);
    const secs = lockTimer % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-12 space-y-3 bg-slate-950 text-white rounded-2xl min-h-[400px]">
        <div className="w-10 h-10 rounded-full border-4 border-t-indigo-500 border-slate-800 animate-spin" />
        <p className="text-xs font-mono tracking-widest text-slate-400">LOADING REAL-TIME SEAT CHART...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 bg-red-950/30 border border-red-800/80 rounded-2xl text-center space-y-4">
        <p className="text-sm font-semibold text-red-500">{error}</p>
        <button onClick={fetchSeats} className="px-4 py-2 bg-red-800 text-white rounded text-xs font-bold hover:bg-red-700">
          Retry Rendering
        </button>
      </div>
    );
  }

  return (
    <div className="bg-slate-950 text-white rounded-2xl border border-slate-900 shadow-xl overflow-hidden">
      
      {/* Interactive header containing real-time hold info */}
      <div className="bg-slate-900/40 p-5 border-b border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            Live Seating Deck
          </h3>
          <p className="text-[11px] text-slate-400 mt-1">
            Tap a seat to reserve it. Locked seats are secure for 3 minutes during checkout checkout.
          </p>
        </div>

        {selectedSeats.length > 0 && (
          <div className="flex items-center gap-2.5 bg-indigo-950/80 border border-indigo-500/30 px-3.5 py-1.5 rounded-xl font-mono text-xs">
            <Timer className="w-4 h-4 text-indigo-400 animate-spin" />
            <span className="text-slate-300">Session Hold:</span>
            <span className="font-extrabold text-indigo-300 font-sans">{formattedTime()} min</span>
          </div>
        )}
      </div>

      {/* Main Arena Chart Layout */}
      <div className="p-6 overflow-x-auto">
        <div className="min-w-[640px] max-w-4xl mx-auto space-y-8">
          
          {/* Virtual Stage Marker */}
          <div className="relative">
            <div className="w-3/4 mx-auto h-4 bg-gradient-to-b from-indigo-500/10 to-indigo-500/50 rounded-b-xl border-b border-indigo-400/80 shadow-[0_4px_24px_rgba(99,102,241,0.25)] flex items-center justify-center">
              <span className="text-[9px] font-extrabold font-sans tracking-widest text-indigo-100 uppercase py-1">STAGE / FRONT ROW TRANSIT DIRECTIVE</span>
            </div>
          </div>

          {/* Seat Grid Rows */}
          <div className="space-y-3 pt-6">
            {rowKeys.map(rowLetter => {
              const rowSeats = rowsMap[rowLetter];
              return (
                <div key={rowLetter} className="flex items-center justify-between">
                  {/* Row Name Left */}
                  <span className="w-6 font-mono text-xs text-slate-500 font-bold block text-left">
                    {rowLetter}
                  </span>

                  {/* Seats array */}
                  <div className="flex-1 flex justify-center gap-2">
                    {rowSeats.map(seat => {
                      const isSelected = selectedSeats.includes(seat.id);
                      let seatColor = "bg-slate-800 hover:bg-slate-700 border-slate-600 text-slate-300"; // Available Standard
                      let pointerClasses = "cursor-pointer active:scale-95";

                      if (seat.category === "VIP") {
                        seatColor = "bg-yellow-950/50 hover:bg-yellow-900/60 border-yellow-700/60 text-yellow-300";
                      } else if (seat.category === "Premium") {
                        seatColor = "bg-blue-950/50 hover:bg-blue-900/60 border-blue-800/50 text-blue-300";
                      }

                      if (seat.status === 'booked') {
                        seatColor = "bg-slate-900 border-slate-950 text-slate-600 cursor-not-allowed line-through opacity-40";
                        pointerClasses = "";
                      } else if (seat.status === 'locked' && !isSelected) {
                        seatColor = "bg-slate-900 border-red-500/50 text-red-500/60 cursor-not-allowed";
                        pointerClasses = "";
                      } else if (isSelected) {
                        seatColor = "bg-gradient-to-br from-indigo-500 to-indigo-600 border-indigo-400 text-white shadow-lg shadow-indigo-500/20";
                      }

                      return (
                        <button
                          key={seat.id}
                          id={`seat-btn-${seat.id}`}
                          onClick={() => handleSeatClick(seat)}
                          disabled={seat.status === 'booked' || (seat.status === 'locked' && !isSelected)}
                          className={`w-9 h-9 rounded-lg border text-[11px] font-mono font-bold flex flex-col items-center justify-center transition-all ${seatColor} ${pointerClasses}`}
                          title={`Seat: ${seat.id} | ${seat.category} (₹${seat.price})`}
                        >
                          <span>{seat.number}</span>
                          <span className="text-[7px] text-[9px] scale-90 opacity-70 mt-0.5">₹{Math.round(seat.price / 100) * 100}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Row Name Right */}
                  <span className="w-6 font-mono text-xs text-slate-500 font-bold block text-right">
                    {rowLetter}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Seat State Legend */}
          <div className="flex flex-wrap justify-center gap-6 p-4 bg-slate-900/20 rounded-xl border border-slate-900">
            <div className="flex items-center gap-2">
              <span className="w-4.5 h-4.5 rounded bg-slate-800 border border-slate-600 inline-block" />
              <span className="text-[10px] text-slate-400 font-medium">Standard available</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-4.5 h-4.5 rounded bg-yellow-950/50 border border-yellow-700 inline-block text-center text-[7px] text-yellow-300 font-bold pt-0.5">V</span>
              <span className="text-[10px] text-slate-400 font-medium">VIP (A-B) (1.5x)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-4.5 h-4.5 rounded bg-blue-950/50 border border-blue-800 inline-block text-center text-[7px] text-blue-300 font-bold pt-0.5">P</span>
              <span className="text-[10px] text-slate-400 font-medium">Premium (C-F) (1.2x)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-4.5 h-4.5 rounded bg-indigo-500 border border-indigo-400 inline-block" />
              <span className="text-[10px] text-slate-400 font-medium">Selected Seats</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-4.5 h-4.5 rounded bg-slate-900 border border-red-500/50 inline-block" />
              <span className="text-[10px] text-slate-400 font-medium">Pending Release / Engaged</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-4.5 h-4.5 rounded bg-slate-900/45 border border-slate-950 line-through opacity-40 inline-block" />
              <span className="text-[10px] text-slate-400 font-medium">Booked</span>
            </div>
          </div>

        </div>
      </div>

      {/* Cart bottom summary & checkout toggle */}
      <div className="p-5 bg-slate-900 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          {selectedSeats.length > 0 ? (
            <div className="space-y-1">
              <span className="text-[10px] font-mono tracking-wider text-indigo-400 uppercase font-bold">Seats Picked:</span>
              <p className="text-sm font-black text-white">
                {selectedSeats.sort().join(", ")} ({selectedSeats.length} ticket{selectedSeats.length > 1 ? 's': ''})
              </p>
            </div>
          ) : (
            <p className="text-xs text-slate-400 font-medium">
              Select seats on the deck above to complete your booking.
            </p>
          )}
        </div>

        {selectedSeats.length > 0 && (
          <div className="flex items-center gap-5 w-full sm:w-auto">
            <div className="text-right font-sans">
              <span className="block text-[9px] text-slate-400 font-mono">Total Price</span>
              <span className="text-lg font-black text-emerald-400">₹{calculateTotal()}</span>
            </div>

            <button
              id="confirm-checkout-btn"
              onClick={onConfirmSelection}
              className="flex-1 sm:flex-none px-6 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 shadow"
            >
              <CreditCard className="w-4 h-4" /> Go to Payment Gateway
            </button>
          </div>
        )}
      </div>

    </div>
  );
}
