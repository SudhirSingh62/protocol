# Project Overview

The Visual RIP Routing Simulator is an educational sandbox designed to help computer science and networking students understand exactly how the Routing Information Protocol (RIP) discovers paths.

## Motivation
Understanding distance-vector protocols strictly through math and textbooks can be abstract. This project bridges the gap by pairing a strict, standard-compliant C++ simulation backend with an interactive frontend that translates the math into visual movements and plain English insights.

## Core Components

1. **Topology Engine**: A 4-node mock network featuring specific bottleneck links to demonstrate path optimization.
2. **Bellman-Ford Solver**: Calculates the minimum distance spanning tree iteratively.
3. **Event Emitter (UI)**: Listens to the solver and fires CSS animations (like pulsing nodes and dashed stroke-dasharray lines representing traffic) to show *when* and *where* a route updated.
4. **Insight Translator**: Automatically generates human-readable descriptions of matrix operations. (e.g., instead of `dist[0][2] = 5`, it outputs "Router 0 found a shortcut to Router 2 via Router 1").

## Target Audience
- University students taking Computer Networks courses.
- Professors looking for a visual aid.
- Interview candidates demonstrating full-stack engineering and algorithm comprehension.
