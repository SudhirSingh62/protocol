# C++ Console-Based RIP Simulation

This directory contains the core algorithmic implementation of the Routing Information Protocol using the Bellman-Ford equation.

## Files Included

- `rip_simulation.cpp`: The source code containing the initialization graph, the step-by-step matrix updates, and the early convergence checks.
- `sample_output.txt`: A captured log of what the console output looks like during a successful run.

## Logic Overview

1. The network is modeled as an adjacency matrix of costs, where `INF` (999) represents no direct link.
2. The simulation loops for a maximum of `N-1` iterations (where N is the number of routers).
3. Inside the loop, every router checks all its neighbors to see if routing traffic through them yields a cheaper path to a destination.
4. If a round completes with absolutely 0 updates across the entire network, the algorithm breaks early (Convergence).

## Compilation

```bash
g++ rip_simulation.cpp -o rip
./rip
```
