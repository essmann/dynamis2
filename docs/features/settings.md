# Settings & Data Management

Configure your preferences and manage your data. Export backups, import data, and customize the app experience.

## Overview

The Settings page provides:
- **Unit configuration** for weight and measurements
- **Appearance** settings (dark mode)
- **Data statistics** overview
- **Data management** (export, import, seed, clear)

## Units

### Weight Unit

Choose between:
- **kg** (kilograms) - Metric system
- **lbs** (pounds) - Imperial system

This affects:
- Body weight entries
- Exercise weights
- Display throughout the app

### Measurement Unit

Choose between:
- **cm** (centimeters) - Metric system
- **in** (inches) - Imperial system

This affects:
- Body measurement entries
- Display throughout the app

> 💡 Changing units affects new entries only. Existing data retains its original unit.

## Appearance

### Dark Mode

Toggle between:
- **Light mode**: White/light gray backgrounds
- **Dark mode**: Dark gray/black backgrounds

The toggle switch shows the current state:
- Left position = Light mode (sun icon)
- Right position = Dark mode (moon icon)

## Data Statistics

View your data at a glance:

| Stat | Description |
|------|-------------|
| Weight Entries | Total body weight logs |
| Measurements | Total measurement logs |
| Workout Logs | Total exercise logs |
| Programs | Number of workout programs |

## Data Management

### Seed Test Data

Populate the app with sample data to explore features:

1. Click **Seed Test Data** (purple button)
2. Confirm the action
3. The app reloads with:
   - 90 days of body weight data (weight loss trend)
   - 90 days of measurements for 7 muscle groups
   - 90 days of exercise logs for 7 compound lifts
   - 1 sample "Push Pull Legs" program

> 💡 Test data respects your current unit settings.

### Export Data

Create a backup of all your data:

1. Click **Export Data**
2. A JSON file downloads automatically
3. File name: `dynamis-backup-YYYY-MM-DD.json`

The export includes:
- Settings (units, dark mode)
- All body weight entries
- All measurement entries
- All exercise logs
- All workout programs

### Import Data

Restore from a backup:

1. Click **Import Data**
2. Select a previously exported JSON file
3. Confirm the import
4. The app reloads with imported data

> ⚠️ Import replaces ALL current data. Export first if you want to keep existing data.

### Clear All Data

Delete all stored data:

1. Click **Clear All Data** (red button)
2. Confirm first warning
3. Confirm second warning
4. All data is deleted and app reloads

> ⚠️ This action cannot be undone. Export your data first!

## Data Storage

### Where Data is Stored

All data is stored in your browser's **localStorage** under the key `dynamis-storage`.

### Storage Limits

- Typical localStorage limit: 5-10 MB
- Dynamis data is usually well under 1 MB even with years of entries

### Data Persistence

Your data persists:
- ✅ After closing the browser
- ✅ After restarting your computer
- ❌ After clearing browser data
- ❌ In private/incognito mode
- ❌ Across different browsers
- ❌ Across different devices

### Backup Recommendations

| Frequency | When |
|-----------|------|
| Weekly | Active users logging daily |
| Monthly | Casual users |
| Before updates | Major browser updates |
| Before clearing | Clearing browser data |

## Privacy

- **No server**: Data never leaves your device
- **No account**: No login or registration required
- **No tracking**: No analytics or telemetry
- **Full control**: Export, import, or delete anytime

## Troubleshooting

### Data Not Saving

1. Check if you're in private/incognito mode
2. Verify localStorage is not full
3. Try clearing cache (not data) and reloading

### Import Failing

1. Ensure file is a valid Dynamis export
2. Check file isn't corrupted
3. Try re-exporting from source

### App Not Loading

1. Clear browser cache
2. Try a different browser
3. Check console for errors (F12)

## Related Features

- [Getting Started](../getting-started.md) - Initial setup
- [Body Weight](./body-weight.md) - Weight tracking features
- [Measurements](./measurements.md) - Measurement tracking features
- [Exercises](./exercises.md) - Exercise tracking features
