import React, { useState, useEffect } from "react";
import { EventTour, Booking, RouteStop, Schedule, EventCategory } from "../types";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, PieChart, Pie, Cell } from "recharts";
import { 
  TrendingUp, Users, DollarSign, Calendar, MapPin, 
  Trash2, Plus, Edit2, CheckCircle, Clock, PlusCircle, ArrowRight
} from "lucide-react";

interface AdminDashboardProps {
  events: EventTour[];
  onRefreshEvents: () => void;
}

const COLORS = ["#6366f1", "#ec4899", "#f59e0b", "#10b981", "#06b6d4"];

export default function AdminDashboard({ events, onRefreshEvents }: AdminDashboardProps) {
  // Stats States
  const [stats, setStats] = useState<any>({
    totalRevenue: 0,
    bookingCount: 0,
    categoriesDistribution: [],
    dailyTrend: []
  });

  const [bookings, setBookings] = useState<Booking[]>([]);

  // Selected item controls
  const [selectedEventId, setSelectedEventId] = useState<string>("");
  const [selectedScheduleId, setSelectedScheduleId] = useState<string>("");

  // Create Event Form inputs
  const [isAddingEvent, setIsAddingEvent] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState<EventCategory>("Concert");
  const [newDescription, setNewDescription] = useState("");
  const [newBanner, setNewBanner] = useState("");
  const [newBasePrice, setNewBasePrice] = useState("1000");

  // Create Schedule Form inputs
  const [newDate, setNewDate] = useState("");
  const [newTime, setNewTime] = useState("");
  const [newVenue, setNewVenue] = useState("");

  // Create Stop Form inputs
  const [newStopCity, setNewStopCity] = useState("");
  const [newStopArrival, setNewStopArrival] = useState("");
  const [newStopDeparture, setNewStopDeparture] = useState("");
  const [newStopVenue, setNewStopVenue] = useState("");

  // State to record form statuses
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const fetchStatsAndBookings = async () => {
    try {
      const statsRes = await fetch("/api/admin/stats");
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData);
      }

      const bookingsRes = await fetch("/api/admin/bookings");
      if (bookingsRes.ok) {
        const bookingsData = await bookingsRes.json();
        setBookings(bookingsData);
      }
    } catch (err) {
      console.error("Could not fetch admin statistics", err);
    }
  };

  useEffect(() => {
    fetchStatsAndBookings();
    if (events.length > 0 && !selectedEventId) {
      setSelectedEventId(events[0].id);
    }
  }, [events]);

  const selectedEvent = events.find(e => e.id === selectedEventId);

  // Auto-select first schedule when selected event changes
  useEffect(() => {
    if (selectedEvent && selectedEvent.schedules.length > 0) {
      setSelectedScheduleId(selectedEvent.schedules[0].id);
    } else {
      setSelectedScheduleId("");
    }
  }, [selectedEventId]);

  const selectedSchedule = selectedEvent?.schedules.find(s => s.id === selectedScheduleId);

  // Trigger Action: Create Event
  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newDescription || !newBasePrice) {
      setErrorMsg("Please specify Title, Description, and base price.");
      return;
    }

    try {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTitle,
          category: newCategory,
          description: newDescription,
          bannerUrl: newBanner || undefined,
          basePrice: Number(newBasePrice),
          capacity: 100,
          schedules: []
        })
      });

      if (!res.ok) throw new Error("Could not construct Event metadata.");
      
      setSuccessMsg(`Successfully created event "${newTitle}"!`);
      setIsAddingEvent(false);
      
      // Clear inputs
      setNewTitle("");
      setNewDescription("");
      setNewBanner("");
      setNewBasePrice("1000");

      onRefreshEvents();
    } catch (err: any) {
      setErrorMsg(err.message || "Error deploying Event template.");
    }
  };

  // Trigger Action: Add Schedule to Event
  const handleAddSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEvent) return;
    if (!newDate || !newTime || !newVenue) {
      alert("Please enter a valid Date, Time, and Venue.");
      return;
    }

    const updatedSchedules = [
      ...selectedEvent.schedules,
      {
        id: `sch-${Date.now()}`,
        date: newDate,
        time: newTime,
        venue: newVenue,
        routeStops: []
      }
    ];

    try {
      const res = await fetch(`/api/events/${selectedEvent.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ schedules: updatedSchedules })
      });

      if (!res.ok) throw new Error("Failed to write Schedule timeline.");
      
      setNewDate("");
      setNewTime("");
      setNewVenue("");
      
      onRefreshEvents();
      alert("Performance/Shift Schedule deployed successfully.");
    } catch (err: any) {
      alert(err.message || "Failed saving schedule.");
    }
  };

  // Trigger Action: Add Stop to Schedule Route Tour
  const handleAddStop = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEvent || !selectedSchedule) return;
    if (!newStopCity || !newStopArrival || !newStopDeparture) {
      alert("Provide City, Arrival, and Departure times for this connection stop.");
      return;
    }

    const newStop: RouteStop = {
      id: `stop-${Date.now()}`,
      cityName: newStopCity,
      arrivalTime: newStopArrival,
      departureTime: newStopDeparture,
      venueName: newStopVenue || selectedSchedule.venue
    };

    const updatedSchedules = selectedEvent.schedules.map(s => {
      if (s.id === selectedSchedule.id) {
        return {
          ...s,
          routeStops: [...(s.routeStops || []), newStop]
        };
      }
      return s;
    });

    try {
      const res = await fetch(`/api/events/${selectedEvent.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ schedules: updatedSchedules })
      });

      if (!res.ok) throw new Error("Could not insert stop in schedule.");

      setNewStopCity("");
      setNewStopArrival("");
      setNewStopDeparture("");
      setNewStopVenue("");

      onRefreshEvents();
    } catch (err: any) {
      alert(err.message || "Failure creating stops.");
    }
  };

  // Trigger Action: Delete Stop from Schedule Route Tour
  const handleDeleteStop = async (stopId: string) => {
    if (!selectedEvent || !selectedSchedule) return;

    const updatedSchedules = selectedEvent.schedules.map(s => {
      if (s.id === selectedSchedule.id) {
        return {
          ...s,
          routeStops: (s.routeStops || []).filter(st => st.id !== stopId)
        };
      }
      return s;
    });

    try {
      const res = await fetch(`/api/events/${selectedEvent.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ schedules: updatedSchedules })
      });

      if (!res.ok) throw new Error("Could not remove transit stop.");
      onRefreshEvents();
    } catch (err: any) {
      alert(err.message || "Failed removing stop node.");
    }
  };

  // Trigger Action: Delete Entire Event
  const handleDeleteEvent = async (id: string) => {
    if (!confirm("Are you sure you want to completely remove this experience entire tour?")) return;

    try {
      const res = await fetch(`/api/events/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Could not clear Event from database.");
      onRefreshEvents();
      setSelectedEventId("");
    } catch (err: any) {
      alert(err.message || "Failed removing Event");
    }
  };

  return (
    <div className="space-y-8 font-sans pb-16">
      
      {/* High-level status headers */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-mono font-extrabold uppercase tracking-widest text-slate-400">Total Confirmed Sales</span>
            <p className="text-2xl font-black text-slate-900">₹{stats.totalRevenue}</p>
          </div>
          <div className="p-3 bg-indigo-50 rounded-xl text-indigo-600">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-mono font-extrabold uppercase tracking-widest text-slate-400">Tickets Issued</span>
            <p className="text-2xl font-black text-slate-900">{stats.bookingCount} Booking Pass</p>
          </div>
          <div className="p-3 bg-emerald-50 rounded-xl text-emerald-600">
            <Users className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-mono font-extrabold uppercase tracking-widest text-slate-400">Total Live Venues</span>
            <p className="text-2xl font-black text-slate-900">{events.length} Event templates</p>
          </div>
          <div className="p-3 bg-amber-50 rounded-xl text-amber-600">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

      </section>

      {/* Interactive visual Recharts layout */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Sales Daily Trend Grid */}
        <div className="lg:col-span-8 bg-white p-5 border border-slate-100 rounded-2xl shadow-xs">
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 mb-4 flex items-center gap-1.5">
            ● Transaction Intake Timeline (INR)
          </h4>
          
          <div className="h-64">
            {stats.dailyTrend && stats.dailyTrend.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.dailyTrend}>
                  <XAxis dataKey="date" fontSize={10} stroke="#94a3b8" />
                  <YAxis fontSize={10} stroke="#94a3b8" />
                  <Tooltip formatter={(value) => [`₹${value}`, "Amount"]} />
                  <Bar dataKey="revenue" fill="#6366f1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 text-xs">
                Waiting for direct sales data to compile charts...
              </div>
            )}
          </div>
        </div>

        {/* Category Share Distribution */}
        <div className="lg:col-span-4 bg-white p-5 border border-slate-100 rounded-2xl shadow-xs flex flex-col justify-between">
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 mb-4">
            ● Category Share (Seats Booked)
          </h4>

          <div className="h-44 w-full flex items-center justify-center">
            {stats.categoriesDistribution && stats.categoriesDistribution.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.categoriesDistribution}
                    dataKey="seatsBooked"
                    nameKey="name"
                    innerRadius={50}
                    outerRadius={70}
                    paddingAngle={3}
                  >
                    {stats.categoriesDistribution.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => [`${v} tickets`, "Count"]} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-xs text-slate-400">No categoric sales registered.</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 text-[10px] font-semibold pt-4 border-t border-slate-100">
            {stats.categoriesDistribution?.map((item: any, idx: number) => (
              <div key={item.name} className="flex items-center gap-1.5 text-slate-600">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                <span>{item.name}: {item.seatsBooked} seats</span>
              </div>
            ))}
          </div>
        </div>

      </section>

      {/* Main Events Timeline & stops managers */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Events navigation list */}
        <div className="lg:col-span-5 bg-white border border-slate-100 rounded-2xl shadow-xs p-5 space-y-4">
          <div className="flex justify-between items-center">
            <h4 className="text-xs font-black uppercase text-slate-900 tracking-wider">
              Experience Tour Templates
            </h4>
            <button
              id="admin-add-evt-btn"
              onClick={() => setIsAddingEvent(!isAddingEvent)}
              className="p-1.5 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition rounded-lg text-xs font-bold flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> New Experience
            </button>
          </div>

          {/* Quick Create Event Form Panel */}
          {isAddingEvent && (
            <form onSubmit={handleCreateEvent} className="bg-slate-50 border border-indigo-100 p-4 rounded-xl space-y-3 font-sans">
              <h5 className="text-[10px] font-extrabold uppercase tracking-wide text-indigo-700">Add New Master Template</h5>
              
              <div className="space-y-2 text-xs">
                <div>
                  <label className="block text-[9px] text-slate-500 mb-0.5">Title Name</label>
                  <input
                    id="new-evt-title"
                    type="text"
                    className="w-full bg-white px-2 py-1.5 border border-slate-200 rounded text-slate-800"
                    placeholder="e.g. Goa Sunburn Festival Link"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[9px] text-slate-500 mb-0.5">Category</label>
                    <select
                      id="new-evt-category"
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value as EventCategory)}
                      className="w-full bg-white px-2 py-1.5 border border-slate-200 rounded text-slate-755 font-semibold cursor-pointer"
                    >
                      <option value="Concert">Concert</option>
                      <option value="Transit">Transit/Train</option>
                      <option value="Theatre">Theatre/Show</option>
                      <option value="Sports">Sports</option>
                      <option value="Festival">Festival</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[9px] text-slate-500 mb-0.5">Base Price (INR)</label>
                    <input
                      id="new-evt-price"
                      type="number"
                      className="w-full bg-white px-2 py-1.5 border border-slate-200 rounded text-slate-850"
                      value={newBasePrice}
                      onChange={(e) => setNewBasePrice(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[9px] text-slate-500 mb-0.5">Description</label>
                  <textarea
                    id="new-evt-desc"
                    rows={2}
                    className="w-full bg-white px-2 py-1.5 border border-slate-200 rounded text-slate-800 text-[11px]"
                    placeholder="Short summary of the tour..."
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-[9px] text-slate-500 mb-0.5">Banner Image URL</label>
                  <input
                    id="new-evt-banner"
                    type="text"
                    className="w-full bg-white px-2 py-1.5 border border-slate-200 rounded text-slate-800 text-[10px]"
                    placeholder="https://images.unsplash.com/..."
                    value={newBanner}
                    onChange={(e) => setNewBanner(e.target.value)}
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddingEvent(false)}
                  className="flex-1 py-1 px-2 border border-slate-200 rounded text-[10px] text-slate-500"
                >
                  Cancel
                </button>
                <button
                  id="submit-new-event-btn"
                  type="submit"
                  className="flex-1 py-1 px-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded text-[10px]"
                >
                  Save Master Event
                </button>
              </div>
            </form>
          )}

          {/* Existing Events loop */}
          <div className="space-y-2">
            {events.map(evt => (
              <div
                key={evt.id}
                onClick={() => setSelectedEventId(evt.id)}
                className={`p-3.5 rounded-xl border transition cursor-pointer flex items-center justify-between ${
                  selectedEventId === evt.id
                    ? "bg-slate-900 border-slate-850 text-white"
                    : "bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-800"
                }`}
              >
                <div className="space-y-1 truncate max-w-[70%]">
                  <span className={`text-[8px] font-black uppercase px-1.5 py-0.5 rounded ${
                    selectedEventId === evt.id ? "bg-indigo-600 text-white" : "bg-indigo-100 text-indigo-700"
                  }`}>
                    {evt.category}
                  </span>
                  <p className="text-xs font-bold truncate">{evt.title}</p>
                  <p className="text-[10px] opacity-70 font-mono">₹{evt.basePrice} base price</p>
                </div>

                <div className="flex space-x-2">
                  <span className="text-[10px] font-mono px-2 py-0.5 bg-slate-200/50 rounded font-bold text-slate-600">
                    {evt.schedules.length} dates
                  </span>
                  <button
                    id={`delete-evt-btn-${evt.id}`}
                    type="button"
                    onClick={(e) => { e.stopPropagation(); handleDeleteEvent(evt.id); }}
                    className="p-1 hover:text-red-500 rounded transition"
                    title="Delete Experience"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

        </div>

        {/* Right Side: Schedules, Timelines, & Route Stops management! */}
        <div className="lg:col-span-7 space-y-6">
          
          {selectedEvent ? (
            <div className="bg-white border border-slate-100 rounded-2xl shadow-xs p-5 space-y-6">
              
              <div className="space-y-1 pb-4 border-b border-slate-100">
                <span className="text-[10px] font-mono text-indigo-600 font-bold uppercase tracking-wider">{selectedEvent.category} schedule controller</span>
                <h3 className="text-sm font-black text-slate-900">{selectedEvent.title}</h3>
              </div>

              {/* Schedules Timelines Picker Tab */}
              <div className="space-y-3">
                <h4 className="text-[11px] font-black uppercase text-slate-800 tracking-wide flex items-center gap-1">
                  <Calendar className="w-4 h-4 text-slate-500" /> Choose Date / Shift to Manage
                </h4>

                <div className="flex flex-wrap gap-1.5">
                  {selectedEvent.schedules.map(sch => (
                    <button
                      key={sch.id}
                      onClick={() => setSelectedScheduleId(sch.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                        selectedScheduleId === sch.id
                          ? "bg-slate-900 text-white"
                          : "bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      {sch.date} ({sch.time})
                    </button>
                  ))}
                </div>

                {/* Subform: Deploy schedule on Event */}
                <form onSubmit={handleAddSchedule} className="p-3 bg-slate-50 border border-slate-200/85 rounded-xl flex flex-wrap items-end gap-3.5 mt-2">
                  <div className="flex-1 min-w-[120px]">
                    <label className="block text-[8px] font-extrabold text-slate-500 uppercase mb-1">Add Date</label>
                    <input
                      id="add-sch-date"
                      type="date"
                      className="w-full bg-white text-xs px-2 py-1.5 border border-slate-300 rounded focus:outline-none"
                      value={newDate}
                      onChange={(e) => setNewDate(e.target.value)}
                    />
                  </div>

                  <div className="flex-1 min-w-[70px]">
                    <label className="block text-[8px] font-extrabold text-slate-500 uppercase mb-1">Add Time</label>
                    <input
                      id="add-sch-time"
                      type="text"
                      placeholder="e.g. 19:30"
                      className="w-full bg-white text-xs px-2 py-1.5 border border-slate-300 rounded focus:outline-none"
                      value={newTime}
                      onChange={(e) => setNewTime(e.target.value)}
                    />
                  </div>

                  <div className="flex-2 min-w-[180px]">
                    <label className="block text-[8px] font-extrabold text-slate-500 uppercase mb-1">Primary Venue</label>
                    <input
                      id="add-sch-venue"
                      type="text"
                      className="w-full bg-white text-xs px-2 py-1.5 border border-slate-300 rounded focus:outline-none"
                      placeholder="Kala Mandir, Gujarat"
                      value={newVenue}
                      onChange={(e) => setNewVenue(e.target.value)}
                    />
                  </div>

                  <button
                    id="submit-add-schedule-btn"
                    type="submit"
                    className="py-1.5 px-3 bg-slate-900 border border-slate-950 text-white text-xs font-bold rounded hover:bg-slate-800 transition"
                  >
                    Deploy Date
                  </button>
                </form>
              </div>

              {/* Dynamic Route Stops lists tracker */}
              {selectedSchedule ? (
                <div className="space-y-4 pt-4 border-t border-slate-150">
                  <div className="bg-slate-950 text-white p-3.5 rounded-xl flex items-center justify-between">
                    <div className="space-y-0.5">
                      <span className="block text-[8px] tracking-wider text-slate-400 uppercase font-mono">Location &amp; Base Station</span>
                      <p className="text-xs font-bold leading-none">{selectedSchedule.venue}</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-[11px] font-black uppercase text-slate-800 tracking-wide flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-indigo-500" /> Route stops sequence ({selectedSchedule.routeStops?.length || 0} stop{selectedSchedule.routeStops?.length !== 1 ? 's' : ''})
                    </h4>

                    {/* Sequence Table */}
                    {selectedSchedule.routeStops && selectedSchedule.routeStops.length > 0 ? (
                      <div className="border border-slate-200 rounded-xl overflow-hidden text-xs">
                        <table className="w-full text-left">
                          <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                            <tr>
                              <th className="p-2 py-1.5">City Name</th>
                              <th className="p-2 py-1.5">Stop Landmark</th>
                              <th className="p-2 py-1.5">Arrival - Depart</th>
                              <th className="p-2 py-1.5 text-center">Delete</th>
                            </tr>
                          </thead>
                          <tbody>
                            {selectedSchedule.routeStops.map((stop, idx) => (
                              <tr key={stop.id} className="border-b border-slate-100 last:border-b-0">
                                <td className="p-2 font-bold text-slate-850">{stop.cityName}</td>
                                <td className="p-2 text-slate-500 text-[11px]">{stop.venueName}</td>
                                <td className="p-2 font-mono text-[10px] text-indigo-600">{stop.arrivalTime} - {stop.departureTime}</td>
                                <td className="p-2 text-center">
                                  <button
                                    id={`delete-stop-btn-${stop.id}`}
                                    onClick={() => handleDeleteStop(stop.id)}
                                    type="button"
                                    className="p-1 text-slate-400 hover:text-red-500 transition"
                                    title="Delete Stop"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="p-4 bg-slate-50 border border-dashed border-slate-200 text-center text-slate-400 text-xs rounded-xl">
                        This schedule is currently direct line / non-stop. Insert structured intermediate transit stops or cities below.
                      </div>
                    )}

                    {/* Subform: Add Route Stop Connection */}
                    <form onSubmit={handleAddStop} className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3 font-sans mt-3">
                      <span className="block text-[9px] text-slate-500 font-extrabold uppercase">Add Stop Node to Transit &amp; Concert Series</span>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                        <div>
                          <label className="block text-[8px] text-slate-500 mb-0.5">City Name</label>
                          <input
                            id="stop-city-input"
                            type="text"
                            placeholder="e.g. Pune Corridor"
                            className="w-full bg-white px-2 py-1 border border-slate-200 rounded text-slate-800"
                            value={newStopCity}
                            onChange={(e) => setNewStopCity(e.target.value)}
                          />
                        </div>

                        <div>
                          <label className="block text-[8px] text-slate-500 mb-0.5">Expected Arrival</label>
                          <input
                            id="stop-arrival-input"
                            type="text"
                            placeholder="e.g. 14:15"
                            className="w-full bg-white px-2 py-1 border border-slate-200 rounded text-slate-800"
                            value={newStopArrival}
                            onChange={(e) => setNewStopArrival(e.target.value)}
                          />
                        </div>

                        <div>
                          <label className="block text-[8px] text-slate-500 mb-0.5">Departure Time</label>
                          <input
                            id="stop-departure-input"
                            type="text"
                            placeholder="e.g. 15:30"
                            className="w-full bg-white px-2 py-1 border border-slate-200 rounded text-slate-800"
                            value={newStopDeparture}
                            onChange={(e) => setNewStopDeparture(e.target.value)}
                          />
                        </div>

                        <div>
                          <label className="block text-[8px] text-slate-500 mb-0.5">Stop landmark (Optional)</label>
                          <input
                            id="stop-venue-input"
                            type="text"
                            placeholder="e.g. Railway Platform 3"
                            className="w-full bg-white px-2 py-1 border border-slate-200 rounded text-slate-800"
                            value={newStopVenue}
                            onChange={(e) => setNewStopVenue(e.target.value)}
                          />
                        </div>
                      </div>

                      <button
                        id="submit-add-stop-btn"
                        type="submit"
                        className="w-full py-1 px-3 bg-indigo-50 border border-indigo-100 hover:bg-indigo-100 text-indigo-700 text-xs font-bold rounded transition flex items-center justify-center gap-1"
                      >
                        <PlusCircle className="w-4 h-4" /> Save Connection Stop Sequence
                      </button>
                    </form>

                  </div>

                </div>
              ) : (
                <p className="text-xs text-slate-400 font-medium italic">Please add a date schedule parameters above.</p>
              )}

            </div>
          ) : (
            <div className="bg-slate-50 border border-slate-200/60 p-12 text-center text-slate-400 text-sm rounded-2xl">
              Choose an Experience from the Left Hand column to configure passenger shifts and route stops.
            </div>
          )}

        </div>

      </section>

      {/* Confirmed Tickets Tracking report */}
      <section className="bg-white rounded-2xl border border-slate-100 p-5 shadow-xs space-y-4">
        <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 border-b border-slate-100 pb-3">
          Passenger Checked &amp; Issued Tickets Logs ({bookings.length})
        </h4>

        {bookings.length > 0 ? (
          <div className="overflow-x-auto text-[11px]">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="p-3">Reference</th>
                  <th className="p-3">Passenger name / Contact</th>
                  <th className="p-3">Event title</th>
                  <th className="p-3">Allocation</th>
                  <th className="p-3">Price Paid</th>
                  <th className="p-3 text-right font-mono">Status code</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((bk) => (
                  <tr key={bk.id} className="border-b border-slate-100 hover:bg-slate-50 transition">
                    <td className="p-3 font-mono font-bold text-indigo-600">{bk.id}</td>
                    <td className="p-3">
                      <div className="font-bold text-slate-850">{bk.userName}</div>
                      <div className="text-slate-400">{bk.userEmail} | {bk.userPhone}</div>
                    </td>
                    <td className="p-3 font-sans font-medium text-slate-800">{bk.event.title}</td>
                    <td className="p-3 font-mono font-extrabold text-[#111]">{bk.seats.sort().join(", ")}</td>
                    <td className="p-3 font-bold text-emerald-600">₹{bk.totalPrice}</td>
                    <td className="p-3 text-right">
                      <span className="inline-block px-1.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-100 font-bold uppercase rounded text-[9px] font-mono">
                        {bk.ticketCode}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-xs text-slate-400 italic">No tickets checked in the sandbox today.</p>
        )}
      </section>

    </div>
  );
}
