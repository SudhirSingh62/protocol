# The Algorithm: Bellman-Ford

## Distance Vector Routing

Distance Vector protocols (like RIP) rely on two fundamental rules:
1. A router only knows its direct neighbors initially.
2. Routers periodically broadcast their entire routing table to their neighbors.

## The Mathematical Foundation

The core algorithm used is Bellman-Ford, which calculates the shortest paths from a single source vertex to all other vertices in a weighted digraph.

The relaxation equation is:
```
if (Distance[u] + cost(u, v) < Distance[v]) {
    Distance[v] = Distance[u] + cost(u, v)
    NextHop[v] = u
}
```

### In the Context of this Simulator:
We iterate through all possible sources `i`, destinations `j`, and intermediate neighbors `k`.

```javascript
if (dist[i][k] + dist[k][j] < newDist[i][j]) {
    newDist[i][j] = dist[i][k] + dist[k][j];
    newNextHop[i][j] = nextHop[i][k];
}
```

## Convergence Time
The maximum number of iterations required for the Bellman-Ford algorithm to converge in a network of $V$ vertices is $V - 1$. If an iteration completes without any `Distance[v]` being updated, the algorithm has reached convergence early, and the simulation terminates successfully.
