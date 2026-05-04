# UI Workflow & Features

## 1. Glassmorphism Design
The application uses modern CSS properties like `backdrop-filter: blur()` over a dark mode canvas with floating gradient orbs to create depth.

## 2. Dynamic SVG Rendering
The lines connecting the routers are pure SVGs generated dynamically via JavaScript based on percentage-based absolute positioning. This ensures the graph remains fully responsive across screen sizes.

## 3. The "Aha!" Highlighting System
When a route is optimized:
- The SVG line connecting the active nodes gets a `.traffic` class, applying a dashed-stroke animation.
- The router div gets an `.updated` class, triggering a CSS Keyframe pulse animation.
- The specific `<tr>` in the routing table gets a `.row-updated` class to highlight the exact cost that dropped.

## 4. State Management
The UI cleanly manages state using standard JS tracking:
- `isConverged`: Prevents further rounds.
- `hasStarted`: Controls button disable states.
- `autoRunInterval`: Manages the setInterval loop for the "Auto Run" feature.
