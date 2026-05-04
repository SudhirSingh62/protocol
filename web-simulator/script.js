const INF = 999;
const NUM_ROUTERS = 4;

// The network topology (cost matrix) matching the C++ version
const INITIAL_GRAPH = [
    [0,   2,   INF, 1  ],
    [2,   0,   3,   INF],
    [INF, 3,   0,   4  ],
    [1,   INF, 4,   0  ]
];

// Router visual positions (percentages for responsive layout)
const ROUTER_POSITIONS = [
    { x: 25, y: 30 }, // R0: Top-Left
    { x: 75, y: 30 }, // R1: Top-Right
    { x: 75, y: 70 }, // R2: Bottom-Right
    { x: 25, y: 70 }  // R3: Bottom-Left
];

// Application State
let dist = [];
let nextHop = [];
let currentRound = 0;
let totalUpdates = 0;
let isConverged = false;
let autoRunInterval = null;
let selectedRouter = null;
let hasStarted = false;
let recentlyUpdatedRoutes = {}; // track specifically which routes updated to highlight rows

// DOM Elements
const topologyContainer = document.getElementById('topology-container');
const linksSvg = document.getElementById('links-svg');
const logContainer = document.getElementById('log-container');
const insightContent = document.getElementById('insight-content');

const btnStart = document.getElementById('btn-start');
const btnNext = document.getElementById('btn-next');
const btnAuto = document.getElementById('btn-auto');
const btnReset = document.getElementById('btn-reset');

const valRound = document.getElementById('val-round');
const valStatus = document.getElementById('val-status');
const valUpdates = document.getElementById('val-updates');

const routingTableBody = document.querySelector('#routing-table tbody');
const selectedRouterName = document.getElementById('selected-router-name');

// Initialize the application
function init() {
    setupTopology();
    resetSimulation();
    setupEventListeners();
}

// Draw routers and links
function setupTopology() {
    topologyContainer.innerHTML = '';
    topologyContainer.appendChild(linksSvg);
    linksSvg.innerHTML = '';

    // Draw Links
    for (let i = 0; i < NUM_ROUTERS; i++) {
        for (let j = i + 1; j < NUM_ROUTERS; j++) {
            if (INITIAL_GRAPH[i][j] !== INF) {
                drawLink(i, j, INITIAL_GRAPH[i][j]);
            }
        }
    }

    // Draw Routers
    for (let i = 0; i < NUM_ROUTERS; i++) {
        const router = document.createElement('div');
        router.className = 'router-node';
        router.id = `router-${i}`;
        router.textContent = `F${i}`;
        router.style.left = `${ROUTER_POSITIONS[i].x}%`;
        router.style.top = `${ROUTER_POSITIONS[i].y}%`;
        
        router.addEventListener('click', () => selectRouter(i));
        topologyContainer.appendChild(router);
    }
}

// Draw an SVG line between two routers with cost text
function drawLink(r1, r2, cost) {
    const p1 = ROUTER_POSITIONS[r1];
    const p2 = ROUTER_POSITIONS[r2];

    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('x1', `${p1.x}%`);
    line.setAttribute('y1', `${p1.y}%`);
    line.setAttribute('x2', `${p2.x}%`);
    line.setAttribute('y2', `${p2.y}%`);
    line.setAttribute('class', 'link-line');
    line.id = `link-${r1}-${r2}`;
    linksSvg.appendChild(line);

    const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    text.setAttribute('x', `${(p1.x + p2.x) / 2}%`);
    text.setAttribute('y', `${(p1.y + p2.y) / 2}%`);
    text.setAttribute('class', 'link-text');
    text.id = `link-text-${r1}-${r2}`;
    text.textContent = cost;
    linksSvg.appendChild(text);
}

// Select a router to view its routing table
function selectRouter(index) {
    document.querySelectorAll('.router-node').forEach(node => node.classList.remove('selected'));
    document.getElementById(`router-${index}`).classList.add('selected');
    
    selectedRouter = index;
    selectedRouterName.textContent = `Friend ${index}`;
    renderRoutingTable();
}

// Render the routing table for the selected router
function renderRoutingTable() {
    if (selectedRouter === null) return;

    routingTableBody.innerHTML = '';
    
    for (let dest = 0; dest < NUM_ROUTERS; dest++) {
        const tr = document.createElement('tr');
        
        const cost = dist[selectedRouter][dest];
        const hop = nextHop[selectedRouter][dest];
        
        // Highlight logic
        const updateKey = `${selectedRouter}-${dest}`;
        if (recentlyUpdatedRoutes[updateKey]) {
            tr.classList.add('row-updated');
        }
        
        tr.innerHTML = `
            <td>Friend ${dest} ${dest === selectedRouter ? '<span style="color:var(--text-muted);font-size:0.8rem">(Me!)</span>' : ''}</td>
            <td>${cost === INF ? '<span style="color:var(--accent-red)">∞ (Too Far)</span>' : cost}</td>
            <td>${dest === selectedRouter ? '-' : (hop === -1 ? 'None' : `Friend ${hop}`)}</td>
        `;
        
        routingTableBody.appendChild(tr);
    }
}

// Set Insights text
function setInsight(htmlContent) {
    insightContent.innerHTML = htmlContent;
}

// Reset the simulation state
function resetSimulation() {
    stopAutoRun();
    
    dist = [];
    nextHop = [];
    recentlyUpdatedRoutes = {};

    for (let i = 0; i < NUM_ROUTERS; i++) {
        dist[i] = [];
        nextHop[i] = [];
        for (let j = 0; j < NUM_ROUTERS; j++) {
            dist[i][j] = INITIAL_GRAPH[i][j];
            if (i === j) {
                nextHop[i][j] = i;
            } else if (INITIAL_GRAPH[i][j] !== INF) {
                nextHop[i][j] = j; 
            } else {
                nextHop[i][j] = -1; 
            }
        }
    }

    currentRound = 0;
    totalUpdates = 0;
    isConverged = false;
    hasStarted = false;

    updateStatusUI();
    logContainer.innerHTML = '';
    addLog('[SYSTEM] Memory reset. Original graph weights loaded.', 'system');

    setInsight(`
        <div class="insight-placeholder">
            <span class="pulse-dot"></span>
            <div>
                <p style="font-size: 1.1rem; color: #fff; margin-bottom: 0.5rem">🎮 <strong>Welcome to the Routing Game!</strong></p>
                <p>Imagine each Router is a friend standing in a neighborhood. Right now, they only know the distance (in minutes) to the friends they are physically connected to. If they have no direct road to someone, they assume it takes <strong>Infinity (∞)</strong> to reach them.</p>
                <p style="margin-top: 0.5rem">Click <strong>Start Simulation</strong> to let them start sharing secrets and finding shortcuts!</p>
            </div>
        </div>
    `);

    // UI Resets
    btnStart.disabled = false;
    btnStart.classList.add('glow');
    btnNext.disabled = true;
    btnAuto.disabled = true;
    
    document.querySelectorAll('.router-node').forEach(n => n.classList.remove('updated'));
    document.querySelectorAll('.link-line').forEach(l => {
        l.classList.remove('active');
        l.classList.remove('traffic');
    });
    document.querySelectorAll('.link-text').forEach(t => t.classList.remove('highlight'));

    if (selectedRouter !== null) {
        renderRoutingTable();
    } else {
        routingTableBody.innerHTML = '<tr><td colspan="3" class="empty-state">Click a circular router node to inspect</td></tr>';
        selectedRouterName.textContent = 'No Friend Selected';
    }
}

// Start simulation
function startSimulation() {
    hasStarted = true;
    btnStart.disabled = true;
    btnStart.classList.remove('glow');
    btnNext.disabled = false;
    btnAuto.disabled = false;
    
    valStatus.textContent = 'Active';
    valStatus.classList.remove('converged');
    addLog('[INFO] Boot sequence complete. Initiating Round 1.', 'info');
    
    setInsight(`
        <p style="font-size: 1.1rem; color: #fff;">🚦 <strong>Game Started!</strong></p>
        <p style="margin-top:0.5rem;">Click "Next Round" or "Auto Run" to trigger the first round.</p>
        <p style="margin-top:0.5rem; font-size:0.95rem; color:var(--text-muted)">In this step, every friend (router) will shout their current list of distances to all their neighbors. Let's see who discovers a shortcut!</p>
    `);
}

// Execute one round of Bellman-Ford
function nextRound() {
    if (isConverged || !hasStarted) return;

    currentRound++;
    let roundUpdated = false;
    let roundUpdatesCount = 0;
    
    const newDist = dist.map(row => [...row]);
    const newNextHop = nextHop.map(row => [...row]);
    
    const updatedRouters = new Set();
    const usedLinks = new Set();
    recentlyUpdatedRoutes = {}; // clear visual cache
    let insightHighlights = [];

    // Bellman-Ford logic
    for (let i = 0; i < NUM_ROUTERS; i++) {
        for (let j = 0; j < NUM_ROUTERS; j++) {
            for (let k = 0; k < NUM_ROUTERS; k++) {
                if (dist[i][k] !== INF && dist[k][j] !== INF) {
                    if (dist[i][k] + dist[k][j] < newDist[i][j]) {
                        
                        const oldVal = newDist[i][j] === INF ? '∞' : newDist[i][j];
                        
                        newDist[i][j] = dist[i][k] + dist[k][j];
                        newNextHop[i][j] = nextHop[i][k];
                        
                        roundUpdated = true;
                        roundUpdatesCount++;
                        updatedRouters.add(i);
                        usedLinks.add(i < k ? `${i}-${k}` : `${k}-${i}`);
                        
                        const key = `${i}-${j}`;
                        recentlyUpdatedRoutes[key] = true;
                        
                        addLog(`[UPDATE] R${i} path to R${j} improved: ${oldVal} → ${newDist[i][j]} (via R${newNextHop[i][j]})`, 'update');
                        
                        if (insightHighlights.length < 2) {
                            insightHighlights.push(`💡 <strong>Aha!</strong> Router ${i} realized it can reach Router ${j} faster by going through Router ${k} first! The time dropped from ${oldVal} to <span class="highlight-green">${newDist[i][j]}</span> minutes.`);
                        }
                    }
                }
            }
        }
    }

    dist = newDist;
    nextHop = newNextHop;
    totalUpdates += roundUpdatesCount;
    
    animateNetworkActivity(updatedRouters, usedLinks);
    renderRoutingTable();
    
    // Check convergence
    if (!roundUpdated) {
        isConverged = true;
        stopAutoRun();
        valStatus.textContent = 'Converged';
        valStatus.classList.add('converged');
        btnNext.disabled = true;
        btnAuto.disabled = true;
        addLog(`[SUCCESS] System converged at Round ${currentRound}. No optimal paths remain undiscovered.`, 'success');
        
        setInsight(`
            <p><strong style="color:var(--accent-green); font-size: 1.1rem;">🎉 Game Over - Everyone knows the fastest way!</strong></p>
            <p style="margin-top:0.5rem">In Round ${currentRound}, the friends shared their secrets but found <strong>no new shortcuts</strong>. That means every single router now knows the absolute fastest route to reach everyone else in the neighborhood. They are fully optimized!</p>
        `);
    } else {
        addLog(`[INFO] Round ${currentRound} finished. ${roundUpdatesCount} vectors updated.`, 'info');
        
        let insightText = `<p style="font-size: 1.05rem; color: #fff;"><strong>Round ${currentRound} Completed:</strong> ${roundUpdatesCount} shortcuts were discovered!</p>`;
        if (insightHighlights.length > 0) {
            insightText += `<ul style="margin-top:0.5rem; padding-left:1.5rem; color:var(--text-muted)">`;
            insightHighlights.forEach(h => insightText += `<li>${h}</li>`);
            if (roundUpdatesCount > 2) insightText += `<li>...and ${roundUpdatesCount - 2} other updates.</li>`;
            insightText += `</ul>`;
        }
        setInsight(insightText);
    }

    updateStatusUI();
}

// Show visual traffic and highlights
function animateNetworkActivity(routerSet, usedLinks) {
    document.querySelectorAll('.router-node').forEach(n => n.classList.remove('updated'));
    document.querySelectorAll('.link-line').forEach(l => {
        l.classList.remove('active');
        l.classList.remove('traffic');
    });
    document.querySelectorAll('.link-text').forEach(t => t.classList.remove('highlight'));
    
    void document.body.offsetWidth; // Force reflow
    
    routerSet.forEach(i => {
        const node = document.getElementById(`router-${i}`);
        if (node) node.classList.add('updated');
    });

    usedLinks.forEach(linkId => {
        const link = document.getElementById(`link-${linkId}`);
        const text = document.getElementById(`link-text-${linkId}`);
        if (link) {
            link.classList.add('active');
            link.classList.add('traffic');
        }
        if (text) text.classList.add('highlight');
    });
    
    // Remove traffic animation after a delay
    setTimeout(() => {
        document.querySelectorAll('.link-line.traffic').forEach(l => l.classList.remove('traffic'));
    }, 1000);
}

// Auto Run logic
function toggleAutoRun() {
    if (autoRunInterval) {
        stopAutoRun();
    } else {
        btnAuto.textContent = 'Pause Auto';
        btnAuto.classList.add('glow');
        btnNext.disabled = true;
        autoRunInterval = setInterval(() => {
            if (isConverged) {
                stopAutoRun();
            } else {
                nextRound();
            }
        }, 1800); // 1.8s for better visual pacing
    }
}

function stopAutoRun() {
    if (autoRunInterval) {
        clearInterval(autoRunInterval);
        autoRunInterval = null;
        btnAuto.textContent = 'Auto Run';
        btnAuto.classList.remove('glow');
        if (!isConverged && hasStarted) btnNext.disabled = false;
    }
}

// Utility
function updateStatusUI() {
    valRound.textContent = currentRound;
    valUpdates.textContent = totalUpdates;
}

function addLog(message, type) {
    const entry = document.createElement('div');
    entry.className = `log-entry ${type}`;
    
    // Format timestamp
    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2,'0')}:${now.getMinutes().toString().padStart(2,'0')}:${now.getSeconds().toString().padStart(2,'0')}`;
    
    entry.innerHTML = `<span style="color:rgba(255,255,255,0.2);margin-right:8px">[${timeStr}]</span> ${message}`;
    logContainer.appendChild(entry);
    logContainer.scrollTop = logContainer.scrollHeight;
}

// Events
function setupEventListeners() {
    btnStart.addEventListener('click', startSimulation);
    btnNext.addEventListener('click', nextRound);
    btnAuto.addEventListener('click', toggleAutoRun);
    btnReset.addEventListener('click', resetSimulation);
}

window.onload = init;
