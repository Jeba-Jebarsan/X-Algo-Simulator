# 🦅 PHOENIX SIMULATOR (X Algorithm Pro)

> "A Grok-based ranking engine modeling tool. Test how the algorithm predicts virality."

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![React](https://img.shields.io/badge/React-19.0-blue)
![Vite](https://img.shields.io/badge/Vite-6.0-purple)
![Tailwind](https://img.shields.io/badge/Tailwind-CSS-cyan)

## 📌 Overview

**Phoenix Simulator** is an open-source educational tool designed to visualize and simulate the ranking logic of social media algorithms (modeled after the "Phoenix" architecture). It allows users to input various engagement metrics and scenarios to see how they impact "Virality Potential," "OON (Out Of Network) Eligibility," and potential penalties like "Diversity Decay."

This project is a **standalone frontend application** built with React, Vite, and Recharts. It does not require any backend or external API keys.

## ✨ Features

- **Real-time Simulation**: Adjust interaction probabilities (Likes, Reposts, Replies, Video Watches) and see instant feedback on the algorithm's score.
- **Strategy Laboratory**: One-click "What-If" scenarios (e.g., "Viral Video", "Engagement Trap", "Mute Bomb") to test specific content strategies.
- **Visual Analytics**:
  - **Contribution Weights**: Vertical bar chart showing which actions are driving the score.
  - **Decay Curve**: Visualization of the exponential penalty for posting too frequently (`DECAY_CONSTANT`).
- **Detailed Scoring**:
  - **Phoenix Score**: The raw adjusted reach value.
  - **Algo State**: Classifies content as *Virality Potential*, *Boosted*, *Neutral*, or *Suppressed*.
  - **OON Eligibility**: Checks if content meets the quality bar for distribution beyond followers.

## 🛠️ Technology Stack

- **Framework**: [React](https://react.dev/) (v19)
- **Build Tool**: [Vite](https://vitejs.dev/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Charts**: [Recharts](https://recharts.org/)
- **Language**: TypeScript

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/x-algo-pro-simulator.git
   cd x-algo-pro-simulator
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run the development server**
   ```bash
   npm run dev
   ```

4. **Build for production**
   ```bash
   npm run build
   ```

## 🧠 How It Works

The simulator calculates a **Final Score** based on weighted engagement probabilities.

1.  **Positive Signals**: Likes, Reposts, Quotes, Bookmarks, Video Watch Time.
2.  **Negative Signals**: Mutes, Blocks, Reports, "Not Interested".
3.  **Decay Factor**: A penalty applied to spammy behavior (posting too many times in a short window).

```typescript
Final Score = (Base Score + Σ Positive Weights - Σ Negative Weights) * Decay Factor
```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1.  Fork the Project
2.  Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3.  Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4.  Push to the Branch (`git push origin feature/AmazingFeature`)
5.  Open a Pull Request

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

---

*Disclaimer: This simulator is an educational modeling tool based on public architecture descriptions. It is not affiliated with xAI or X Corp.*
