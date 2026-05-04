# Visual RIP Routing Simulator

A professional, educational mini-project demonstrating the **Routing Information Protocol (RIP)** using the **Bellman-Ford Algorithm**. This project features both a pure C++ console-based simulation and a modern, interactive, glassmorphism-themed UI web simulator.

## 🚀 Project Overview

Distance Vector Routing is a core networking concept where routers share their knowledge of the network with their immediate neighbors. This project visualizes how routers discover the shortest path to all destinations over time. 

- **C++ Simulation:** A technically accurate, low-level implementation of Bellman-Ford tracking the cost matrices over maximum $N-1$ iterations.
- **Web UI Simulator:** An interactive "game-like" environment built with HTML, CSS, and JS that visually demonstrates the packet routing updates with animations, step-by-step insight explanations, and routing table monitoring.

## 📁 Repository Structure

```
Visual-RIP-Routing-Simulator/
│
├── cpp-simulation/           # The backend logic simulation in C++
├── web-simulator/            # The interactive visual frontend (HTML/CSS/JS)
├── presentation/             # Assets and PPTs for showcasing the project
├── docs/                     # Detailed technical documentation
└── README.md                 # Project root documentation
```

## 🛠️ Tech Stack

- **Algorithm Engine:** C++
- **Frontend UI:** HTML5, CSS3 (Vanilla Glassmorphism), JavaScript (ES6+)
- **Typography:** Google Fonts (Outfit, JetBrains Mono)
- **Deployment:** Vercel / GitHub Pages

## 🧠 The Bellman-Ford Algorithm

The core logic operates on this principle:
`D(i, j) = min [ D(i, k) + D(k, j) ]`

If a router `i` finds a cheaper path to destination `j` by routing its traffic through a neighboring router `k`, it updates its routing table. This process repeats until **convergence**—the state where no further optimizations can be found.

## 🎮 How to Run Locally

### Web Simulator (Visual)
1. Navigate to the `web-simulator/` folder.
2. Open `index.html` in any modern web browser.
3. Click "Start Simulation" to watch the routers converge!

### C++ Console Simulation
1. Navigate to `cpp-simulation/`.
2. Compile the code: `g++ rip_simulation.cpp -o rip`
3. Run the executable: `./rip`

## 🔗 Live Deployment

The web visualizer is deployed and can be interacted with live here:
**[https://protocol-woad.vercel.app/](https://protocol-woad.vercel.app/)**

---
*Created as an academic networking mini-project.*
