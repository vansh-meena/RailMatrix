export interface Station {
  station_id: number;
  station_name: string;
  city: string;
}

export interface Train {
  train_id: number;
  train_name: string;
  train_type: string;
  departure: string;
  destination: string;
  total_seats: number;
  base_fare: number;
  fare_per_km: number;
}

export interface SearchTrainRow {
  train_id: number;
  train_name: string;
  train_type: string;
  dep_time: string;
  arr_time: string;
  from_stop: number;
  to_stop: number;
  total_km: number;
  fare_per_pax: number;
  available_seats: number;
}

export interface Passenger {
  passenger_name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
}

export interface Booking {
  booking_id: number;
  train_id: number;
  journey_date: string;
  total_passengers: number;
  booking_time: string;
  status: 'ACTIVE' | 'CANCELLED';
  cancelled_at: string | null;
  refund_amount: number | null;
  total_fare: number;
  from_station_id: number;
  to_station_id: number;
  payment_method: string;
  auth_user_id: string;
  trains?: Train | Train[] | null;
}

export interface BookingPassenger {
  passenger_id: number;
  booking_id: number;
  passenger_name: string;
  age: number;
  gender: string;
  seat_number: string | number | null;
}

export interface BookingFlow {
  train: SearchTrainRow;
  fromStation: Station;
  toStation: Station;
  journeyDate: string;
  passengers: Passenger[];
  paymentMethod: string;
}

export type PaymentMethod = 'UPI' | 'Card' | 'Net Banking';
