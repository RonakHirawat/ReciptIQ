# ReceiptIQ - Project Context & Structure

## What is ReceiptIQ?
**ReceiptIQ** is a modern, AI-powered financial behavior intelligence dashboard. Unlike traditional expense trackers that just log numbers, ReceiptIQ focuses on **user behavior insights**—analyzing spending habits, identifying impulse purchases, and acting as a personal AI finance coach. 

## Tech Stack
* **Framework:** React + Vite
* **Styling:** Tailwind CSS (Custom glassmorphism design system)
* **Animations:** Framer Motion
* **Charts:** Recharts
* **Icons:** Lucide-React
* **Routing:** React Router v6

## Design Aesthetics (The "Premium Dark" Theme)
* **Colors:** Deep space background (`#0a0a0f`), dark surfaces (`#13131a`), neon green primary accents (`#7fff6e`), soft red for danger/impulse (`#ff6b6b`), and light blue for info (`#6eb5ff`).
* **Typography:** `Syne` for bold headings, `DM Mono` for technical, clean body text.
* **UI Style:** Heavy use of `backdrop-blur` (glassmorphism), subtle neon glow effects on borders and text, rounded corners, and smooth layout animations.

---

## File & Component Structure

The application is structured into modular pages and components:

### 1. `src/App.jsx`
* The root component that wraps the app in `<BrowserRouter>`.
* Includes the global `<Header />` and defines the `<Routes>` for all pages.
* Contains fixed ambient background glows.

### 2. `src/components/`
Modular UI widgets used across the pages:
* **`Header.jsx`**: Responsive navbar with centered title and navigation links.
* **`HealthScoreCard.jsx`**: Animated SVG circular progress ring showing a financial health score (out of 100).
* **`SpendingTimelineCard.jsx`**: Recharts-powered area chart showing weekly spend, highlighting "impulse spikes" in red.
* **`UploadCard.jsx`**: Drag-and-drop receipt uploader with simulated scanning animations.
* **`BehaviorInsightsCard.jsx`**: Displays smart AI notifications (e.g., "Impulse purchases spike after 10 PM").
* **`AINarrative.jsx`**: A paragraph-style AI analysis explaining user habits.
* **`CategoryBreakdownCard.jsx`**: Horizontal animated progress bars showing spending by category.
* **`AICoachChat.jsx`**: A chat interface simulating an AI financial advisor.
* **`ReceiptHistory.jsx`**: A list of recently scanned receipts.
* **`LatestItemsCard.jsx`**: (Now acting as *Item History*) A list of individual items with tags like "Impulse" or "Healthy".
* **`GamificationLayer.jsx`**: Shows user streaks and achievement badges.

### 3. `src/pages/`
The distinct views of the application:
* **`DashboardPage.jsx`**: The main landing view. Contains the `GamificationLayer`, `HealthScoreCard`, and `SpendingTimelineCard`.
* **`UploadPage.jsx`**: A dedicated view for the `UploadCard`.
* **`InsightsPage.jsx`**: The analytical view. Contains `AINarrative`, `BehaviorInsightsCard`, and `CategoryBreakdownCard`.
* **`AICoachPage.jsx`**: A dedicated full-page view for the `AICoachChat`.
* **`HistoryPage.jsx`**: A split view containing both `ReceiptHistory` and `LatestItemsCard` (Item History).

### 4. `src/utils/`
* **`cn.js`**: A utility using `clsx` and `tailwind-merge` to safely construct dynamic Tailwind class names.

### 5. `tailwind.config.js` & `src/index.css`
* Defines the custom color palette, fonts (`syne`, `mono`), and custom utility classes like `.glass-card` and `.text-glow`.

---

## Future Context for GPTs
When asking an LLM/GPT to build upon this codebase:
1. Always maintain the `glass-card` styling and neon aesthetic.
2. Ensure new components use `framer-motion` (`<motion.div>`) to animate in.
3. Place newly requested widgets in `src/components/` and import them into the relevant page in `src/pages/`.
4. Mock data is currently hardcoded inside individual components. If integrating a backend, state management should be lifted to the page level or handled via an API layer.
