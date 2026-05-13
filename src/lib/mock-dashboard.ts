import {
  BadgeCheck,
  BellRing,
  CalendarClock,
  ChartNoAxesCombined,
  ClipboardList,
  CreditCard,
  FileDown,
  KeyRound,
  LayoutDashboard,
  ListChecks,
  ShieldCheck,
  Store,
  UsersRound
} from "@/components/icons";
import type { IconComponent } from "@/components/icons";

export type Metric = {
  label: string;
  value: string;
  detail: string;
  icon: IconComponent;
  accent: "teal" | "indigo" | "amber" | "rose";
};

export type ServiceRow = {
  title: string;
  provider: string;
  price: string;
  bookings: number;
  status: "active" | "pending";
  color: string;
};

export type BookingRow = {
  customer: string;
  service: string;
  startsAt: string;
  payment: "paid" | "pending" | "failed";
  total: string;
};

export type SlotRow = {
  time: string;
  booked: number;
  capacity: number;
};

export type EventRow = {
  event: string;
  target: string;
  time: string;
  status: "active" | "pending" | "failed";
};

export const navItems = [
  { label: "Dashboard", icon: LayoutDashboard, active: true },
  { label: "Services", icon: Store },
  { label: "Bookings", icon: ClipboardList },
  { label: "Availability", icon: CalendarClock },
  { label: "Reports", icon: FileDown },
  { label: "Security", icon: ShieldCheck }
];

export const metrics: Metric[] = [
  {
    label: "Active Services",
    value: "18",
    detail: "6 providers online",
    icon: Store,
    accent: "teal"
  },
  {
    label: "Bookings Today",
    value: "42",
    detail: "9 slots near capacity",
    icon: CalendarClock,
    accent: "indigo"
  },
  {
    label: "Monthly Revenue",
    value: "Rs 2.84L",
    detail: "Includes dynamic pricing",
    icon: ChartNoAxesCombined,
    accent: "amber"
  },
  {
    label: "Payment Retries",
    value: "7",
    detail: "2 failures notified",
    icon: CreditCard,
    accent: "rose"
  }
];

export const serviceRows: ServiceRow[] = [
  {
    title: "AC Deep Cleaning",
    provider: "UrbanFix Pro",
    price: "Rs 1,499",
    bookings: 64,
    status: "active",
    color: "#0f766e"
  },
  {
    title: "Home Salon Premium",
    provider: "GlowHaus",
    price: "Rs 2,199",
    bookings: 39,
    status: "active",
    color: "#4f46e5"
  },
  {
    title: "Appliance Repair",
    provider: "QuickServe",
    price: "Rs 899",
    bookings: 51,
    status: "active",
    color: "#a16207"
  },
  {
    title: "Move-out Cleaning",
    provider: "UrbanFix Pro",
    price: "Rs 3,999",
    bookings: 13,
    status: "pending",
    color: "#be123c"
  }
];

export const bookingRows: BookingRow[] = [
  {
    customer: "Riya Mehta",
    service: "AC Deep Cleaning",
    startsAt: "Today, 10:30 AM",
    payment: "paid",
    total: "Rs 1,724"
  },
  {
    customer: "Arjun Patel",
    service: "Home Salon Premium",
    startsAt: "Today, 12:00 PM",
    payment: "pending",
    total: "Rs 2,199"
  },
  {
    customer: "Nisha Rao",
    service: "Appliance Repair",
    startsAt: "Tomorrow, 4:30 PM",
    payment: "failed",
    total: "Rs 899"
  }
];

export const slotRows: SlotRow[] = [
  { time: "10:00", booked: 3, capacity: 5 },
  { time: "10:30", booked: 5, capacity: 5 },
  { time: "11:00", booked: 4, capacity: 5 },
  { time: "11:30", booked: 2, capacity: 5 },
  { time: "12:00", booked: 5, capacity: 5 },
  { time: "12:30", booked: 1, capacity: 5 },
  { time: "13:00", booked: 3, capacity: 5 },
  { time: "13:30", booked: 0, capacity: 5 }
];

export const leaves = [
  { provider: "GlowHaus", date: "2026-05-20", reason: "Staff training" },
  { provider: "QuickServe", date: "2026-05-22", reason: "Regional holiday" },
  { provider: "UrbanFix Pro", date: "2026-05-27", reason: "Inventory audit" }
];

export const apiChecklist = [
  { label: "JWT roles", icon: KeyRound, status: "active" },
  { label: "Redis rate limit", icon: ListChecks, status: "active" },
  { label: "Pub/Sub events", icon: BellRing, status: "active" },
  { label: "CSV exports", icon: FileDown, status: "active" },
  { label: "Slot capacity", icon: BadgeCheck, status: "active" },
  { label: "User scopes", icon: UsersRound, status: "active" }
];

export const eventRows: EventRow[] = [
  {
    event: "booking.created",
    target: "Riya Mehta booked AC Deep Cleaning",
    time: "2 min ago",
    status: "active"
  },
  {
    event: "booking.cancelled",
    target: "Move-out Cleaning slot released",
    time: "18 min ago",
    status: "pending"
  },
  {
    event: "payment.failed",
    target: "Nisha Rao reached 2 retry attempts",
    time: "41 min ago",
    status: "failed"
  }
];

export const roleCards = [
  {
    role: "Admin",
    scope: "Manage every service and view all bookings",
    actions: "Users, services, reports, payment recovery"
  },
  {
    role: "Provider",
    scope: "Own services, leave dates, and provider bookings",
    actions: "Catalog, availability, cancellations"
  },
  {
    role: "Customer",
    scope: "Browse services and manage personal bookings",
    actions: "Book slots, retry payment, cancel booking"
  }
];

export const endpointRows = [
  { method: "POST", path: "/api/auth/login", note: "JWT login" },
  { method: "GET", path: "/api/services/:id/availability", note: "Slot capacity" },
  { method: "POST", path: "/api/bookings", note: "Create booking" },
  { method: "POST", path: "/api/bookings/:id/payment/retry", note: "Retry logic" },
  { method: "GET", path: "/api/reports/monthly-bookings", note: "CSV export" }
];

export const reportTiles = [
  { label: "Weekend surcharge", value: "15%", detail: "Applied at booking time" },
  { label: "Advance discount", value: "10%", detail: "7+ days before slot" },
  { label: "Slot capacity", value: "5", detail: "Bookings per 30 minutes" }
];
