# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

General fitness enthusiasts who want to monitor their overall progress across multiple dimensions: body weight, body measurements, and strength training. Users range from gym beginners to intermediate lifters who want a simple, unified view of their fitness journey without the complexity of apps designed for competitive athletes.

## Product Purpose

Dynamis helps fitness enthusiasts track their progress in one place—body weight trends, measurement changes, and exercise strength gains—so they can see that their work is paying off and stay motivated. Success means users consistently logging data and gaining insight into their progress over time.

## Positioning

Local-first simplicity: all data stays on the user's device with no account required, while still offering the core tracking features (weight, measurements, 1RM estimation, workout programs) that matter for general fitness progress. Privacy by default, complexity by choice.

## Operating Context

Users log data after workouts or weigh-ins, typically on mobile browsers at the gym or at home. Quick entry matters—users want to log and go, then review trends when they have time. Data export provides peace of mind for backup.

## Capabilities and Constraints

**Current capabilities:**
- Body weight logging with trend charts
- Body measurement tracking (multiple measurement types, custom types supported)
- Exercise logging with sets/reps/weight and estimated 1RM calculation (Brzycki formula)
- Workout program creation and management
- Local storage persistence (browser)
- JSON export/import for backup
- Responsive design for mobile and desktop

**Planned:**
- Native mobile app (future)
- Backend/cloud sync (future)

**Undecided:**
- Authentication/account system design
- Sync conflict resolution strategy

## Brand Commitments

- Name: **Dynamis** (Greek: δύναμις, "power" or "strength")
- Voice: Motivational but not preachy; direct and efficient
- Visual identity: Dark athletic aesthetic with electric rose/orange accents (established)

## Evidence on Hand

- Working web application with full feature set
- Test data seeding for demonstration
- Documentation in `/docs` folder

## Product Principles

1. **Log fast, review later** — Entry should take seconds; analysis can take time.
2. **Your data, your device** — Local-first with export; cloud is opt-in when it arrives.
3. **Progress over perfection** — Show trends and gains, not judgment or gamification pressure.
4. **One app, whole picture** — Weight, measurements, and lifting in one place, not three apps.

## Accessibility & Inclusion

No specific requirements established yet. Standard WCAG 2.1 AA compliance recommended for future work.
