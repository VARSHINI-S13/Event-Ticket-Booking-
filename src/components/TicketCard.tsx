import { useRef, useState } from "react";
import { Booking } from "../types";
import { Copy, Check, Download, Landmark, Share2, Smartphone, Calendar, MapPin, Tag, ShieldCheck } from "lucide-react";

interface TicketCardProps {
  booking: Booking;
  eventsList: any[];
}

export default function TicketCard({ booking, eventsList }: TicketCardProps) {
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [smsTriggered, setSmsTriggered] = useState(false);

  // Retrieve original event to read schedules/route timings if applicable
  const originalEvent = eventsList.find(e => e.id === booking.event.id);
  const scheduleDetail = originalEvent?.schedules.find((s: any) => s.id === booking.schedule.id);

  // Copy Ticket VPA Code
  const handleCopyCode = () => {
    navigator.clipboard.writeText(booking.ticketCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Simulate ticket download
  const handleDownload = () => {
    setDownloading(true);
    setTimeout(() => {
      setDownloading(false);
      alert(`Boarding Ticket ${booking.id} downloaded successfully inside your browser's download folder!`);
    }, 1500);
  };

  // Simulate automated SMS dispatcher
  const handleSimulateSMS = () => {
    setSmsTriggered(true);
    setTimeout(() => setSmsTriggered(false), 3500);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      
      {/* Dynamic Success Head banner */}
      <h3 className="text-center text-sm font-bold text-slate-850 flex items-center justify-center gap-1.5 p-3.5 bg-indigo-50/50 border border-indigo-100 rounded-xl">
        <ShieldCheck className="w-5 h-5 text-indigo-600 animate-bounce" />
        Automated Boarding Pass Generated &amp; Confirmed!
      </h3>

      {/* Visual Ticket Stub Structure */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xl overflow-hidden font-sans">
        
        {/* Ticket Header Picture Frame */}
        <div className="relative h-32 bg-slate-900 text-white p-5 flex flex-col justify-end">
          <img 
            src={booking.event.bannerUrl} 
            alt={booking.event.title}
            className="absolute inset-0 w-full h-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/60 to-transparent" />
          
          <div className="relative space-y-0.5">
            <span className="text-[10px] bg-indigo-600 text-white py-0.5 px-2 rounded font-black uppercase tracking-wider">
              {booking.event.category} Boarding Pass
            </span>
            <h4 className="text-base font-extrabold tracking-tight mt-1 line-clamp-1">{booking.event.title}</h4>
          </div>
        </div>

        {/* Ticket details layout */}
        <div className="p-6 space-y-6">
          <div className="grid grid-cols-2 gap-4 text-xs font-mono">
            <div>
              <span className="block text-[9px] text-slate-400 uppercase font-semibold">Passenger name</span>
              <span className="font-bold text-slate-900 text-[11px] block">{booking.userName}</span>
            </div>

            <div>
              <span className="block text-[9px] text-slate-400 uppercase font-semibold">Mobile number</span>
              <span className="font-sans font-bold text-slate-900 text-[11px] block">{booking.userPhone}</span>
            </div>

            <div>
              <span className="block text-[9px] text-slate-400 uppercase font-semibold">Show date / timeline</span>
              <span className="font-bold text-slate-900 text-[11px] block">
                {booking.schedule.date} at {booking.schedule.time}
              </span>
            </div>

            <div>
              <span className="block text-[9px] text-slate-400 uppercase font-semibold">Seat allocation</span>
              <span className="font-sans font-black text-indigo-700 text-sm block">
                {booking.seats.sort().join(", ")}
              </span>
            </div>
          </div>

          <div className="border-t border-dashed border-slate-250 py-3 text-xs font-mono space-y-2">
            <div>
              <span className="block text-[9px] text-slate-400 uppercase font-semibold">Boarding Location &amp; Venue</span>
              <span className="font-bold text-slate-800 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-rose-500" />
                {booking.schedule.venue}
              </span>
            </div>

            {/* Timed route Stops tracking if present */}
            {scheduleDetail?.routeStops && scheduleDetail.routeStops.length > 0 && (
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/50 mt-3 space-y-2">
                <span className="block text-[8px] tracking-wider text-slate-500 font-extrabold uppercase mb-1">
                  Scheduled Transit Route Timeline:
                </span>
                
                <div className="relative pl-3.5 border-l-2 border-indigo-500/30 space-y-3">
                  {scheduleDetail.routeStops.map((stop: any, idx: number) => (
                    <div key={idx} className="relative text-[10px] text-slate-700">
                      {/* Node bullet */}
                      <span className="absolute -left-[18px] top-1 w-2 h-2 rounded-full bg-indigo-500 border border-white" />
                      <div className="flex justify-between font-semibold">
                        <span>{stop.cityName}</span>
                        <span className="text-indigo-600 font-mono text-[9px]">{stop.arrivalTime} - {stop.departureTime}</span>
                      </div>
                      <span className="block text-[9px] text-slate-400">{stop.venueName}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Secure details panel with simulated barcode/QR */}
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 grid grid-cols-1 sm:grid-cols-12 items-center gap-6">
            
            {/* Fake QR generator */}
            <div className="sm:col-span-4 flex justify-center">
              <div className="p-2 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col items-center">
                <div className="w-24 h-24 bg-slate-900 rounded-lg flex flex-col p-1.5 justify-between relative overflow-hidden">
                  {/* Visual mockup grids for elegant QR */}
                  <div className="grid grid-cols-4 gap-1 w-full h-full opacity-90">
                    {Array.from({ length: 16 }).map((_, idx) => (
                      <div 
                        key={idx} 
                        className={`rounded-xs ${
                          (idx * 7 + 3) % 4 === 0 || idx === 0 || idx === 3 || idx === 12
                            ? "bg-slate-900 border border-white" 
                            : "bg-white"
                        }`} 
                      />
                    ))}
                  </div>
                </div>
                <span className="text-[7.5px] font-mono tracking-widest text-slate-400 uppercase mt-2 font-bold">LIVE BOARDING QR</span>
              </div>
            </div>

            {/* Barcode and codes */}
            <div className="sm:col-span-8 space-y-3 text-center sm:text-left">
              <div className="space-y-1">
                <span className="block text-[10px] font-mono uppercase tracking-wider text-slate-400">Unique Code:</span>
                <div className="flex items-center justify-center sm:justify-start gap-2">
                  <span className="font-mono font-extrabold text-[#111] bg-white border border-slate-250/90 px-2 py-1 rounded text-xs">{booking.ticketCode}</span>
                  <button 
                    onClick={handleCopyCode}
                    className="p-1 px-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded text-xs"
                    title="Copy Code"
                  >
                    {copied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  </button>
                </div>
              </div>

              {/* Fake visual Barcode lines */}
              <div className="pt-2">
                <div className="h-9 bg-white border border-slate-200 rounded flex overflow-hidden p-1 justify-between max-w-[210px] mx-auto sm:mx-0">
                  {Array.from({ length: 32 }).map((_, idx) => {
                    const lineW = (idx * 11 + 3) % 5 === 0 ? "w-[1px]" : "w-[3px]";
                    const lineBg = idx % 3 === 0 ? "bg-white" : "bg-slate-950";
                    return <div key={idx} className={`${lineW} ${lineBg} h-full`} />;
                  })}
                </div>
                <p className="text-[10px] font-mono text-slate-400 mt-1 uppercase max-w-[210px] text-center sm:text-left">REF: #{booking.id}</p>
              </div>
            </div>

          </div>

          <div className="bg-amber-50 p-3 rounded-xl border border-amber-100/60 text-[10px] text-amber-800 leading-relaxed">
            <strong>Check-in Boarding info:</strong> Please carry dynamic verification code <strong>{booking.ticketCode}</strong> along with valid original ID (e.g. Aadhaar, Driver License). Report at boarding venue 45 minutes prior to listed showtime.
          </div>

        </div>

        {/* Action controls grid */}
        <div className="p-4 bg-slate-900 border-t border-slate-800 flex flex-wrap gap-2.5 justify-between">
          <button
            onClick={handleSimulateSMS}
            className="px-4 py-2 border border-slate-800 text-slate-300 hover:text-white rounded-lg text-xs font-semibold flex items-center gap-1"
          >
            <Smartphone className="w-4 h-4 text-indigo-400" /> Send Automated SMS Copy
          </button>

          <button
            onClick={handleDownload}
            disabled={downloading}
            className="px-5 py-2 bg-gradient-to-r from-indigo-500 to-indigo-600 font-bold text-white rounded-lg text-xs hover:from-indigo-600 hover:to-indigo-700 flex items-center gap-1.5 shadow"
          >
            <Download className="w-3.5 h-3.5 animate-bounce" /> {downloading ? 'Preparing Boarding PDF...' : 'Download Ticket PDF'}
          </button>
        </div>

      </div>

      {/* Pop-up for simulated SMS Ticket generation */}
      {smsTriggered && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white rounded-2xl border border-slate-800 shadow-2xl p-4 max-w-sm font-mono text-[11px] animate-bounce">
          <div className="flex justify-between items-center mb-2 pb-1.5 border-b border-slate-800">
            <span className="text-indigo-400 font-bold">✉ SMS Alert: VERIFIED</span>
            <span className="text-[9px] text-slate-400">Just Now</span>
          </div>
          <p className="leading-relaxed">
            &quot;Ticket CONFIRMED! Ref: {booking.id}. Seat: {booking.seats.sort().join(",")}. Event: {booking.event.title}. Carry Aadhaar verification. Code: {booking.ticketCode} - IndiaTicket&quot;
          </p>
        </div>
      )}

    </div>
  );
}
