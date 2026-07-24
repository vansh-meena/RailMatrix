# 🚆 RailMatrix — Train Ticket Booking System

A desktop-based train ticket booking and route optimization system built in Java, simulating real-world railway booking platforms like IRCTC.

---

## 📸 Overview

RailMatrix is a fully functional Java Swing desktop application that allows users to search trains, book tickets, manage bookings, and receive email confirmations — all connected to a live cloud MySQL database hosted on Railway.

---

## ✨ Features

### User Features
- 🔐 **Register & Login** — Secure authentication with SHA-256 password hashing
- 🔍 **Train Search** — Search by partial station name and journey date
- 🎫 **Book Tickets** — Inter-stop booking with per-segment fare calculation
- 💳 **Payment Window** — Mock payment via GPay, PhonePe, Paytm, UPI, Card, NetBanking
- 📧 **Email Confirmation** — Booking confirmation with passenger details sent automatically
- 📋 **Booking History** — View active and cancelled bookings
- ❌ **Cancel Booking** — Smart refund policy (90/50/25/0%) based on days before journey
- 📧 **Cancellation Email** — Refund details sent on cancellation
- 📅 **Date Picker** — 30-day calendar popup for easy date selection

### Admin Features
- 🛡️ **Admin Portal** — Separate login with brute-force protection (5 attempt lockout)
- 📊 **Dashboard** — Live stats (trains, stations, bookings, users)
- 🚆 **Manage Trains** — View and add trains
- 🚉 **Manage Stations** — View and add stations
- 📋 **All Bookings** — View all user bookings
- 👥 **All Users** — View all registered users

### Technical Features
- 🗺️ **Dijkstra's Algorithm** — Shortest path between any two stations
- 🔄 **Auto Schedule Generation** — 30-day rolling schedule on every startup
- ☁️ **Cloud Database** — Hosted on Railway.app — multiple users, live data
- 🔒 **Transaction Safety** — JDBC transactions prevent partial bookings

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| Java 17 | Core programming language |
| Java Swing | Desktop GUI framework |
| MySQL 8.x | Relational database |
| Railway.app | Cloud database hosting |
| JDBC | Database connectivity |
| JavaMail API | Email notifications |
| SHA-256 | Password hashing |

---

## 📦 Project Structure

```
SmartRailOptimizer/
├── src/com/smartrail/
│   ├── dao/          # Database access (UserDAO, BookingDAO, TrainDAO...)
│   ├── gui/          # All screens (WelcomeScreen, UserDashboard, PaymentGUI...)
│   ├── model/        # Data models (User, Booking, Trains, Passenger...)
│   ├── service/      # Route optimization (Dijkstra, GraphBuilder)
│   └── util/         # DBConnection, EmailService
├── lib/              # External JARs (MySQL connector, JavaMail)
├── database/         # SQL files (schema, data)
└── out/artifacts/    # Compiled JAR
```

---

## 🚀 Getting Started

### Prerequisites
- Java 17 or later → [Download](https://adoptium.net)
- MySQL 8.x (optional — cloud DB already configured)

### Run from JAR (Easiest)
1. Download `SmartRailOptimizer.jar` and `RailMatrix.command` (Mac) or `RailMatrix.bat` (Windows)
2. Double click the launcher file
3. App connects to cloud DB automatically — no setup needed

### Run from Source
1. Clone the repository
   ```bash
   git clone https://github.com/vansh-meena/RailMatrix.git
   cd RailMatrix
   git checkout java-only-version
   ```
2. Open in IntelliJ IDEA
3. Add JARs to classpath (`File → Project Structure → Dependencies`):
   - `mysql-connector-j-9.6.0.jar`
   - `jakarta.mail-2.0.1.jar`
   - `jakarta.activation-2.0.1.jar`
4. Run `WelcomeScreen.java`

---

## 🗄️ Database

Cloud MySQL hosted on **Railway.app** — shared live database.

| Table | Description |
|---|---|
| users | Registered user accounts |
| admins | Admin credentials |
| trains | Train details and fares |
| stations | Station names and cities |
| routes | Route segments with distances and times |
| bookings | Booking records |
| passengers | Passenger details per booking |
| train_schedule | Daily seat availability |

**Data:** 150+ stations · 270+ trains · 375+ route segments · Full Rajasthan coverage

---

## 🔑 Default Admin Credentials

```
Email:    admin001@railmatrix.in
Password: admin001
```

---

## 📧 Email Setup (for developers)

To enable email notifications, update `EmailService.java`:
```java
private static final String FROM_EMAIL    = "your_gmail@gmail.com";
private static final String FROM_PASSWORD = "your_app_password"; // Gmail App Password
```

Generate App Password: Google Account → Security → 2-Step Verification → App Passwords

---

## 🗺️ Route Optimization

RailMatrix uses **Dijkstra's shortest path algorithm** on a graph of 150+ stations. Each station is a node and each route segment is a weighted edge (distance in km).

```
Time Complexity: O((V + E) log V)
V = stations, E = route segments
```

---

## 📱 Refund Policy

| Days Before Journey | Refund |
|---|---|
| More than 7 days | 90% |
| 3–7 days | 50% |
| 1–3 days | 25% |
| Less than 1 day | No refund |

---

## 🔮 Future Scope

- [ ] Web application (Spring Boot + React)
- [ ] Travel class support (Sleeper, 3AC, 2AC, 1AC)
- [ ] Seat selection map
- [ ] PNR status tracking
- [ ] Waitlist management
- [ ] Mobile app (Flutter/React Native)

---

## 👨‍💻 Developer

**Vansh Meena**
B.Tech CSE — JECRC University, Jaipur
Session: 2025–26

---

## 📄 License

This project is built for educational purposes as a Minor Project submission.

© 2026 RailMatrix
