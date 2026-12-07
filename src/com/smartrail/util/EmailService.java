package com.smartrail.util;

import jakarta.mail.*;
import jakarta.mail.internet.*;

import java.util.List;
import java.util.Properties;

public class EmailService {

    // ── Gmail SMTP config ────────────────────────────────────────
    private static final String FROM_EMAIL    = "railmatrix.booking@gmail.com"; // replace
    private static final String FROM_PASSWORD = AppConfig.get("mail.password");
    private static final String FROM_NAME     = "RailMatrix Bookings";

    public static boolean sendVerificationCode(String toEmail, String userName, String code) {
        try {
            Session session = createSession();
            Message msg = new MimeMessage(session);
            msg.setFrom(new InternetAddress(FROM_EMAIL, FROM_NAME));
            msg.setRecipients(Message.RecipientType.TO, InternetAddress.parse(toEmail));
            msg.setSubject("Your RailMatrix verification code");

            String safeName = userName.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;");
            String body = """
            <div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;">
              <h2 style="color:#483478;">RailMatrix</h2>
              <p>Hello <b>%s</b>, use this code to verify your email:</p>
              <p style="font-size:32px;font-weight:bold;letter-spacing:6px;color:#483478;">%s</p>
              <p style="color:#888;">The code expires in 10 minutes. If you didn't sign up, ignore this email.</p>
            </div>
            """.formatted(safeName, code);

            msg.setContent(body, "text/html; charset=utf-8");
            Transport.send(msg);
            return true;
        } catch (Exception e) {
            System.err.println("Failed to send verification email: " + e.getMessage());
            return false;
        }
    }

    private static Session createSession() {
        Properties props = new Properties();
        props.put("mail.smtp.auth",            "true");
        props.put("mail.smtp.starttls.enable", "true");
        props.put("mail.smtp.host",            "smtp.gmail.com");
        props.put("mail.smtp.port",            "587");
        props.put("mail.smtp.ssl.trust",       "smtp.gmail.com");
        props.put("mail.smtp.connectiontimeout", "10000");
        props.put("mail.smtp.timeout", "10000");
        Session session = Session.getInstance(props, new Authenticator() {
            @Override
            protected PasswordAuthentication getPasswordAuthentication() {
                return new PasswordAuthentication(FROM_EMAIL, FROM_PASSWORD);
            }
        });
        session.setDebug(false);
        return session;
    }

    // ────────────────────────────────────────────────────────────
    // BOOKING CONFIRMATION EMAIL
    // ────────────────────────────────────────────────────────────
    public static void sendBookingConfirmation(String toEmail, String userName,
                                               int bookingId, String trainName,
                                               String departure, String destination,
                                               String journeyDate, List<String[]> passengerDetails,
                                               double totalFare, String paymentMethod) {
        try {
            Session session = createSession();
            Message msg = new MimeMessage(session);

            msg.setFrom(new InternetAddress(FROM_EMAIL, FROM_NAME));
            msg.setRecipients(Message.RecipientType.TO, InternetAddress.parse(toEmail));
            msg.setSubject("Booking Confirmed! #" + bookingId + " — " + trainName);

            String body = buildBookingEmailHTML(userName, bookingId, trainName,
                    departure, destination, journeyDate, passengerDetails, totalFare, paymentMethod);

            msg.setContent(body, "text/html; charset=utf-8");
            Transport.send(msg);

            System.out.println("Booking confirmation email sent to " + toEmail);

        } catch (Exception e) {
            System.err.println("Failed to send booking email: " + e.getMessage());
            // Don't crash the app if email fails
        }
    }

    // ────────────────────────────────────────────────────────────
    // CANCELLATION EMAIL
    // ────────────────────────────────────────────────────────────
    public static void sendCancellationConfirmation(String toEmail, String userName,
                                                    int bookingId, String trainName,
                                                    String journeyDate, double refundAmount) {
        try {
            Session session = createSession();
            Message msg = new MimeMessage(session);

            msg.setFrom(new InternetAddress(FROM_EMAIL, FROM_NAME));
            msg.setRecipients(Message.RecipientType.TO, InternetAddress.parse(toEmail));
            msg.setSubject("Booking Cancelled #" + bookingId + " — Refund: ₹" + String.format("%.0f", refundAmount));

            String body = buildCancellationEmailHTML(userName, bookingId, trainName,
                    journeyDate, refundAmount);

            msg.setContent(body, "text/html; charset=utf-8");
            Transport.send(msg);

            System.out.println("Cancellation email sent to " + toEmail);

        } catch (Exception e) {
            System.err.println("Failed to send cancellation email: " + e.getMessage());
        }
    }

    // ────────────────────────────────────────────────────────────
    // BOOKING EMAIL HTML TEMPLATE
    // ────────────────────────────────────────────────────────────
    private static String buildBookingEmailHTML(String userName, int bookingId,
                                                String trainName, String departure,
                                                String destination, String journeyDate,
                                                List<String[]> passengerDetails, double totalFare,
                                                String paymentMethod) {
        StringBuilder paxRows = new StringBuilder();
        for (int i = 0; i < passengerDetails.size(); i++) {
            String[] p = passengerDetails.get(i);
            paxRows.append("""
        <div class="ticket-row">
            <span class="ticket-label">Passenger %d</span>
            <span class="ticket-value">%s | Age: %s | %s</span>
        </div>
        """.formatted(i+1, p[0], p[1], p[2]));
        }

        return """
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <style>
                    body { font-family: 'Helvetica Neue', Arial, sans-serif; background: #f5f0ff; margin: 0; padding: 20px; }
                    .container { max-width: 560px; margin: 0 auto; background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(72,52,120,0.15); }
                    .header { background: linear-gradient(135deg, #32235a, #483478); padding: 28px 32px; }
                    .header h1 { color: white; margin: 0; font-size: 22px; }
                    .header p { color: #c8b8e8; margin: 4px 0 0; font-size: 14px; }
                    .body { padding: 28px 32px; }
                    .greeting { font-size: 16px; color: #32235a; margin-bottom: 20px; }
                    .ticket { background: #f8f4ff; border: 1px solid #dcd0ed; border-radius: 12px; padding: 20px; margin-bottom: 20px; }
                    .ticket-row { display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid #ede5ff; }
                    .ticket-row:last-child { border-bottom: none; }
                    .ticket-label { color: #888; font-size: 13px; }
                    .ticket-value { color: #32235a; font-size: 13px; font-weight: bold; }
                    .route { text-align: center; padding: 16px 0; }
                    .route .from, .route .to { font-size: 18px; font-weight: bold; color: #483478; }
                    .route .arrow { color: #9b59b6; font-size: 22px; margin: 0 12px; }
                    .total { background: #483478; border-radius: 10px; padding: 16px 20px; display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
                    .total-label { color: #c8b8e8; font-size: 14px; }
                    .total-value { color: white; font-size: 24px; font-weight: bold; }
                    .booking-id { text-align: center; background: #ede5ff; border-radius: 8px; padding: 12px; margin-bottom: 20px; }
                    .booking-id span { font-size: 22px; font-weight: bold; color: #483478; letter-spacing: 2px; }
                    .footer { background: #f8f4ff; padding: 16px 32px; text-align: center; color: #aaa; font-size: 12px; }
                    .success-badge { color: #28a050; font-size: 13px; font-weight: bold; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>🚆 RailMatrix</h1>
                        <p>Your booking is confirmed!</p>
                    </div>
                    <div class="body">
                        <p class="greeting">Hello <strong>%s</strong>,<br>Your ticket has been booked successfully. Here are your journey details:</p>

                        <div class="booking-id">
                            Booking ID &nbsp; <span>#%d</span>
                        </div>

                        <div class="route">
                            <span class="from">%s</span>
                            <span class="arrow">→</span>
                            <span class="to">%s</span>
                        </div>

                        <div class="ticket">
                            <div class="ticket-row">
                                <span class="ticket-label">Train</span>
                                <span class="ticket-value">%s</span>
                            </div>
                            <div class="ticket-row">
                                <span class="ticket-label">Journey Date</span>
                                <span class="ticket-value">%s</span>
                            </div>
                            <div class="ticket-row">
                                <span class="ticket-label">Passengers</span>
                                <span class="ticket-value">%d</span>
                            </div>
                            <div class="ticket-row">
                                <span class="ticket-label">Payment Method</span>
                                <span class="ticket-value success-badge">✓ %s</span>
                            </div>
                        </div>
                        
                        <div class="ticket" style="margin-top:12px;">
                                <div class="ticket-row">
                                    <span class="ticket-label" style="font-weight:bold;">Passenger Details</span>
                                </div>
                                %s
                            </div>

                        <div class="total">
                            <span class="total-label">Total Paid</span>
                            <span class="total-value">₹%s</span>
                        </div>

                        <p style="color:#888; font-size:13px; text-align:center;">
                            Please carry a valid photo ID during your journey.<br>
                            For cancellations, visit the RailMatrix app.
                        </p>
                    </div>
                    <div class="footer">
                        © 2026 RailMatrix · This is an automated email, please do not reply.
                    </div>
                </div>
            </body>
            </html>
            """.formatted(
                userName,                    // %s - greeting
                bookingId,                   // %d - booking id
                departure,                   // %s - from
                destination,                 // %s - to
                trainName,                   // %s - train
                journeyDate,                 // %s - date
                passengerDetails.size(),     // %d - passengers count
                paymentMethod,               // %s - payment method
                paxRows.toString(),          // %s - passenger rows
                String.format("%.0f", totalFare) // %s - total
        );
    }

    // ────────────────────────────────────────────────────────────
    // CANCELLATION EMAIL HTML TEMPLATE
    // ────────────────────────────────────────────────────────────
    private static String buildCancellationEmailHTML(String userName, int bookingId,
                                                     String trainName, String journeyDate,
                                                     double refundAmount) {
        return """
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <style>
                    body { font-family: 'Helvetica Neue', Arial, sans-serif; background: #f5f0ff; margin: 0; padding: 20px; }
                    .container { max-width: 560px; margin: 0 auto; background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(72,52,120,0.15); }
                    .header { background: linear-gradient(135deg, #8b0000, #c0392b); padding: 28px 32px; }
                    .header h1 { color: white; margin: 0; font-size: 22px; }
                    .header p { color: #f5b8b8; margin: 4px 0 0; font-size: 14px; }
                    .body { padding: 28px 32px; }
                    .greeting { font-size: 16px; color: #32235a; margin-bottom: 20px; }
                    .info { background: #fff5f5; border: 1px solid #f5c6c6; border-radius: 12px; padding: 20px; margin-bottom: 20px; }
                    .info-row { display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid #ffe0e0; }
                    .info-row:last-child { border-bottom: none; }
                    .info-label { color: #888; font-size: 13px; }
                    .info-value { color: #32235a; font-size: 13px; font-weight: bold; }
                    .refund { background: #28a050; border-radius: 10px; padding: 16px 20px; display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
                    .refund-label { color: #c8f0d8; font-size: 14px; }
                    .refund-value { color: white; font-size: 24px; font-weight: bold; }
                    .footer { background: #f8f4ff; padding: 16px 32px; text-align: center; color: #aaa; font-size: 12px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>🚆 RailMatrix</h1>
                        <p>Your booking has been cancelled</p>
                    </div>
                    <div class="body">
                        <p class="greeting">Hello <strong>%s</strong>,<br>Your booking has been successfully cancelled. Here are the details:</p>

                        <div class="info">
                            <div class="info-row">
                                <span class="info-label">Booking ID</span>
                                <span class="info-value">#%d</span>
                            </div>
                            <div class="info-row">
                                <span class="info-label">Train</span>
                                <span class="info-value">%s</span>
                            </div>
                            <div class="info-row">
                                <span class="info-label">Journey Date</span>
                                <span class="info-value">%s</span>
                            </div>
                        </div>

                        <div class="refund">
                            <span class="refund-label">Refund Amount</span>
                            <span class="refund-value">₹%s</span>
                        </div>

                        <p style="color:#888; font-size:13px; text-align:center;">
                            Refund will be credited to your original payment method within 5-7 business days.
                        </p>
                    </div>
                    <div class="footer">
                        © 2026 RailMatrix · This is an automated email, please do not reply.
                    </div>
                </div>
            </body>
            </html>
            """.formatted(
                userName, bookingId,
                trainName, journeyDate,
                String.format("%.0f", refundAmount)
        );
    }
}
