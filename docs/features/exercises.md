# Exercise Progress Tracking

Log your workouts and track strength gains over time. See your estimated 1RM progress and review workout history.

## Overview

The Exercises page provides:
- **25+ built-in exercises** across all muscle groups
- **Custom exercise support** for any movement
- **Workout logging** with sets, reps, and weights
- **1RM estimation** using the Brzycki formula
- **Progress graphs** showing strength gains
- **Workout history** with full details

## Exercise Categories

| Category | Example Exercises |
|----------|-------------------|
| Chest | Bench Press, Incline Bench, Dumbbell Fly, Push-ups |
| Back | Deadlift, Barbell Row, Lat Pulldown, Pull-ups |
| Shoulders | Overhead Press, Lateral Raise, Face Pull |
| Biceps | Barbell Curl, Dumbbell Curl, Hammer Curl |
| Triceps | Tricep Pushdown, Skull Crushers, Dips |
| Legs | Squat, Leg Press, Lunges, Leg Curl, Calf Raise |
| Core | Plank, Crunches, Leg Raises |
| Cardio | Running, Cycling, Rowing |

## Selecting an Exercise

1. Use the **Category** filter to narrow down exercises
2. Click on an exercise button to select it
3. The page shows progress data for the selected exercise

## Adding Custom Exercises

1. Click **Add Exercise** button
2. Enter the exercise name
3. Select a category
4. Click **Add Exercise**

Custom exercises appear with a delete option on hover.

## Logging a Workout

### Create a New Log

1. Select an exercise
2. Click **Log Workout**
3. Fill in the form:
   - **Date**: Select the workout date
   - **Sets**: Add your sets (see below)
   - **Notes** (optional): Add workout notes
4. Click **Log Workout**

### Adding Sets

Each set includes:
- **Weight**: The weight used
- **Reps**: Number of repetitions completed
- **Warmup**: Check if this is a warmup set

#### Set Actions
- Click **+ Add Set** to add more sets
- Click the trash icon to remove a set
- Warmup sets are excluded from 1RM calculations

### Example Workout Log

```
Bench Press - January 15, 2024

Set 1: 40kg × 10 (Warmup)
Set 2: 60kg × 6 (Warmup)
Set 3: 80kg × 8
Set 4: 80kg × 7
Set 5: 80kg × 6
Set 6: 75kg × 8

Notes: Felt strong today, good form
```

## Understanding 1RM Estimation

The app calculates your estimated One Rep Max (1RM) using the Brzycki formula:

```
1RM = Weight × (36 / (37 - Reps))
```

This estimates the maximum weight you could lift for a single rep based on your working sets.

### Why Track 1RM?

- **Objective progress measure** that accounts for rep variations
- **Compare across workouts** even when rep ranges differ
- **Program planning** based on percentages of 1RM

## Progress Graph

The progress graph shows:
- **X-axis**: Workout dates
- **Y-axis**: Estimated 1RM
- **Green line**: Your strength progression

Each point represents the best set from that workout (highest estimated 1RM).

## Workout History

Below the graph, you'll see:
- All logged workouts for the selected exercise
- Full set details including warmups
- Date and any notes
- Edit and delete options

## Statistics

| Stat | Description |
|------|-------------|
| **Est. 1RM** | Current estimated one rep max |
| **Workouts** | Total workout logs for this exercise |
| **Last Workout** | Date of most recent log |

## Best Practices

### Logging Tips

1. **Log immediately** after your workout for accuracy
2. **Include warmup sets** marked as warmup
3. **Be consistent** with units (don't mix kg and lbs)
4. **Add notes** for context (new PR, feeling fatigued, etc.)

### Progress Tips

1. **Progressive overload**: Aim to increase weight or reps over time
2. **Track key lifts**: Focus on compound movements
3. **Review regularly**: Check progress graphs weekly/monthly
4. **Adjust programs**: Use data to inform training decisions

## Related Features

- [Workout Programs](./programs.md) - Plan your training
- [Body Weight](./body-weight.md) - Track weight for relative strength
- [Measurements](./measurements.md) - Correlate strength with muscle growth
