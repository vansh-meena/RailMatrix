import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createClient } from '@supabase/supabase-js';
import nodemailer from 'nodemailer';

const MAX_AGE_MS = 15 * 60 * 1000; // only send for events from the last 15 minutes

const esc = (s: unknown) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const inr = (n: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(n);

const fmtDate = (d: string) =>
  new Date(`${d.slice(0, 10)}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });

const row = (k: string, v: string) =>
  `<tr><td style="padding:6px 0;color:#666;width:40%">${esc(k)}</td>` +
  `<td style="padding:6px 0;font-weight:bold">${esc(v)}</td></tr>`;

function page(title: string, rows: string, extra = ''): string {
  return (
    `<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#222">` +
    `<h2 style="color:#483478;margin:0 0 4px">RailMatrix</h2>` +
    `<h3 style="margin:0 0 16px">${esc(title)}</h3>` +
    `<table style="width:100%;border-collapse:collapse;font-size:14px">${rows}</table>${extra}` +
    `<p style="color:#888;font-size:12px;margin-top:24px">Demo project: no real payment was made.</p></div>`
  );
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const token = String(req.headers.authorization ?? '').replace(/^Bearer\s+/i, '');
  const body = (req.body ?? {}) as { type?: string; bookingId?: number };
  const type = body.type;
  const bookingId = body.bookingId;

  if (!token || (type !== 'booked' && type !== 'cancelled') || !Number.isInteger(bookingId)) {
    return res.status(400).json({ error: 'Bad request' });
  }

  const { SUPABASE_URL, SUPABASE_ANON_KEY, GMAIL_USER, GMAIL_APP_PASSWORD } = process.env;
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY || !GMAIL_USER || !GMAIL_APP_PASSWORD) {
    return res.status(500).json({ error: 'Email is not configured' });
  }

  // Act as the logged-in user: row-level security then limits us to their own data
  const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: userData, error: userErr } = await supabase.auth.getUser(token);
  const user = userData?.user;
  if (userErr || !user?.email) {
    return res.status(401).json({ error: 'Not logged in' });
  }

  const { data: b, error: bErr } = await supabase
    .from('bookings')
    .select(
      'booking_id, journey_date, total_passengers, total_fare, refund_amount, status, payment_method, ' +
        'booking_time, cancelled_at, from_station_id, to_station_id, ' +
        'trains(train_name, train_type), passengers(passenger_name, age, gender, seat_number)'
    )
    .eq('booking_id', bookingId)
    .maybeSingle();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const booking = b as any;
  if (bErr || !booking) {
    return res.status(404).json({ error: 'Booking not found' });
  }

  const eventTime = type === 'booked' ? booking.booking_time : booking.cancelled_at;
  const expectedStatus = type === 'booked' ? 'ACTIVE' : 'CANCELLED';
  if (booking.status !== expectedStatus || !eventTime || Date.now() - new Date(eventTime).getTime() > MAX_AGE_MS) {
    return res.status(409).json({ error: 'Nothing to send for this booking right now' });
  }

  const { data: stationRows } = await supabase
    .from('stations')
    .select('station_id, station_name')
    .in('station_id', [booking.from_station_id, booking.to_station_id]);
  const nameOf = (id: number) =>
    stationRows?.find((s: { station_id: number; station_name: string }) => s.station_id === id)?.station_name ??
    `Station #${id}`;

  const train = booking.trains ?? {};
  const passengers: Array<{ passenger_name: string; age: number; gender: string; seat_number: number }> =
    [...(booking.passengers ?? [])].sort((a, z) => a.seat_number - z.seat_number);

  const passengerList =
    `<p style="margin:16px 0 4px;font-weight:bold">Passengers</p><ul style="margin:0;padding-left:18px;font-size:14px">` +
    passengers
      .map((p) => `<li>${esc(p.passenger_name)}, ${esc(p.age)}, ${esc(p.gender)} (seat ${esc(p.seat_number)})</li>`)
      .join('') +
    `</ul>`;

  const baseRows =
    row('Booking ID', `#${booking.booking_id}`) +
    row('Train', `${train.train_name ?? ''} (${train.train_type ?? ''})`) +
    row('Route', `${nameOf(booking.from_station_id)} to ${nameOf(booking.to_station_id)}`) +
    row('Journey date', fmtDate(booking.journey_date));

  let subject: string;
  let html: string;

  if (type === 'booked') {
    subject = `RailMatrix ticket confirmed: Booking #${booking.booking_id}`;
    html = page(
      'Your ticket is confirmed',
      baseRows +
        row('Passengers', String(booking.total_passengers)) +
        row('Payment method', String(booking.payment_method ?? 'Online')) +
        row('Total paid', inr(Number(booking.total_fare ?? 0))),
      passengerList
    );
  } else {
    subject = `RailMatrix booking cancelled: Booking #${booking.booking_id}`;
    html = page(
      'Your booking has been cancelled',
      baseRows + row('Refund amount', inr(Number(booking.refund_amount ?? 0))),
      passengerList
    );
  }

  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user: GMAIL_USER, pass: GMAIL_APP_PASSWORD },
    });
    await transporter.sendMail({
      from: `"RailMatrix" <${GMAIL_USER}>`,
      to: user.email, // always the logged-in account's own address, never from the request
      subject,
      html,
    });
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error('notify: sending failed', e instanceof Error ? e.message : e);
    return res.status(502).json({ error: 'Could not send the email' });
  }
}