document.addEventListener('DOMContentLoaded', function() {
    const mobileMenuButton = document.getElementById('mobile-menu-button');
    const mobileMenu = document.getElementById('mobile-menu');
    
    mobileMenuButton.addEventListener('click', function() {
        mobileMenu.classList.toggle('hidden');
    });
    
    document.querySelectorAll('#mobile-menu a').forEach(link => {
        link.addEventListener('click', function() {
            mobileMenu.classList.add('hidden');
        });
    });

    const startPointSelect = document.getElementById('start-point');
    const endPointSelect = document.getElementById('end-point');
    const findPathBtn = document.getElementById('find-path-btn');
    const deliveryGraph = document.getElementById('delivery-graph');
    const resultsDiv = document.getElementById('results');
    const totalWeightSpan = document.getElementById('total-weight');
    const pathLengthSpan = document.getElementById('path-length');
    const deliveryTimeSpan = document.getElementById('delivery-time');
    const pathSequenceSpan = document.getElementById('path-sequence');
    const algorithmStepsDiv = document.getElementById('algorithm-steps');
    
    const graph = {
        nodes: {
            'R': { name: 'Restaurant', type: 'restaurant', x: 20, y: 50 },
            'K': { name: 'Kitchen', type: 'facility', x: 40, y: 30 },
            'D1': { name: 'Distribution 1', type: 'distribution', x: 40, y: 70 },
            'D2': { name: 'Distribution 2', type: 'distribution', x: 60, y: 50 },
            'H1': { name: 'Hub 1', type: 'hub', x: 80, y: 30 },
            'H2': { name: 'Hub 2', type: 'hub', x: 80, y: 70 },
            'C1': { name: 'Customer 1', type: 'customer', x: 100, y: 20 },
            'C2': { name: 'Customer 2', type: 'customer', x: 100, y: 40 },
            'C3': { name: 'Customer 3', type: 'customer', x: 100, y: 60 },
            'C4': { name: 'Customer 4', type: 'customer', x: 100, y: 80 },
            'C5': { name: 'Customer 5', type: 'customer', x: 60, y: 90 }
        },
        edges: [
            { from: 'R', to: 'K', weight: 4 },
            { from: 'R', to: 'D1', weight: 2 },
            { from: 'K', to: 'D1', weight: 5 },
            { from: 'K', to: 'D2', weight: 3 },
            { from: 'D1', to: 'D2', weight: 8 },
            { from: 'D1', to: 'H2', weight: 7 },
            { from: 'D2', to: 'H1', weight: 6 },
            { from: 'D2', to: 'H2', weight: 1 },
            { from: 'H1', to: 'H2', weight: 2 },
            { from: 'H1', to: 'C1', weight: 3 },
            { from: 'H1', to: 'C2', weight: 4 },
            { from: 'H2', to: 'C3', weight: 5 },
            { from: 'H2', to: 'C4', weight: 2 },
            { from: 'D2', to: 'C5', weight: 9 },
            { from: 'C2', to: 'C3', weight: 3 }
        ]
    };

    init();
    
    function init() {
        findPathBtn.addEventListener('click', findShortestPath);
        renderGraph();
    }
    
    function renderGraph() {
        deliveryGraph.innerHTML = '<defs><marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto"><polygon points="0 0, 10 3.5, 0 7" class="marker-arrow"/></marker></defs>';
        
        const svgWidth = deliveryGraph.clientWidth;
        const svgHeight = deliveryGraph.clientHeight;
        
        function scaleX(x) {
            return x * svgWidth / 120;
        }
        
        function scaleY(y) {
            return y * svgHeight / 100;
        }
        
        graph.edges.forEach(edge => {
            const fromNode = graph.nodes[edge.from];
            const toNode = graph.nodes[edge.to];
            
            const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
            line.setAttribute("x1", scaleX(fromNode.x));
            line.setAttribute("y1", scaleY(fromNode.y));
            line.setAttribute("x2", scaleX(toNode.x));
            line.setAttribute("y2", scaleY(toNode.y));
            line.setAttribute("stroke", "#334155");
            line.setAttribute("stroke-width", "2");
            deliveryGraph.appendChild(line);
            
            const midX = (scaleX(fromNode.x) + scaleX(toNode.x)) / 2;
            const midY = (scaleY(fromNode.y) + scaleY(toNode.y)) / 2;
            
            const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
            text.setAttribute("x", midX);
            text.setAttribute("y", midY);
            text.setAttribute("text-anchor", "middle");
            text.setAttribute("class", "weight-label");
            text.textContent = edge.weight;
            deliveryGraph.appendChild(text);
        });
        
        Object.entries(graph.nodes).forEach(([id, node]) => {
            let color, radius;
            if (node.type === 'restaurant') {
                color = '#f59e0b';
                radius = 16;
            } else if (node.type === 'facility') {
                color = '#06b6d4';
                radius = 13;
            } else if (node.type === 'distribution') {
                color = '#818cf8';
                radius = 13;
            } else if (node.type === 'hub') {
                color = '#a855f7';
                radius = 13;
            } else {
                color = '#60a5fa';
                radius = 11;
            }
            
            const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
            circle.setAttribute("cx", scaleX(node.x));
            circle.setAttribute("cy", scaleY(node.y));
            circle.setAttribute("r", radius);
            circle.setAttribute("fill", color);
            circle.setAttribute("class", "node");
            circle.setAttribute("data-id", id);
            deliveryGraph.appendChild(circle);
            
            const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
            text.setAttribute("x", scaleX(node.x));
            text.setAttribute("y", scaleY(node.y) + 5);
            text.setAttribute("text-anchor", "middle");
            text.setAttribute("fill", "white");
            text.setAttribute("font-size", "13px");
            text.setAttribute("font-weight", "600");
            text.textContent = id;
            deliveryGraph.appendChild(text);
            
            const nameText = document.createElementNS("http://www.w3.org/2000/svg", "text");
            nameText.setAttribute("x", scaleX(node.x));
            nameText.setAttribute("y", scaleY(node.y) - radius - 7);
            nameText.setAttribute("text-anchor", "middle");
            nameText.setAttribute("fill", "#e2e8f0");
            nameText.setAttribute("font-size", "11px");
            nameText.textContent = node.name;
            deliveryGraph.appendChild(nameText);
        });
    }
    
    function findShortestPath() {
        const startId = startPointSelect.value;
        const endId = endPointSelect.value;
        
        resultsDiv.classList.add('hidden');
        clearHighlights();
        algorithmStepsDiv.innerHTML = '';
        const pathExploredDiv = document.getElementById('path-explored');
        pathExploredDiv.textContent = 'No nodes explored yet';

        const adjacencyList = {};
        Object.keys(graph.nodes).forEach(node => {
            adjacencyList[node] = [];
        });

        graph.edges.forEach(edge => {
            adjacencyList[edge.from].push({ node: edge.to, weight: edge.weight });
            adjacencyList[edge.to].push({ node: edge.from, weight: edge.weight });
        });

        const { distances, previous, steps, explored } = dijkstraWithSteps(adjacencyList, startId);

        steps.forEach(step => {
            const stepDiv = document.createElement('div');
            stepDiv.textContent = step;
            algorithmStepsDiv.appendChild(stepDiv);
        });

        if (explored && explored.length > 0) {
            pathExploredDiv.textContent = explored.map(id => graph.nodes[id].name + ` (${id})`).join(' → ');
        } else {
            pathExploredDiv.textContent = 'No nodes explored yet';
        }

        const path = [];
        let current = endId;
        while (current !== null && current !== undefined) {
            path.unshift(current);
            current = previous[current];
        }

        if (path.length < 2 || path[0] !== startId) {
            algorithmStepsDiv.innerHTML += '\nNo path found from ' + startId + ' to ' + endId;
            return;
        }

        let totalWeight = 0;
        for (let i = 0; i < path.length - 1; i++) {
            const edge = graph.edges.find(e => 
                (e.from === path[i] && e.to === path[i+1]) || 
                (e.to === path[i] && e.from === path[i+1])
            );
            if (edge) totalWeight += edge.weight;
        }

        visualizePath(path);
        displayResults(path, totalWeight);
    }
    
    function dijkstraWithSteps(graph, start) {
        const distances = {};
        const previous = {};
        const steps = [];
        const nodes = new PriorityQueue();
        const explored = [];

        Object.keys(graph).forEach(node => {
            distances[node] = node === start ? 0 : Infinity;
            previous[node] = null;
            nodes.enqueue(node, distances[node]);
        });

        steps.push(`Initial state: All nodes set to distance ∞ except ${start} (0)`);

        while (!nodes.isEmpty()) {
            const smallest = nodes.dequeue();
            steps.push(`\nProcessing node ${smallest.val} (current distance: ${smallest.priority})`);
            explored.push(smallest.val);

            if (smallest.priority === Infinity) {
                steps.push('No more reachable nodes, stopping algorithm');
                break;
            }

            for (const neighbor of graph[smallest.val]) {
                const candidate = distances[smallest.val] + neighbor.weight;

                if (candidate < distances[neighbor.node]) {
                    distances[neighbor.node] = candidate;
                    previous[neighbor.node] = smallest.val;
                    nodes.enqueue(neighbor.node, candidate);
                    steps.push(`Found shorter path to ${neighbor.node}: ${candidate} (via ${smallest.val})`);
                }
            }
        }

        return { distances, previous, steps, explored };
    }
    
    function visualizePath(path) {
        if (path.length < 2) return;
        
        path.forEach(nodeId => {
            const node = graph.nodes[nodeId];
            if (!node) return;
            
            const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
            circle.setAttribute("cx", scaleX(node.x));
            circle.setAttribute("cy", scaleY(node.y));
            circle.setAttribute("r", 19);
            circle.setAttribute("fill", "none");
            circle.setAttribute("stroke", "#f59e0b");
            circle.setAttribute("stroke-width", "5");
            circle.setAttribute("class", "path-highlight");
            deliveryGraph.appendChild(circle);
        });
        
        for (let i = 0; i < path.length - 1; i++) {
            const fromNode = graph.nodes[path[i]];
            const toNode = graph.nodes[path[i+1]];
            
            const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
            line.setAttribute("x1", scaleX(fromNode.x));
            line.setAttribute("y1", scaleY(fromNode.y));
            line.setAttribute("x2", scaleX(toNode.x));
            line.setAttribute("y2", scaleY(toNode.y));
            line.setAttribute("stroke", "#818cf8");
            line.setAttribute("stroke-width", "5");
            line.setAttribute("class", "path-line");
            line.setAttribute("marker-end", "url(#arrowhead)");
            deliveryGraph.appendChild(line);
            
            const edge = graph.edges.find(e => 
                (e.from === path[i] && e.to === path[i+1]) || 
                (e.to === path[i] && e.from === path[i+1])
            );
            
            if (edge) {
                const midX = (scaleX(fromNode.x) + scaleX(toNode.x)) / 2;
                const midY = (scaleY(fromNode.y) + scaleY(toNode.y)) / 2;
                
                const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
                text.setAttribute("x", midX);
                text.setAttribute("y", midY);
                text.setAttribute("text-anchor", "middle");
                text.setAttribute("fill", "#fff");
                text.setAttribute("font-size", "12px");
                text.setAttribute("font-weight", "600");
                text.setAttribute("class", "path-weight");
                text.textContent = edge.weight;
                deliveryGraph.appendChild(text);
            }
        }
    }
    
    function displayResults(path, totalWeight) {
        resultsDiv.classList.remove('hidden');
        totalWeightSpan.textContent = totalWeight;
        pathLengthSpan.textContent = path.length - 1;
        deliveryTimeSpan.textContent = Math.round(totalWeight * 2) + ' min';
        
        let sequence = '';
        path.forEach((nodeId, index) => {
            if (index > 0) sequence += ' → ';
            sequence += graph.nodes[nodeId].name + ` (${nodeId})`;
        });
        pathSequenceSpan.textContent = sequence;
        
        resultsDiv.scrollIntoView({ behavior: 'smooth' });
    }
    
    function clearHighlights() {
        document.querySelectorAll('.path-highlight, .path-line, .path-weight').forEach(el => el.remove());
    }
    
    function scaleX(x) {
        return x * deliveryGraph.clientWidth / 120;
    }
    
    function scaleY(y) {
        return y * deliveryGraph.clientHeight / 100;
    }
    
    class PriorityQueue {
        constructor() {
            this.values = [];
        }
        
        enqueue(val, priority) {
            this.values.push({ val, priority });
            this.sort();
        }
        
        dequeue() {
            return this.values.shift();
        }
        
        sort() {
            this.values.sort((a, b) => a.priority - b.priority);
        }
        
        isEmpty() {
            return this.values.length === 0;
        }
    }
});