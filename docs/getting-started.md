# Getting Started with Dynamis

Dynamis is a workout tracker app designed for both desktop and mobile use. This guide will help you get up and running.

## Installation

### Prerequisites

- Node.js 18 or higher
- npm or yarn package manager

### Setup

```bash
# Clone the repository
git clone https://github.com/yourusername/dynamis.git
cd dynamis

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:5173`

### Production Build

```bash
# Build for production
npm run build

# Preview the production build
npm run preview
```

## First Steps

### 1. Configure Your Units

Navigate to **Settings** and set your preferred units:
- **Weight**: kilograms (kg) or pounds (lbs)
- **Measurements**: centimeters (cm) or inches (in)

### 2. Try Test Data (Optional)

To see the app in action with sample data:
1. Go to **Settings**
2. Click **Seed Test Data**
3. This adds 90 days of sample weight, measurement, and exercise data

### 3. Log Your First Weight Entry

1. Go to **Weight** from the navigation
2. Click **Add Entry**
3. Enter your current weight and date
4. Click **Add**

### 4. Track Your First Measurement

1. Go to **Measurements**
2. Select a measurement type (e.g., Biceps)
3. Click **Add Entry**
4. Enter the measurement value
5. Click **Add**

### 5. Log Your First Workout

1. Go to **Exercises**
2. Select a category (e.g., Chest)
3. Select an exercise (e.g., Bench Press)
4. Click **Log Workout**
5. Add your sets with weight and reps
6. Click **Log Workout**

## Navigation

### Desktop
- Use the sidebar on the left to navigate between sections
- The sidebar shows: Dashboard, Weight, Measurements, Exercises, Programs, Settings

### Mobile
- Use the bottom navigation bar
- All the same sections are accessible via touch-friendly icons

## Data Storage

All your data is stored locally in your browser's localStorage. This means:
- ✅ Your data never leaves your device
- ✅ No account or login required
- ✅ Works offline
- ⚠️ Clearing browser data will delete your progress
- 💡 Use **Export Data** in Settings to backup regularly

## Next Steps

- [Track Body Weight](./features/body-weight.md)
- [Track Measurements](./features/measurements.md)
- [Log Exercise Progress](./features/exercises.md)
- [Create Workout Programs](./features/programs.md)
