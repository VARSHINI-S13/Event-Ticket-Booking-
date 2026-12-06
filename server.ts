import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { EventTour, Booking, Seat, SeatStatus, RouteStop, Schedule } from "./src/types";

const app = express();
const PORT = 3000;

app.use(express.json());

// In-memory Database state
let events: EventTour[] = [
  {
    id: "evt-1",
    title: "A.R. Rahman - Symphony of Hope Tour",
    category: "Concert",
    description: "Experience the musical maestro live in concert across Indian arenas. This special tour features a 50-piece philharmonic orchestra, guest playback singers, and breathtaking audio-visual systems.",
    bannerUrl: "https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=1200&q=80",
    basePrice: 1500,
    capacity: 100,
    schedules: [
      {
        id: "sch-1a",
        date: "2026-06-15",
        time: "19:00",
        venue: "Jawaharlal Nehru Stadium, New Delhi",
        routeStops: [
          { id: "st-1a-1", cityName: "Delhi Central Gate", arrivalTime: "17:00", departureTime: "18:00", venueName: "Jawaharlal Nehru Stadium Gate 3" },
          { id: "st-1a-2", cityName: "Noida Sector 62", arrivalTime: "15:30", departureTime: "16:00", venueName: "Metro Transit Point" }
        ]
      },
      {
        id: "sch-1b",
        date: "2026-06-20",
        time: "18:30",
        venue: "Palace Grounds, Bengaluru",
        routeStops: [
          { id: "st-1b-1", cityName: "Bengaluru Main Care", arrivalTime: "16:30", departureTime: "17:30", venueName: "Palace Grounds Gate 2" },
          { id: "st-1b-2", cityName: "Electronic City Phase 1", arrivalTime: "14:30", departureTime: "15:00", venueName: "Security Hub Stop" }
        ]
      },
      {
        id: "sch-1c",
        date: "2026-06-28",
        time: "20:00",
        venue: "DY Patil Stadium, Mumbai",
        routeStops: [
          { id: "st-1c-1", cityName: "DY Patil Main Arena", arrivalTime: "18:30", departureTime: "19:30", venueName: "Stadium West Annex Gate" },
          { id: "st-1c-2", cityName: "Thane Assembly Hall", arrivalTime: "16:00", departureTime: "16:45", venueName: "Viviana Corridor Stop" }
        ]
      }
    ]
  },
  {
    id: "evt-2",
    title: "Vande Bharat Wellness Express - Scenic Route",
    category: "Transit",
    description: "A luxury rail-wellness wellness experience navigating through the stunning scenic Western Ghats. In cooperation with Indian Railway Catering and Tourism Corporation (IRCTC). Customizable luxury push-back seating, customized Indian dietary meals, and natural therapy seminars.",
    bannerUrl: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80",
    basePrice: 2400,
    capacity: 100,
    schedules: [
      {
        id: "sch-2a",
        date: "2026-07-01",
        time: "06:00",
        venue: "KSR Bengaluru Central Station (Platform 8)",
        routeStops: [
          { id: "st-2a-1", cityName: "Bengaluru Central", arrivalTime: "05:15", departureTime: "06:00", venueName: "KSR Majestic Platform 8" },
          { id: "st-2a-2", cityName: "Mandya Heritage Halt", arrivalTime: "07:30", departureTime: "07:45", venueName: "Platform 1" },
          { id: "st-2a-3", cityName: "Mysuru Palace Junction", arrivalTime: "09:00", departureTime: "18:00", venueName: "Main Mysuru Terminus" }
        ]
      },
      {
        id: "sch-2b",
        date: "2026-07-05",
        time: "06:00",
        venue: "KSR Bengaluru Central Station (Platform 8)",
        routeStops: [
          { id: "st-2b-1", cityName: "Bengaluru Central", arrivalTime: "05:15", departureTime: "06:00", venueName: "KSR Majestic Platform 8" },
          { id: "st-2b-2", cityName: "Ramanagara Silk Corridor", arrivalTime: "07:05", departureTime: "07:15", venueName: "Ramanagara Junction" },
          { id: "st-2b-3", cityName: "Mysuru Palace Junction", arrivalTime: "08:45", departureTime: "18:00", venueName: "Main Mysuru Terminus" }
        ]
      }
    ]
  },
  {
    id: "evt-3",
    title: "The Ultimate India Comedy Roadshow",
    category: "Theatre",
    description: "Prepare to laugh your heart out! India's biggest comics are hitting the road in a highly modified luxury double-decker bus stage. Hop on and enjoy private lounge seating paired with premium Indian mocktails.",
    bannerUrl: "https://images.unsplash.com/photo-1514306191717-452ec28c7814?auto=format&fit=crop&w=1200&q=80",
    basePrice: 990,
    capacity: 100,
    schedules: [
      {
        id: "sch-3a",
        date: "2026-06-18",
        time: "19:30",
        venue: "Nagar Kala Mandir, Ahmedabad",
        routeStops: [
          { id: "st-3a-1", cityName: "Ahmedabad Main Site", arrivalTime: "18:30", departureTime: "19:30", venueName: "Nagar Kala Mandir Hall 2" },
          { id: "st-3a-2", cityName: "Gandhinagar Suburb", arrivalTime: "17:00", departureTime: "17:45", venueName: "Mahatma Mandir Entry Hall" }
        ]
      },
      {
        id: "sch-3b",
        date: "2026-06-25",
        time: "19:00",
        venue: "Ravindra Bharathi Auditorium, Hyderabad",
        routeStops: [
          { id: "st-3b-1", cityName: "Hyderabad Secunderabad", arrivalTime: "17:30", departureTime: "19:00", venueName: "Ravindra Bharathi Auditorium" },
          { id: "st-3b-2", cityName: "Hitech City Sector Stop", arrivalTime: "15:45", departureTime: "16:30", venueName: "Cyber Gateway Lobby" }
        ]
      }
    ]
  }
];

let bookings: Booking[] = [
  {
    id: "BK-83749",
    event: { id: "evt-1", title: "A.R. Rahman - Symphony of Hope Tour", category: "Concert", bannerUrl: "https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=1200&q=80" },
    schedule: { id: "sch-1a", date: "2026-06-15", time: "19:00", venue: "Jawaharlal Nehru Stadium, New Delhi" },
    seats: ["A4", "A5"],
    totalPrice: 4500, // VIP (1500 * 1.5) * 2
    userName: "Varshu",
    userEmail: "Varshini@gmail.com",
    userPhone: "+91 6383365279",
    paymentMethod: "UPI",
    paymentDetails: "Varshini@indianbank",
    bookingDate: "2026-05-25T10:30:00Z",
    ticketCode: "ARR-SOH-DEL-A4A5"
  },
  {
    id: "BK-47281",
    event: { id: "evt-2", title: "Vande Bharat Wellness Express - Scenic Route", category: "Transit", bannerUrl: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80" },
    schedule: { id: "sch-2a", date: "2026-07-01", time: "06:00", venue: "KSR Bengaluru Central Station (Platform 8)" },
    seats: ["C5"],
    totalPrice: 2880, // Premium (2400 * 1.2) * 1
    userName: "Manju",
    userEmail: "manjuvijaya@gmail.com",
    userPhone: "+91 8300125648",
    paymentMethod: "Card",
    paymentDetails: "💳 Visa *4321",
    bookingDate: "2026-05-25T11:15:00Z",
    ticketCode: "VBE-WEL-BLR-C5"
  }
];

// Map containing Seat Arrays for each unique Schedule ID
const seatMapsRegistry: Record<string, Seat[]> = {};

// Helper tool to yield or generate a seat map for a particular schedule
function getOrCreateSeatMap(scheduleId: string, basePrice: number): Seat[] {
  if (seatMapsRegistry[scheduleId]) {
    // Release any expired seat locks (e.g. locks expire after 3 minutes)
    const now = Date.now();
    seatMapsRegistry[scheduleId] = seatMapsRegistry[scheduleId].map(seat => {
      if (seat.status === 'locked' && seat.lockedUntil && now > seat.lockedUntil) {
        return { ...seat, status: 'available', lockedUntil: undefined };
      }
      return seat;
    });
    return seatMapsRegistry[scheduleId];
  }

  // Create 100 seats in rows A-J
  const rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
  const seatsPerRow = 10;
  const newMap: Seat[] = [];

  rows.forEach(row => {
    let cat: 'VIP' | 'Premium' | 'Standard' = 'Standard';
    let multiplier = 1.0;

    if (row === 'A' || row === 'B') {
      cat = 'VIP';
      multiplier = 1.5;
    } else if (['C', 'D', 'E', 'F'].includes(row)) {
      cat = 'Premium';
      multiplier = 1.2;
    }

    for (let num = 1; num <= seatsPerRow; num++) {
      const seatId = `${row}${num}`;
      let initialStatus: SeatStatus = 'available';

      // Seed already booked seats from our static seed bookings list
      if (scheduleId === "sch-1a" && (seatId === "A4" || seatId === "A5")) {
        initialStatus = 'booked';
      }
      if (scheduleId === "sch-2a" && seatId === "C5") {
        initialStatus = 'booked';
      }

      newMap.push({
        id: seatId,
        row,
        number: num,
        category: cat,
        price: Math.round(basePrice * multiplier),
        status: initialStatus
      });
    }
  });

  seatMapsRegistry[scheduleId] = newMap;
  return newMap;
}

// REST API Definition

// 1. Get all events
app.get("/api/events", (req, res) => {
  res.json(events);
});

// 2. Get single event
app.get("/api/events/:id", (req, res) => {
  const event = events.find(e => e.id === req.params.id);
  if (!event) return res.status(404).json({ error: "Event not found" });
  res.json(event);
});

// 3. Create event/route/schedule (Admin Command)
app.post("/api/events", (req, res) => {
  const { title, category, description, bannerUrl, basePrice, capacity, schedules } = req.body;
  if (!title || !description || !basePrice) {
    return res.status(400).json({ error: "Missing required event master details" });
  }

  const newEvent: EventTour = {
    id: `evt-${Date.now()}`,
    title,
    category: category || "Concert",
    description,
    bannerUrl: bannerUrl || "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80",
    basePrice: Number(basePrice),
    capacity: Number(capacity) || 100,
    schedules: Array.isArray(schedules) ? schedules.map((s, idx) => ({
      id: `sch-${Date.now()}-${idx}`,
      date: s.date || new Date().toISOString().split("T")[0],
      time: s.time || "18:00",
      venue: s.venue || "Multipurpose Stadium, India",
      routeStops: Array.isArray(s.routeStops) ? s.routeStops.map((st, sIdx) => ({
        id: `stop-${Date.now()}-${idx}-${sIdx}`,
        cityName: st.cityName,
        arrivalTime: st.arrivalTime || "17:00",
        departureTime: st.departureTime || "22:00",
        venueName: st.venueName || s.venue
      })) : []
    })) : []
  };

  events.push(newEvent);
  res.status(201).json(newEvent);
});

// 4. Update Event, Routes, and Schedules (Admin Command)
app.put("/api/events/:id", (req, res) => {
  const idx = events.findIndex(e => e.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Event not found" });

  const { title, category, description, bannerUrl, basePrice, capacity, schedules } = req.body;

  events[idx] = {
    ...events[idx],
    title: title !== undefined ? title : events[idx].title,
    category: category !== undefined ? category : events[idx].category,
    description: description !== undefined ? description : events[idx].description,
    bannerUrl: bannerUrl !== undefined ? bannerUrl : events[idx].bannerUrl,
    basePrice: basePrice !== undefined ? Number(basePrice) : events[idx].basePrice,
    capacity: capacity !== undefined ? Number(capacity) : events[idx].capacity,
    schedules: Array.isArray(schedules) ? schedules.map((s, idxS) => ({
      id: s.id || `sch-${Date.now()}-${idxS}`,
      date: s.date,
      time: s.time,
      venue: s.venue,
      routeStops: Array.isArray(s.routeStops) ? s.routeStops.map((st, idxR) => ({
        id: st.id || `stop-${Date.now()}-${idxS}-${idxR}`,
        cityName: st.cityName,
        arrivalTime: st.arrivalTime,
        departureTime: st.departureTime,
        venueName: st.venueName
      })) : []
    })) : events[idx].schedules
  };

  res.json(events[idx]);
});

// 5. Delete Event entire tour (Admin Command)
app.delete("/api/events/:id", (req, res) => {
  const idToRemove = req.params.id;
  const originalLength = events.length;
  events = events.filter(e => e.id !== idToRemove);
  
  if (events.length === originalLength) {
    return res.status(404).json({ error: "Event ID not found" });
  }
  res.json({ success: true, message: "Event removed successfully" });
});

// 6. Get Seat layout & live status for a schedule
app.get("/api/shows/:scheduleId/seats", (req, res) => {
  const { scheduleId } = req.params;
  const { basePrice } = req.query;
  const priceVal = basePrice ? Number(basePrice) : 1000;

  const seatMap = getOrCreateSeatMap(scheduleId, priceVal);
  res.json(seatMap);
});

// 7. Lock / Unlock seat reservations in Real-time (Active lock for 3 minutes)
app.post("/api/shows/:scheduleId/reserve", (req, res) => {
  const { scheduleId } = req.params;
  const { seatIds, lock } = req.body; // lock is boolean (true = lock, false = unlock/release)
  const { basePrice } = req.query;
  const priceVal = basePrice ? Number(basePrice) : 1000;

  if (!seatIds || !Array.isArray(seatIds)) {
    return res.status(400).json({ error: "Missing active seats array" });
  }

  const seatMap = getOrCreateSeatMap(scheduleId, priceVal);
  const lockTime = Date.now() + 3 * 60 * 1000; // 3 mins lock time

  if (lock) {
    // Check if any seat is already locked or booked
    const unavailableSeats: string[] = [];
    seatIds.forEach(id => {
      const s = seatMap.find(item => item.id === id);
      if (!s || s.status !== 'available') {
        unavailableSeats.push(id);
      }
    });

    if (unavailableSeats.length > 0) {
      return res.status(409).json({
        error: "These seat(s) are already held or booked. Please try different seats.",
        unavailableSeats
      });
    }

    // Lock them
    seatMap.forEach(s => {
      if (seatIds.includes(s.id)) {
        s.status = 'locked';
        s.lockedUntil = lockTime;
      }
    });
  } else {
    // Unlock them
    seatMap.forEach(s => {
      if (seatIds.includes(s.id) && s.status === 'locked') {
        s.status = 'available';
        s.lockedUntil = undefined;
      }
    });
  }

  res.json({ success: true, seatMap });
});

// 8. Place secure booking orders and final transaction settlement (UPI / Indian Debit/Credit checkout)
app.post("/api/bookings/checkout", (req, res) => {
  const { 
    eventId, 
    scheduleId, 
    seats, 
    totalPrice, 
    userInfo, 
    paymentMethod, 
    paymentDetails 
  } = req.body;

  if (!eventId || !scheduleId || !seats || !Array.isArray(seats) || seats.length === 0 || !userInfo) {
    return res.status(400).json({ error: "Order details missing or unformatted" });
  }

  const event = events.find(e => e.id === eventId);
  if (!event) return res.status(404).json({ error: "Event ID not found" });

  const schedule = event.schedules.find(s => s.id === scheduleId);
  if (!schedule) return res.status(404).json({ error: "Event Schedule timeframe not found" });

  const seatMap = getOrCreateSeatMap(scheduleId, event.basePrice);
  const targetSeats = seatMap.filter(s => seats.includes(s.id));

  const alreadyBooked = targetSeats.filter(s => s.status === 'booked');
  if (alreadyBooked.length > 0) {
    return res.status(400).json({ error: `Seats ${alreadyBooked.map(v => v.id).join(", ")} are already confirmed bookings.` });
  }

  // Update status to finalized booking
  targetSeats.forEach(s => {
    s.status = 'booked';
    s.lockedUntil = undefined;
  });

  // Calculate high quality unique serial-formatted receipt codes
  const randomizedRef = Math.floor(100000 + Math.random() * 900000);
  const alphaCode = event.title.substring(0, 3).toUpperCase().replace(/[^A-Z]/g, "TKN");
  const ticketCode = `${alphaCode}-${randomizedRef}-${scheduleId.substring(0, 5).toUpperCase()}`;

  const confirmedBooking: Booking = {
    id: `BK-${randomizedRef}`,
    event: {
      id: event.id,
      title: event.title,
      bannerUrl: event.bannerUrl,
      category: event.category
    },
    schedule: {
      id: schedule.id,
      date: schedule.date,
      time: schedule.time,
      venue: schedule.venue
    },
    seats,
    totalPrice: Number(totalPrice),
    userName: userInfo.name,
    userEmail: userInfo.email,
    userPhone: userInfo.phone || "+91 91111 22222",
    paymentMethod: paymentMethod || "UPI",
    paymentDetails: paymentDetails || "Authorized UPI Reference",
    bookingDate: new Date().toISOString(),
    ticketCode
  };

  bookings.push(confirmedBooking);

  res.status(201).json({
    success: true,
    message: "Transaction captured; boarding pass generated.",
    booking: confirmedBooking
  });
});

// 9. Fetch specific Ticket Booking metadata (User Boarding PDF view generator)
app.get("/api/bookings/:id", (req, res) => {
  const bk = bookings.find(b => b.id === req.params.id);
  if (!bk) return res.status(404).json({ error: "Booking ID not found" });
  res.json(bk);
});

// 10. Fetch all Bookings records (Admin Overview summary list)
app.get("/api/admin/bookings", (req, res) => {
  res.json(bookings);
});

// 11. Fetch dashboard analytics for graphs & overview
app.get("/api/admin/stats", (req, res) => {
  const totalRevenue = bookings.reduce((sum, b) => sum + b.totalPrice, 0);
  const bookingCount = bookings.length;

  const categoryCounts: Record<string, number> = {};
  const categorySales: Record<string, number> = {};
  const dailySales: Record<string, { date: string; revenue: number; tickets: number }> = {};

  bookings.forEach(b => {
    // Category totals
    const cat = b.event.category || "Concert";
    categoryCounts[cat] = (categoryCounts[cat] || 0) + b.seats.length;
    categorySales[cat] = (categorySales[cat] || 0) + b.totalPrice;

    // Daily Sales tracking
    const purchaseDay = b.bookingDate ? b.bookingDate.split("T")[0] : "2026-05-25";
    if (!dailySales[purchaseDay]) {
      dailySales[purchaseDay] = { date: purchaseDay, revenue: 0, tickets: 0 };
    }
    dailySales[purchaseDay].revenue += b.totalPrice;
    dailySales[purchaseDay].tickets += b.seats.length;
  });

  // Turn into clean charts array representation
  const categoriesList = Object.keys(categorySales).map(key => ({
    name: key,
    value: categorySales[key],
    seatsBooked: categoryCounts[key] || 0
  }));

  const trendList = Object.values(dailySales).sort((a, b) => a.date.localeCompare(b.date));

  res.json({
    totalRevenue,
    bookingCount,
    categoriesDistribution: categoriesList,
    dailyTrend: trendList
  });
});

// Server boot with development Vite middleware handling
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Vite Server Running] Host port is explicitly requested standard ${PORT}`);
  });
}

startServer();
