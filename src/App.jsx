import React, { useState, useEffect, useMemo, useCallback } from 'react';
import ReactFlow, { 
  Background, Controls, MiniMap, MarkerType, useNodesState, useEdgesState
} from 'react-flow-renderer';
import dagre from 'dagre';
import PipelineNode from './PipelineNode';
import './index.css';

// --- MOCK API SERVICE ---
const mockFetchPipelineData = () => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (Math.random() < 0.20) {
        reject(new Error("ERR_CONNECTION_REFUSED: Telemetry cluster unreachable. Data pipeline stream lost."));
        return;
      }

      resolve({
        nodes: [
          { id: "1", title: "source_db_cluster_eu_west_primary_replica_sync", group: "sources", duration: 100, status: "success", logs: "Connecting to database...\nConnection established.\nExtracting 1.2M rows." },
          { id: "2", title: "extract1", group: "extracts", duration: 80, status: "success", logs: "Parsing JSON payloads...\nValidating schema...\nSchema valid." },
          { id: "3", title: "process1", group: "processes", duration: 120, status: "success", logs: "Running transformations...\nApplying ML models...\nCompleted." },
          { id: "4", title: "process2", group: "processes", duration: 105, status: "success", logs: "Aggregating metrics...\nGrouping by user_id...\nDone." },
          { id: "5", title: "dist1-temp1-from-component-to-other", group: "distributions", duration: 20, status: "success", logs: "Pushing to S3 bucket...\nSuccess." },
          { id: "6", title: "dist2", group: "distributions", duration: 20, status: "success", logs: "Updating Redis cache...\nSuccess." },
          { id: "7", title: "dist3", group: "distributions", duration: 20, status: "failure", logs: "Attempting to push to API...\nERROR: 503 Service Unavailable.\nRetrying (1/3)...\nFailed." }
        ],
        edges: [
          { source: "1", target: "2", duration: 30 }, { source: "2", target: "3", duration: 40 },
          { source: "2", target: "4", duration: 140 }, { source: "3", target: "5", duration: 20 },
          { source: "4", target: "6", duration: 40 }, { source: "4", target: "7", duration: 10 }
        ]
      });
    }, 800); 
  });
};

// --- DAGRE LAYOUT ---
const dagreGraph = new dagre.graphlib.Graph();
dagreGraph.setDefaultEdgeLabel(() => ({}));
const nodeWidth = 260;  
const nodeHeight = 180; 

const getLayoutedElements = (nodes, edges) => {
  dagreGraph.setGraph({ rankdir: 'LR', ranksep: 180, nodesep: 80 });
  nodes.forEach((node) => dagreGraph.setNode(node.id, { width: nodeWidth, height: nodeHeight }));
  edges.forEach((edge) => dagreGraph.setEdge(edge.source, edge.target));
  dagre.layout(dagreGraph);

  nodes.forEach((node) => {
    const nodeWithPos = dagreGraph.node(node.id);
    node.position = { x: nodeWithPos.x - nodeWidth / 2, y: nodeWithPos.y - nodeHeight / 2 };
    return node;
  });

  return { nodes, edges };
};

export default function App() {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [initialEdgesData, setInitialEdgesData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(null);
  
  const [theme, setTheme] = useState('dark');
  const [hoveredNodeId, setHoveredNodeId] = useState(null);
  const [hoveredEdgeId, setHoveredEdgeId] = useState(null);
  const [tooltip, setTooltip] = useState({ show: false, data: null, x: 0, y: 0 });

  const isDark = theme === 'dark';
  const nodeTypes = useMemo(() => ({ pipelineNode: PipelineNode }), []);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const data = await mockFetchPipelineData();

        const mappedNodes = data.nodes.map((node) => ({
          id: node.id, type: 'pipelineNode', data: { ...node }, position: { x: 0, y: 0 } 
        }));

        const mappedEdges = data.edges.map((edge) => ({
          id: `e${edge.source}-${edge.target}`, source: edge.source, target: edge.target,
          type: 'smoothstep', label: `${edge.duration} ms`, animated: true, 
        }));

        const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(mappedNodes, mappedEdges);
        setNodes(layoutedNodes);
        setInitialEdgesData(layoutedEdges);
      } catch (err) {
        setApiError(err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [setNodes]);

  // --- DYNAMIC FULL-PATH HIGHLIGHTING ---
  useEffect(() => {
    if (!initialEdgesData.length) return;

    const isAnyHovered = !!hoveredNodeId || !!hoveredEdgeId;
    const activeNodeIds = new Set();
    const activeEdgeIds = new Set();

    // GRAPH TRAVERSAL HELPERS (Breadth-First Search)
    const getAncestors = (startNodeId) => {
      const visitedNodes = new Set([startNodeId]);
      const visitedEdges = new Set();
      let queue = [startNodeId];
      
      while(queue.length > 0) {
        const current = queue.shift();
        initialEdgesData.forEach(e => {
          if(e.target === current) {
            visitedEdges.add(e.id);
            if(!visitedNodes.has(e.source)) {
              visitedNodes.add(e.source);
              queue.push(e.source);
            }
          }
        });
      }
      return { nodes: visitedNodes, edges: visitedEdges };
    };

    const getDescendants = (startNodeId) => {
      const visitedNodes = new Set([startNodeId]);
      const visitedEdges = new Set();
      let queue = [startNodeId];
      
      while(queue.length > 0) {
        const current = queue.shift();
        initialEdgesData.forEach(e => {
          if(e.source === current) {
            visitedEdges.add(e.id);
            if(!visitedNodes.has(e.target)) {
              visitedNodes.add(e.target);
              queue.push(e.target);
            }
          }
        });
      }
      return { nodes: visitedNodes, edges: visitedEdges };
    };

    // 1. Calculate the Active Path
    if (hoveredNodeId) {
      const up = getAncestors(hoveredNodeId);
      const down = getDescendants(hoveredNodeId);
      up.nodes.forEach(n => activeNodeIds.add(n));
      down.nodes.forEach(n => activeNodeIds.add(n));
      up.edges.forEach(e => activeEdgeIds.add(e));
      down.edges.forEach(e => activeEdgeIds.add(e));
    } else if (hoveredEdgeId) {
      const edge = initialEdgesData.find(e => e.id === hoveredEdgeId);
      if (edge) {
        activeEdgeIds.add(edge.id);
        const up = getAncestors(edge.source);
        const down = getDescendants(edge.target);
        up.nodes.forEach(n => activeNodeIds.add(n));
        down.nodes.forEach(n => activeNodeIds.add(n));
        up.edges.forEach(e => activeEdgeIds.add(e));
        down.edges.forEach(e => activeEdgeIds.add(e));
      }
    }

    // 2. Pass highlight/dim flags down to nodes
    setNodes(nds => nds.map(n => ({
      ...n,
      data: {
        ...n.data,
        isDimmed: isAnyHovered && !activeNodeIds.has(n.id),
        isHighlighted: activeNodeIds.has(n.id)
      }
    })));

    // 3. Style edges based on the Full Path Traversal
    const activeColor = isDark ? '#38bdf8' : '#0284c7';
    const defaultColor = isDark ? '#475569' : '#94a3b8';
    const dimColor = isDark ? '#334155' : '#cbd5e1';

    const updatedEdges = initialEdgesData.map((e) => {
      const isConnected = activeEdgeIds.has(e.id);

      const strokeColor = isConnected ? activeColor : (isAnyHovered ? dimColor : defaultColor);
      const opacity = isConnected ? 1 : (isAnyHovered ? 0.3 : 0.8);
      const strokeWidth = isConnected ? 4 : (isAnyHovered ? 2 : 3);
      const glow = isConnected ? `drop-shadow(0 0 8px ${isDark ? 'rgba(56,189,248,0.8)' : 'rgba(2,132,199,0.5)'})` : 'none';

      return {
        ...e,
        style: { stroke: strokeColor, strokeWidth, opacity, filter: glow, transition: 'all 0.3s ease' },
        markerEnd: { type: MarkerType.ArrowClosed, color: strokeColor },
        labelBgPadding: [6, 10], labelBgBorderRadius: 20,
        labelBgStyle: { fill: isDark ? '#1e293b' : '#ffffff', fillOpacity: isAnyHovered && !isConnected ? 0.5 : 0.9, stroke: isDark ? '#334155' : '#e2e8f0', strokeWidth: 1 },
        labelStyle: { fill: strokeColor, fontWeight: 600, fontSize: 11, letterSpacing: '1px', opacity: isAnyHovered && !isConnected ? 0.5 : 1 }
      };
    });

    setEdges(updatedEdges);
  }, [theme, hoveredNodeId, hoveredEdgeId, initialEdgesData, setEdges, setNodes, isDark]);

  // --- EVENT HANDLERS ---
  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  const onNodeMouseEnter = useCallback((event, node) => {
    setHoveredNodeId(node.id);
    setTooltip({ show: true, data: node.data, x: event.clientX + 15, y: event.clientY + 15 });
  }, []);

  const onNodeMouseMove = useCallback((event) => {
    setTooltip(prev => ({ ...prev, x: event.clientX + 15, y: event.clientY + 15 }));
  }, []);

  const onNodeMouseLeave = useCallback(() => {
    setHoveredNodeId(null);
    setTooltip({ show: false, data: null, x: 0, y: 0 });
  }, []);

  const onEdgeMouseEnter = useCallback((event, edge) => setHoveredEdgeId(edge.id), []);
  const onEdgeMouseLeave = useCallback(() => setHoveredEdgeId(null), []);

  // --- UI RENDERS ---
  if (apiError) return (
    <div className="error-screen" data-theme={theme}>
      <div className="error-card">
        <div className="error-icon">⚠️</div>
        <h2 className="error-title">Telemetry Offline</h2>
        <div className="error-msg">{apiError.message}</div>
        <button className="retry-btn" onClick={() => window.location.reload()}>Retry Connection</button>
      </div>
    </div>
  );

  if (loading) return (
    <div className="loading-screen" data-theme={theme}>
      <div className="spinner"></div>
      <div className="loading-text">Initializing Telemetry</div>
    </div>
  );

  return (
    <div className="app-container" data-theme={theme}>
      <header className="app-header">
        <div>
          <h1 className="header-title">Pipeline <span>Telemetry</span></h1>
          <p className="header-subtitle">Hover over nodes or edges for flow logs</p>
        </div>
        <div className="header-controls">
          <a href="#" target="_blank" rel="noopener noreferrer" className="explore-link">Explore Raw Data ↗</a>
          <button onClick={toggleTheme} className="theme-btn">
            {isDark ? '☀️ Light Mode' : '🌙 Dark Mode'}
          </button>
        </div>
      </header>

      <ReactFlow
        nodes={nodes} edges={edges}
        onNodesChange={onNodesChange} onEdgesChange={onEdgesChange}
        onNodeMouseEnter={onNodeMouseEnter} onNodeMouseMove={onNodeMouseMove} onNodeMouseLeave={onNodeMouseLeave}
        onEdgeMouseEnter={onEdgeMouseEnter} onEdgeMouseLeave={onEdgeMouseLeave}
        nodeTypes={nodeTypes} fitView fitViewOptions={{ padding: 0.2 }}
      >
        <Background variant="cross" gap={30} size={2} color={isDark ? "#1e293b" : "#cbd5e1"} />
        <Controls />
        <MiniMap 
          nodeColor={(n) => n.data?.status === 'failure' ? '#ef4444' : '#10b981'}
          maskColor={isDark ? "rgba(2, 6, 23, 0.8)" : "rgba(248, 250, 252, 0.8)"}
        />
      </ReactFlow>

      {tooltip.show && tooltip.data && (
        <div className={`floating-tooltip ${tooltip.data.status === 'failure' ? 'fail-border' : 'success-border'}`} style={{ top: tooltip.y, left: tooltip.x }}>
          <div className="tooltip-header">
            <h3>{tooltip.data.title}</h3>
            <span className={`node-status-pill status-${tooltip.data.status}`}>{tooltip.data.status}</span>
          </div>
          <div className="tooltip-latency"><div className="label">Execution Time</div><div className="val">{tooltip.data.duration} ms</div></div>
          <div className="tooltip-logs"><div className="label">Latest Logs</div><pre className={tooltip.data.status === 'failure' ? 'log-fail' : 'log-success'}>{tooltip.data.logs}</pre></div>
        </div>
      )}
    </div>
  );
}