# Dynamis - Workout Tracker

A modern, responsive workout tracker app for desktop and mobile. Track your body weight, measurements, exercise progress, and manage workout programs.

![Dynamis Screenshot](docs/screenshot.png)

## Features

### 📊 Body Weight Tracking
- Log daily body weight with notes
- Visualize weight trends over time with interactive graphs
- Track total change, lowest, and highest weight

### 📏 Body Measurements
- Track measurements for biceps, chest, waist, hips, thighs, and more
- Add custom measurement types (e.g., upper arm, forearm)
- View progress graphs for each measurement type
- Track gains over time

### 💪 Exercise Progress Tracking
- Log workouts with sets, reps, and weights
- Track estimated 1RM progress over time
- 25+ built-in exercises across all muscle groups
- Add custom exercises
- Mark warmup sets separately
- View workout history for each exercise

### 📋 Workout Programs
- Create custom workout programs
- Organize workouts into training days
- Add exercises with target sets and reps
- Set one program as active
- View detailed program breakdowns

### ⚙️ Settings & Data Management
- Choose between kg/lbs and cm/in units
- Dark/Light mode toggle
- Export data for backup
- Import data from backup
- Clear all data option

## Tech Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **Zustand** - State management with persistence
- **Recharts** - Charts and graphs
- **React Router** - Navigation
- **Lucide React** - Icons
- **date-fns** - Date formatting

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/dynamis.git
cd dynamis

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Mobile Support

Dynamis is fully responsive and works great on mobile devices:

- Bottom navigation bar on mobile
- Side navigation on desktop
- Touch-friendly UI elements
- PWA-ready meta tags

## Data Storage

All data is stored locally in your browser using localStorage. Your data never leaves your device. Use the export feature in Settings to backup your data.

## Project Structure

```
src/
├── components/     # Reusable UI components
│   ├── Layout.tsx      # Main app layout with navigation
│   ├── Modal.tsx       # Reusable modal component
│   └── EmptyState.tsx  # Empty state placeholder
├── pages/          # Main page components
│   ├── Dashboard.tsx   # Home dashboard
│   ├── Weight.tsx      # Body weight tracking
│   ├── Measurements.tsx # Body measurements
│   ├── Exercises.tsx   # Exercise progress
│   ├── Programs.tsx    # Workout programs
│   └── Settings.tsx    # App settings
├── store/          # Zustand state management
│   └── index.ts        # Store with all state slices
├── types/          # TypeScript type definitions
│   └── index.ts        # All app types
├── App.tsx         # Root component with routing
├── main.tsx        # Entry point
└── index.css       # Global styles with Tailwind
```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - feel free to use this project for personal or commercial purposes.
