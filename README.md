<div align="right">

**English** · [Bahasa Indonesia](README.id.md)

</div>

# Cukurin: booking, walk-in queue, packages and commission for a barbershop or salon

[![React Native](https://img.shields.io/badge/React_Native-20232A?style=flat-square&logo=react&logoColor=white)](#tech-stack)
[![Expo](https://img.shields.io/badge/Expo-000020?style=flat-square&logo=expo&logoColor=white)](#tech-stack)
[![NestJS](https://img.shields.io/badge/NestJS-E0234E?style=flat-square&logo=nestjs&logoColor=white)](#tech-stack)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)](#tech-stack)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white)](#tech-stack)
[![WhatsApp](https://img.shields.io/badge/WhatsApp-25D366?style=flat-square&logo=whatsapp&logoColor=white)](#tech-stack)

Cukurin manages one barbershop or salon: schedules per barber, a walk-in queue with a wait estimate, packages and memberships, commission, retail stock and customer loyalty. Customers choose a service and barber, see the slots that actually fit, and book. Walk-in customers join the queue through the cashier or a QR code in the shop. Staff see today's schedule, start and close services, and the system computes the bill, commission and stock.

**Product form:** a mobile app for customers, a mobile app for staff (barbers and cashier) and a backend service with push notifications. Customers and staff almost all carry a phone, so the work happens there; there is no separate web dashboard in the first scope.

## Table of contents

- [Background](#background)
- [Roles and permissions](#roles-and-permissions)
- [Features](#features)
- [Benefits](#benefits)
- [Design reference](#design-reference)
- [Architecture](#architecture)
- [Tech stack](#tech-stack)
- [Data model](#data-model)
- [Key flows](#key-flows)
- [Security and reliability](#security-and-reliability)
- [Testing](#testing)
- [Development phases](#development-phases)
- [Customization](#customization)
- [Status](#status)
- [Getting started](#getting-started)
- [Author](#author)

## Background

Bookings arrive by chat and often clash with walk-in customers. Service durations differ (a cut takes 30 minutes, a cut plus colour 2 hours), yet the schedule is kept as if they were all equal. Customers do not show up without notice, barbers sit idle, and month-end commission is computed by hand and argued over.

One empty chair for an hour is lost revenue. With slots that respect real durations, an honest wait estimate and a firm no-show policy, barber utilisation rises without adding chairs. Memberships and points keep customers coming back, and a clear commission record keeps the team on the same page.

## Roles and permissions

One client per installation (one shop), not multi-tenant. If the client has several branches, that is an open question for the owner and is not decided here. Roles are access control inside one shop, enforced on the server. Hiding a menu in the app is never the control.

| Role | Who | Can | Cannot |
| --- | --- | --- | --- |
| **Owner** | The shop owner | Everything: services and prices, barbers and schedules, commission schemes, packages and memberships, refunds and pardons, reports, users, integrations, backups, audit log | Delete or edit the audit log |
| **Cashier** | Front-desk staff | Create and move bookings, manage the walk-in queue, open and close transactions, take payments, sell packages and retail, mark arrival and no-show, print or share receipts | See every barber's commission, change prices or commission schemes, refund above the limit without the owner, edit the audit log |
| **Barber** | A barber or stylist | See own schedule and queue, start and finish own services, add services or products to own transaction (priced by the shop), see own commission, set own availability requests | See other barbers' commission or schedule details, see customers' contact details beyond what the service needs, change prices |
| **Customer** | A client using the app | See services and slots, book, pay, reschedule and cancel within the rules, join the queue, see own history, packages, points and deposits, write a review after a visit | See other customers' data, change a price, review without a completed visit |
| **Public visitor** (no login) | Anyone with the shop QR | See the shop, services, prices and the live queue length; join the queue as a walk-in with a name and phone number | See anyone's booking or personal data |

Sensitive actions (refund, no-show pardon, deposit waiver, price or commission override, deleting a closed transaction, manual points adjustment) require a stated reason and are always written to the audit log with who, what, why and when.

## Features

**Service and barber catalogue**
- Services with a duration, price, category and a clean-up gap (for example 5 minutes); combined services add their durations and the gap is counted once.
- Each barber has a list of services they can do; hair colouring and similar services appear only for barbers certified internally, and a service with no available barber is hidden.
- A weekly work schedule, leave and breaks per barber; a schedule change does not move existing bookings without approval, and conflicts are listed for the cashier to resolve.
- Photos and a short bio for barbers, and a price list that can be shared.
- Service price changes apply to new bookings; an existing booking keeps the price it was made at.

**Booking**
- Slots are computed from the chosen services' duration plus the gap; a slot that does not fit before a break or closing time is not offered.
- A slot can be held by only one customer: a temporary 5-minute hold during checkout, released automatically on expiry and shown as a countdown.
- An "any barber" option: the system picks the barber with the lightest load at that hour, and the customer sees who was assigned.
- A booking for several people at once (for example father and son) holds two barbers at the same time or in sequence, and either person can be cancelled alone.
- Self-service reschedule and cancel up to a cut-off set by the owner; the cashier can move a booking at any time with a reason.
- A booking made by the cashier for a walk-in or a phone call needs only a name and a phone number.
- Back-to-back booking limits per customer, to stop one person blocking a barber's whole day.

**Walk-in queue**
- A queue number through the cashier or QR; the wait estimate is computed from the remaining duration of running services and bookings about to arrive.
- Scheduled bookings take precedence at their time; walk-ins fill the gaps, and a walk-in is only offered a barber who can do the chosen service.
- A missed walk-in customer is called twice, then moved to the end of the queue once; after that cancelled.
- The estimate updates automatically when a service overruns and is sent as a push; a customer can leave the queue with one tap.
- The shop QR shows the live queue length and an estimate without any login.

**Packages, memberships and payment**
- Visit packages (for example 5 cuts) with a validity period; remaining visits drop when a service is closed, not when it is booked, and a package can be limited to certain services.
- A monthly membership with a monthly usage limit; quota does not accumulate, and a pause is limited.
- Payment by cash, QRIS and transfer through an adapter; digital payments are verified and idempotent; split payment (package plus cash top-up) is supported.
- A transaction can include several services and retail products, and is closed only when the total is paid or recorded as unpaid with the owner's approval.
- Receipts as an in-app view, a PDF or a WhatsApp message.

**No-show policy**
- Push reminders the day before and 2 hours before; the customer confirms or cancels with one tap.
- 15 minutes without notice is marked a no-show and the slot is released to the queue.
- Three no-shows within 90 days require a deposit on the next booking; the deposit is forfeited on another no-show and refunded if cancelled in time.
- The owner can pardon a no-show case by case, recorded in the audit log.

**Commission and retail stock**
- Barber commission per service (percent or fixed), including a retail-product bonus; computed when the transaction is paid.
- A service refunded or cancelled after payment reverses its commission, and the reversal shows on the next statement.
- A commission statement per barber and period that the barber can see but not edit; adjustments are separate entries with a reason.
- Retail stock with a minimum level and alerts; selling a product reduces stock in the same transaction, and a refund returns it.
- Stock receiving and adjustment with a reason, and a simple stocktake.

**Reviews and loyalty**
- A review only after a service is closed, one per visit, with an owner reply; abusive reviews can be hidden by the owner, with the hiding recorded.
- Points per rupiah spent, tiers and redemption; points expire after a configured period, and a refund removes the points it earned.
- Referral codes that reward both sides once the new customer completes a first service.

**Reports**
- Occupancy per barber and per hour, revenue by service and by product, no-show rate, repeat-visit rate, package and membership usage, commission totals and retail stock value; CSV export.
- A daily summary the owner can send to their own WhatsApp.

**Administration**
- Opening hours and holidays, cancellation and no-show policy, message templates and integrations from the app or panel.
- Daily backup with retention and a documented restore; an immutable audit log filtered by user, action and date.

## Benefits

**For the owner:** chairs filled, fewer no-shows, and commission and stock without manual notes.

**For customers:** know the exact time and barber, no waiting without certainty, and clear points.

## Design reference

Follows `../../refrensi-design/mobile/mobile-barbershop-booking.png`. What is seen and borrowed: an orange accent on the main button, active tab and featured card, on a clean white background; large rounded corners; a welcome screen with a full photo and two buttons (Get Started, Skip for Now); a home with a greeting, a search with a filter icon, ranked featured cards, a row of service-category icons and popular-service cards with an add button; a five-tab bottom bar (Home, Bookings, Favorites, Messages, Profile); a detail screen with an action row (Call, Message, Direction, Services), a horizontal date picker, a row of times and a wide Book Appointment button at the bottom. This one image is enough; there is no second image. The staff app uses the same style with today's schedule list in place of the catalogue.

## Architecture

```mermaid
flowchart LR
    A["Customer app (Expo)"] --> C["NestJS API"]
    B["Staff app (Expo)"] --> C
    C --> D[("PostgreSQL")]
    C --> E["Task queue"] --> F["Expo Push, QRIS, WhatsApp adapters"]
    C --> G["Object storage<br/>photos"]
```

The customer and staff apps share one Expo project in the skeleton (`mobile/`); they can be split into two entry points by role once the screens exist.

## Tech stack

Customers and staff almost all hold a phone, in the shop or on the street, with a fluctuating mobile signal. Reminders must arrive on time, and the race for the last slot must be handled on the server.

| Layer | Technology | Why |
| --- | --- | --- |
| Customer and staff app | React Native (Expo) | One codebase for Android and iOS; customers use all kinds of phones. |
| Notifications | Expo Push with FCM and APNs | Day-before reminders, queue calls and wait estimates without the customer opening the app. |
| Backend | NestJS (TypeScript) as a modular monolith | Booking, queue and commission modules cleanly separated; types shared with the app. |
| Database | PostgreSQL, one database per client | Row locks and time-range exclusion constraints prevent double slots. Not multi-tenant. |
| Scheduled jobs | BullMQ or pg-boss (not installed yet) | Hold expiry, reminders and no-show marking. |
| App local cache | MMKV and a light action queue (not installed yet) | The latest schedule stays visible when signal drops; actions are clearly refused when offline. |
| Files | S3-compatible object storage | Service and barber photos. |
| Integration | QRIS and WhatsApp through adapters | Can be switched off by configuration. |
| Tests | Vitest (backend and app logic) | Fast, repeatable tests in CI. |

## Data model

Customer, Service, Barber, WorkSchedule, Leave, Booking, BookingItem, SlotHold, WalkInQueue, Package, Membership, QuotaUsage, Transaction, Payment, Commission, Product, StockMovement, Review, LoyaltyPoint, Referral, Deposit, Notification, User, Role, AuditLog.

## Key flows

- **Booking:** `held` (5 minutes), `confirmed`, `reminded`, `arrived`, `in progress`, `done`, `paid`. Branches: `cancelled` (with or without a deposit refund), `no-show`, `rescheduled`.
- **Walk-in queue:** `waiting`, `called`, `in progress`, `done`, with `missed` and `cancelled` branches.
- **Transaction:** `open`, `paid` or `unpaid (approved)`, `closed`; a refund creates reversing commission, stock and points entries.
- **Package:** `active`, `used up` or `expired`; a visit is consumed at service close.
- Every status change is written to the audit log.

## Security and reliability

- Access rights per role are checked on the server; a barber cannot read other customers' data or other barbers' commission.
- Customer login by phone number with a one-time code, rate-limited.
- Payment callbacks have their signature verified and are idempotent.
- Money is stored as integer rupiah, never floating point.
- Reminders are sent at least once and not duplicated; a failed push is retried then falls back to WhatsApp if enabled.
- Slot holds and bookings use database constraints, so two customers cannot take the same slot even in a race.
- Encrypted daily PostgreSQL backup with regular restore tests.

## Testing

- Unit tests for slot calculation, combined durations (one gap), commission and its reversal, and package and membership quota.
- Concurrency tests for two customers racing for the last slot and two cashiers closing the same transaction.
- Property tests for the queue estimate.
- Flows from booking to payment, no-show and cancel with a deposit.
- Push failure and duplicate payment callbacks.
- Permission tests for every role against every sensitive endpoint.
- The app on a network dropping mid-checkout.

## Development phases

1. Catalogue, barber schedules, booking and basic payment.
2. Walk-in queue, wait estimate and push notifications.
3. No-show policy, deposits, packages and memberships.
4. Commission, retail stock, reviews, loyalty and reports.

## Customization

Business name, logo, accent colour, services and durations, opening hours, clean-up gap, cancellation limit, no-show rules, commission scheme, point tiers and message templates, through configuration, not by editing core code. One client per installation, not multi-tenant.

## Status

The project skeleton is installed and builds: a NestJS API (`backend/`) and an Expo (React Native) app (`mobile/`) with passing starter tests and CI. The database layer, push notifications and features are not implemented yet. The Android bundle is verified to build; the app has not been run on a device or simulator.

## Getting started

### Requirements

- Node.js 24+ and npm
- PostgreSQL 16+ (needed once the database layer is added; not needed to run the skeleton)
- For running the app: the Expo Go app on a phone, or an Android emulator or iOS simulator

### 1. Backend (API)

```bash
cd backend
npm install
cp .env.example .env
npm run start:dev          # http://localhost:3000
```

### 2. Mobile app

```bash
cd mobile
npm install
npm start                  # opens the Expo dev server; scan the QR with Expo Go
```

### Tests

```bash
cd backend && npm test && npm run test:e2e && npm run build
cd mobile && npm test && npm run typecheck && npm run build
```

### Deployment

Run the API with Node.js behind Nginx and a PostgreSQL database. App releases are built with Expo's tooling. Containerisation is done by hand on the VPS and is not part of this repository.

## Author

**Rizky Eka Haryadi**  
[GitHub](https://github.com/Rizky28eka) · [LinkedIn](https://www.linkedin.com/in/rizky28eka/) · [Portfolio](https://heyeka.io)
