# Testing

This document covers testing strategies for Dynamis.

## Current Testing Approach

Dynamis currently uses manual testing. This guide covers how to effectively test the application.

## Manual Testing Checklist

### Setup

```bash
# Start development server
npm run dev

# Or test production build
npm run build
npm run preview
```

### Core Functionality

#### Body Weight

- [ ] Add a new weight entry
- [ ] Edit an existing entry
- [ ] Delete an entry
- [ ] View weight graph
- [ ] Check statistics update correctly
- [ ] Verify sorting by date

#### Measurements

- [ ] Select different measurement types
- [ ] Add a measurement entry
- [ ] Edit an existing entry
- [ ] Delete an entry
- [ ] Add a custom measurement type
- [ ] Delete a custom measurement type
- [ ] View measurement graph

#### Exercises

- [ ] Filter by category
- [ ] Select an exercise
- [ ] Log a workout with multiple sets
- [ ] Mark sets as warmup
- [ ] Edit a workout log
- [ ] Delete a workout log
- [ ] Add a custom exercise
- [ ] Delete a custom exercise
- [ ] View 1RM progress graph

#### Programs

- [ ] Create a new program
- [ ] Add workout days
- [ ] Add exercises to days
- [ ] Edit a program
- [ ] Delete a program
- [ ] Set a program as active
- [ ] View program details

#### Settings

- [ ] Change weight unit
- [ ] Change measurement unit
- [ ] Toggle dark mode
- [ ] Export data
- [ ] Import data
- [ ] Seed test data
- [ ] Clear all data

### Responsive Design

#### Desktop (1024px+)

- [ ] Sidebar navigation visible
- [ ] Content area properly sized
- [ ] Charts display correctly
- [ ] Forms are usable

#### Tablet (768px - 1023px)

- [ ] Sidebar navigation visible
- [ ] Content adjusts appropriately
- [ ] Touch targets are adequate

#### Mobile (<768px)

- [ ] Bottom navigation visible
- [ ] Top header visible
- [ ] Content is scrollable
- [ ] Modals are usable
- [ ] Forms are accessible
- [ ] Charts are readable

### Dark Mode

- [ ] All pages render correctly in dark mode
- [ ] Text is readable
- [ ] Charts have appropriate colors
- [ ] Modals look correct
- [ ] Form inputs are visible

### Edge Cases

#### Empty States

- [ ] Dashboard with no data
- [ ] Weight page with no entries
- [ ] Measurements with no entries
- [ ] Exercises with no logs
- [ ] Programs with no programs

#### Large Data Sets

Seed test data and verify:
- [ ] Weight graph renders with 90+ entries
- [ ] Measurement graph renders correctly
- [ ] Exercise history scrolls properly
- [ ] No performance issues

#### Data Integrity

- [ ] Reload page and verify data persists
- [ ] Export, clear, import and verify data
- [ ] Check dates are sorted correctly

### Browser Compatibility

Test on:
- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Edge (latest)
- [ ] Safari (latest)
- [ ] Mobile Chrome
- [ ] Mobile Safari

## Test Data Generation

### Using Seed Feature

1. Go to Settings
2. Click "Seed Test Data"
3. Confirm the action

This generates:
- 90 days of weight entries
- 90 days of measurements (7 types)
- 90 days of exercise logs (7 exercises)
- 1 sample program

### Manual Test Data

```javascript
// In browser console
const store = JSON.parse(localStorage.getItem('dynamis-storage'));

// Add test weight entry
store.state.bodyWeightEntries.push({
  id: crypto.randomUUID(),
  date: '2024-01-15',
  weight: 75,
  unit: 'kg'
});

localStorage.setItem('dynamis-storage', JSON.stringify(store));
location.reload();
```

## Build Verification

### Type Checking

```bash
npx tsc --noEmit
```

Should complete with no errors.

### Production Build

```bash
npm run build
```

Should complete successfully. Check for:
- Build warnings
- Bundle size warnings
- Asset generation

### Preview Production

```bash
npm run preview
```

Test that production build works correctly.

## Common Issues

### localStorage Issues

**Symptom**: Data not persisting

**Check**:
1. Not in private/incognito mode
2. localStorage not disabled
3. Storage not full

**Debug**:
```javascript
// Check if localStorage works
localStorage.setItem('test', 'value');
console.log(localStorage.getItem('test'));
localStorage.removeItem('test');
```

### State Sync Issues

**Symptom**: UI not updating

**Check**:
1. Component is using useStore correctly
2. Action is updating state immutably
3. No console errors

**Debug**:
```javascript
// View current state
console.log(JSON.parse(localStorage.getItem('dynamis-storage')));
```

### Chart Issues

**Symptom**: Chart not rendering or displaying incorrectly

**Check**:
1. Data format is correct
2. ResponsiveContainer has height
3. Data points have required fields

## Future Testing

### Unit Testing Setup

If adding unit tests:

```bash
npm install -D vitest @testing-library/react @testing-library/jest-dom
```

### Example Test Structure

```typescript
// src/store/index.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { useStore } from './index';

describe('Body Weight Store', () => {
  beforeEach(() => {
    useStore.setState({ bodyWeightEntries: [] });
  });

  it('adds a weight entry', () => {
    const { addBodyWeight, bodyWeightEntries } = useStore.getState();
    
    addBodyWeight({
      date: '2024-01-15',
      weight: 75,
      unit: 'kg',
    });
    
    expect(useStore.getState().bodyWeightEntries).toHaveLength(1);
  });
});
```

### E2E Testing Setup

If adding E2E tests:

```bash
npm install -D playwright
```

### Example E2E Test

```typescript
// tests/weight.spec.ts
import { test, expect } from '@playwright/test';

test('can add weight entry', async ({ page }) => {
  await page.goto('/weight');
  await page.click('text=Add Entry');
  await page.fill('input[type="number"]', '75');
  await page.click('text=Add');
  await expect(page.locator('text=75 kg')).toBeVisible();
});
```

## Reporting Issues

When reporting bugs, include:

1. Steps to reproduce
2. Expected behavior
3. Actual behavior
4. Browser and version
5. Screenshots if applicable
6. Console errors if any
