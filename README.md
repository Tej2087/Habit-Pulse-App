# HabitPulse — Ritual Mastery

HabitPulse is a high-performance habit tracking and routine optimization application built with React 19, TypeScript, Tailwind CSS, Motion, Firebase Firestore, and Google Gemini 2.5 Flash.

Designed around a dark luxury palette (`#0F1115` Rich Black, `#1C1E24` Gunmetal, `#BFA48F` Bronze Taupe, and `#EAEAEA` Off-White), HabitPulse offers a responsive, lightweight interface for managing daily routines and tracking consistency over time.

---

## Key Features

- **Daily Routine Matrix**: Organize habits by time of day (Morning, Afternoon, Evening), set custom repeat schedules, track active streaks, and filter routines by category.
- **Time Picker Wheel**: 3D scroll-wheel time selector for setting precise reminder times.
- **Real-Time Alarm Engine**: Background worker checks scheduled alarms every 10 seconds, triggering Web Audio API chimes, native browser notifications, and a full-screen alert overlay with complete or snooze controls.
- **Gemini 2.5 Flash AI Coaching**: Evaluates daily routine data to provide structured feedback, behavioral insights, and actionable recommendations. Includes an in-app API key configuration panel stored locally in the browser.
- **Analytics & Visualizations**: Interactive completion trends, monthly heatmaps, category breakdowns, and performance tracking powered by Recharts.
- **Progress Card Export**: Render and download formatted achievement summaries using `html2canvas` for social sharing.
- **Data Persistence**: Automatic synchronization with Firebase Firestore with offline fallback support.
- **Performance Optimizations**: Built with memoized components, passive event listeners, and low-footprint background intervals to ensure minimal memory overhead.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite 6
- **Styling & Motion**: Tailwind CSS, Motion
- **Icons**: Lucide React
- **AI Integration**: `@google/genai` (Gemini 2.5 Flash)
- **Database**: Firebase Firestore
- **Data Visualization**: Recharts
- **Image Export**: html2canvas
- **Date Handling**: date-fns

---

## Getting Started

### Prerequisites

- Node.js 18.0 or higher
- npm or yarn

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/YOUR_USERNAME/YOUR_REPOSITORY_NAME.git
   cd YOUR_REPOSITORY_NAME
