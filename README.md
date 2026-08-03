# ⚡ HabitPulse — Ritual Mastery

A high-performance, dark luxury habit tracker and routine optimization system built with **React 19**, **TypeScript**, **Tailwind CSS**, **Motion**, **Firebase Firestore**, and **Google Gemini 2.5 Flash AI**.

Designed with an obsidian dark aesthetic (`#0F1115` Rich Black, `#1C1E24` Gunmetal, `#BFA48F` Bronze Taupe, and `#EAEAEA` Off-White), HabitPulse delivers a tactile, smooth, and memory-optimized daily ritual mastery experience.

---

## ✨ Key Features

- **🎯 Interactive Daily Routine Matrix**: Group routines by time of day (*Morning*, *Afternoon*, *Evening*), set custom repeat patterns, track active streaks with dynamic fire indicators, and filter by day or category.
- **🕒 Tactile TimePickerWheel**: Precision 3D scroll-wheel time selector allowing seamless hour and minute picking for custom habit reminders.
- **🔔 Real-Time Alarm Protocol**: Background worker checks alarms every 10 seconds, triggering Web Audio API sine-wave chimes, native browser notifications, and an immersive full-screen ringing overlay with instant "Complete" or "Snooze" actions.
- **🤖 Gemini 2.5 Flash AI Coaching**: Instant AI routine evaluation generating motivational feedback, behavioral pattern analysis, and actionable optimization tips. Includes an inline API key configuration popup that safely stores your key in `localStorage`.
- **📊 Advanced Analytics & Visualizations**: Recharts-powered habit completion trends, monthly matrix heatmaps, category distribution metrics, and streak tracking.
- **🖼️ Progress Share Card**: Render and export high-resolution custom achievement cards using `html2canvas` for social sharing.
- **☁️ Cloud & Offline Persistence**: Automatic sync with Firebase Firestore with local fallback and offline resilience.
- **⚡ Performance & Memory Optimized**: Built with `useMemo`, `React.memo` components, passive event listeners, and low-footprint background intervals.

---

## 🛠️ Tech Stack

- **Frontend Framework**: [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- **Build Tool**: [Vite 6](https://vitejs.dev/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Animations**: [Motion](https://motion.dev/) (formerly Framer Motion)
- **Icons**: [Lucide React](https://lucide.dev/)
- **AI Engine**: `@google/genai` (Gemini 2.5 Flash)
- **Database**: Firebase Firestore
- **Charts**: Recharts
- **Image Export**: html2canvas
- **Date Utilities**: date-fns

---

## 🚀 Quick Start

### 1. Prerequisites
Ensure you have **Node.js 18+** installed on your machine.

### 2. Clone the Repository
```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPOSITORY_NAME.git
cd YOUR_REPOSITORY_NAME
