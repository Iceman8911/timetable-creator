# Timetable Creator

An intelligent scheduling application that automatically generates optimized timetables for your leisure time. Built with SolidJS, TypeScript, and modern web technologies.

## Overview

Timetable Creator helps you make the most of your free time by automatically scheduling activities based on your availability, priorities, and preferences. Simply define when you're free and what you want to do - the app handles the rest.

## Features

- **Smart Scheduling Algorithm**: Automatically allocates activities based on priority, time constraints, and preferences
- **Flexible Time Management**: Define time in absolute terms (hours/minutes) or as percentages of total time
- **Recurring Schedules**: Set up activities and timespans that repeat daily, weekly, monthly, or yearly
- **Priority-Based Allocation**: Higher priority activities get scheduled first and receive more time
- **Preference System**: Specify preferred days and times of day for each activity
- **Visual Calendar Interface**: Intuitive calendar view for managing your free time
- **Timetable History**: Save and manage generated timetables
- **Data Export/Import**: Backup and restore your data as JSON
- **Theme Support**: Light and dark modes with persistent preferences
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile

## Key Concepts

### Timespan
A period of time representing when you're available (e.g., "2:00 PM to 5:00 PM"). Timespans can:
- Be assigned to specific days
- Repeat on a schedule (daily, weekly, monthly, yearly)
- Overlap (overlaps are automatically handled)

### Activity
Something you want to do during your free time (e.g., reading, exercise, gaming). Activities have:
- **Priority**: Determines scheduling order (lowest, low, normal, high, highest)
- **Time Constraints**: Minimum and maximum duration
- **Frequency**: How often the activity should occur
- **Preferences**: Preferred days of the week and times of day
- **Tags**: Custom labels for organization

### Constraints
Rules that affect how activities are scheduled:
- **Minimum Time**: "Reading should take at least 45 minutes"
- **Maximum Time**: "Gaming should take at most 2 hours"
- **Percentage-Based**: "Exercise should take 15% of my free time"
- **Time Preferences**: "Stretching should occur as early as possible"
- **Day Preferences**: "Yoga should occur on Monday and Wednesday"

Multiple constraints can be applied to activities. Conflicting constraints are resolved by prioritizing the most restrictive.

## Tech Stack

- **Framework**: [SolidJS](https://solidjs.com) - Fine-grained reactive JavaScript framework
- **Meta-Framework**: [SolidStart](https://start.solidjs.com) - SolidJS application framework
- **Language**: [TypeScript](https://typescriptlang.org) - Type-safe JavaScript
- **Styling**: [Tailwind CSS 4](https://tailwindcss.com) - Utility-first CSS framework
- **UI Components**: [DaisyUI](https://daisyui.com) - Tailwind CSS component library
- **Validation**: [Valibot](https://valibot.dev) - Schema validation library
- **Date Utilities**: [date-fns](https://date-fns.org) - Modern date utility library
- **Icons**: [Lucide](https://lucide.dev) - Beautiful icon library
- **Testing**: [Vitest](https://vitest.dev) - Fast unit test framework
- **Runtime**: [Bun](https://bun.sh) - Fast JavaScript runtime and toolkit

## Getting Started

### Prerequisites

- [Bun](https://bun.sh) (v1.0 or higher)
- Node.js 22+ (for compatibility)

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd timetable-creator

# Install dependencies
bun install
```

### Development

```bash
# Start development server
bun run dev

# Run tests
bun run test

# Build for production
bun run build

# Start production server
bun run start
```

The app will be available at `http://localhost:3000`

## Usage

1. **Add Your Free Time**
   - Navigate to the calendar
   - Click a day and add timespans for when you're available
   - Set recurrence (once, daily, weekly, monthly, yearly)

2. **Create Activities**
   - Click "Add Activity"
   - Set name, priority, and time constraints
   - Configure preferences (optional)
   - Add tags for organization (optional)

3. **Generate Timetable**
   - Click "Generate Timetable"
   - Select your date range
   - Review the optimized schedule
   - Save to history with a custom name

4. **Manage Your Data**
   - View saved timetables in History
   - Export all data for backup (Settings)
   - Import data to restore (Settings)
   - Switch between light/dark themes

## Routes

**Note**: The current route implementations (About, Help, Settings, History) are AI-generated and serve as functional placeholders. These will be refined and customized in future updates as development continues.

Available routes:
- `/` - Main timetable creator interface
- `/about` - Project information and features
- `/help` - Tutorials and FAQ
- `/settings` - Theme and data management
- `/history` - Saved timetables archive

## Testing

The project includes comprehensive unit tests:

```bash
# Run all tests
bun run test

# Run tests in watch mode
bun run test --watch
```

## Algorithm

The timetable generation algorithm follows these steps:

1. **Resolve Timespans**: Expand recurring timespans within the date range
2. **Sort by Priority**: Order activities by priority (highest first)
3. **Filter Feasible Activities**: Remove activities that can't fit minimum time requirements
4. **Calculate Durations**: Allocate time based on min/max constraints and remaining capacity
5. **Score Slots**: Rank time slots based on activity preferences (time of day, day of week)
6. **Allocate to Slots**: Assign activities to best-matching slots in priority order
7. **Format Results**: Generate user-friendly output with statistics

The algorithm ensures:
- Higher priority activities are scheduled first
- Minimum time requirements are respected
- Maximum time limits are never exceeded
- Preferred times and days are fav
ored when possible
- Remaining time is distributed fairly among activities

## Data Storage

All data is stored locally in your browser using `localStorage`:
- **Activities**: Your created activities with all settings
- **Timespans**: Your free time slots
- **Timetables**: Generated schedules saved to history
- **Preferences**: Theme choice and first-visit flag

**Privacy**: No data is sent to external servers. Everything stays on your device.

## Contributing

This is a personal project. While it's not currently accepting contributions, feel free to fork and customize for your own needs.

## License

[Your chosen license here]

## Acknowledgments

- Built with [SolidJS](https://solidjs.com)
- Styled with [Tailwind CSS](https://tailwindcss.com) and [DaisyUI](https://daisyui.com)
- Icons from [Lucide](https://lucide.dev)
- Inspired by the need for better time management tools
