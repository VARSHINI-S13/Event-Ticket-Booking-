export type EventCategory = 'Concert' | 'Transit' | 'Theatre' | 'Sports' | 'Festival';

export interface RouteStop {
  id: string;
  cityName: string;
  arrivalTime: string;
  departureTime: string;
  venueName: string;
}

export interface Schedule {
  id: string;
  date: string;
  time: string;
  venue: string;
  routeStops?: RouteStop[]; // Detailed stops for route management
}

export interface EventTour {
  id: string;
  title: string;
  category: EventCategory;
  description: string;
  bannerUrl: string;
  basePrice: number;
  schedules: Schedule[];
  capacity: number;
}

export type SeatStatus = 'available' | 'locked' | 'booked';
export type SeatCategory = 'VIP' | 'Premium' | 'Standard';

export interface Seat {
  id: string; // e.g., "A5"
  row: string; // e.g., "A"
  number: number; // e.g., 5
  category: SeatCategory;
  price: number;
  status: SeatStatus;
  lockedUntil?: number; // timestamp in MS for reservation lock
}

export interface Booking {
  id: string;
  event: {
    id: string;
    title: string;
    bannerUrl: string;
    category: EventCategory;
  };
  schedule: {
    id: string;
    date: string;
    time: string;
    venue: string;
  };
  seats: string[];
  totalPrice: number;
  userName: string;
  userEmail: string;
  userPhone: string;
  paymentMethod: 'UPI' | 'Card' | 'Netbanking';
  paymentDetails: string; // Ref/UPI ID/Card info
  bookingDate: string;
  ticketCode: string; // Unique ticket code
}
