import { useState } from "react";
import { EventTour, EventCategory } from "../types";
import { Search, MapPin, Calendar, Compass, ArrowRight, Music, Film, Trophy, PartyPopper } from "lucide-react";

interface EventGridProps {
  events: EventTour[];
  onSelectEvent: (event: EventTour) => void;
}

const CATEGORY_COLORS: Record<EventCategory, string> = {
  Concert: "from-purple-500/20 to-indigo-500/20 text-indigo-700 border-indigo-200",
  Transit: "from-amber-500/20 to-orange-500/20 text-amber-700 border-amber-200",
  Theatre: "from-rose-500/20 to-pink-500/20 text-rose-700 border-rose-200",
  Sports: "from-emerald-500/20 to-teal-500/20 text-emerald-700 border-emerald-200",
  Festival: "from-blue-500/20 to-cyan-500/20 text-blue-700 border-blue-200"
};

const CATEGORY_ICONS: Record<EventCategory, any> = {
  Concert: Music,
  Transit: Compass,
  Theatre: Film,
  Sports: Trophy,
  Festival: PartyPopper
};

export default function EventGrid({ events, onSelectEvent }: EventGridProps) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<EventCategory | "All">("All");

  // Filter events based on criteria
  const filteredEvents = events.filter(e => {
    const matchesSearch = e.title.toLowerCase().includes(search.toLowerCase()) || 
                          e.description.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === "All" || e.category === category;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      
      {/* Search & Tabs control grid */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-slate-50 p-4 rounded-xl border border-slate-200/60 shadow-inner">
        <div className="relative w-full md:max-w-sm">
          <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
          <input
            id="event-search"
            type="text"
            className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 focus:outline-none"
            placeholder="Search events, tours or trains..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Category filters */}
        <div className="flex flex-wrap gap-1.5 self-start md:self-auto">
          {(['All', 'Concert', 'Transit', 'Theatre'] as const).map((catName) => (
            <button
              key={catName}
              onClick={() => setCategory(catName)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                category === catName
                  ? "bg-slate-900 text-white shadow-sm"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
              }`}
            >
              {catName}
            </button>
          ))}
        </div>
      </div>

      {/* Events Presentation List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredEvents.map((evt) => {
          const CatIcon = CATEGORY_ICONS[evt.category] || Compass;
          const colors = CATEGORY_COLORS[evt.category] || "bg-slate-100 text-slate-700";

          // Consolidate dates list
          const scheduleSummary = evt.schedules.length 
            ? `${evt.schedules.length} Scheduled Shows / Dates`
            : "No dates configured yet";

          return (
            <article 
              key={evt.id}
              className="group bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-lg transition-all overflow-hidden flex flex-col justify-between"
            >
              {/* Picture Header */}
              <div className="relative h-44 bg-slate-100">
                <img 
                  src={evt.bannerUrl} 
                  alt={evt.title} 
                  className="w-full h-full object-cover group-hover:scale-102 transition duration-300"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent" />
                
                {/* Category Pin */}
                <span className={`absolute top-3 left-3 px-2 py-1 rounded-md text-[9px] font-extrabold uppercase tracking-wider border bg-gradient-to-r ${colors}`}>
                  <span className="flex items-center gap-1">
                    <CatIcon className="w-3.5 h-3.5" /> {evt.category}
                  </span>
                </span>

                {/* Pricing Badget */}
                <div className="absolute bottom-3 right-3 bg-red-500 text-white font-black text-xs px-2.5 py-1 rounded-md">
                  Starting ₹{evt.basePrice}
                </div>
              </div>

              {/* Main Information */}
              <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-1.5">
                  <h3 className="text-sm font-extrabold text-slate-950 group-hover:text-indigo-600 transition-colors">
                    {evt.title}
                  </h3>
                  <p className="text-[11px] text-slate-500 leading-normal line-clamp-2">
                    {evt.description}
                  </p>
                </div>

                <div className="space-y-2 pt-3 border-t border-slate-50">
                  <div className="flex items-center gap-2 text-slate-600 text-[10px] font-medium font-mono">
                    <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                    <span>{scheduleSummary}</span>
                  </div>

                  {evt.schedules[0] && (
                    <div className="flex items-center gap-2 text-slate-600 text-[10px] font-medium font-mono">
                      <MapPin className="w-3.5 h-3.5 text-rose-500" />
                      <span className="truncate">{evt.schedules[0].venue}</span>
                    </div>
                  )}

                  {/* Route Stops Indicator if exists */}
                  {evt.schedules[0]?.routeStops && evt.schedules[0].routeStops.length > 0 && (
                    <div className="bg-amber-50 rounded p-1.5 border border-amber-100/60 text-[9px] text-amber-800 flex items-center gap-1.5 font-mono">
                      <span className="font-bold uppercase">Stops:</span>
                      <span className="truncate flex-1">
                        {evt.schedules[0].routeStops.map(st => st.cityName).join(" → ")}
                      </span>
                    </div>
                  )}
                </div>

                {/* Card Action Trigger */}
                <button
                  onClick={() => onSelectEvent(evt)}
                  className="w-full py-2 bg-slate-950 hover:bg-slate-900 group-hover:bg-indigo-600 text-white rounded-lg text-xs font-bold transition flex items-center justify-center gap-1"
                >
                  View Schedules &amp; Seats
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          );
        })}
      </div>

    </div>
  );
}
