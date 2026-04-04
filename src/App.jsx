import React, { useState, useEffect, useMemo, useCallback } from 'react';
import ReactFlow, { 
  Background, 
  Controls, 
  MiniMap,
  MarkerType,
  useNodesState,
  useEdgesState
} from 'react-flow-renderer';
import dagre from 'dagre';
import PipelineNode from './PipelineNode';

// --- MOCK API SERVICE ---
const mockFetchPipelineData = () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        nodes: [
          { id: "1", title: "source1", group: "sources", duration: 100, status: "success", logs: "Connecting to database...\nConnection established.\nExtracting 1.2M rows." },
          { id: "2", title: "extract1", group: "extracts", duration: 80, status: "success", logs: "Parsing JSON payloads...\nValidating schema...\nSchema valid." },
          { id: "21", title: "extract2", group: "extracts", duration: 80, status: "success", logs: "Parsing JSON payloads...\nValidating schema...\nSchema valid." },
          { id: "3", title: "process1", group: "processes", duration: 120, status: "success", logs: "Running transformations...\nApplying ML models...\nCompleted." },
          { id: "4", title: "process2", group: "processes", duration: 105, status: "success", logs: "Aggregating metrics...\nGrouping by user_id...\nDone." },
          { id: "5", title: "dist1", group: "distributions", duration: 20, status: "success", logs: "Pushing to S3 bucket...\nSuccess." },
          { id: "6", title: "dist2", group: "distributions", duration: 20, status: "success", logs: "Updating Redis cache...\nSuccess." },
          { id: "61", title: "dist2", group: "distributions", duration: 20, status: "success", logs: "Updating Redis cache...\nSuccess." },
          { id: "62", title: "dist2", group: "distributions", duration: 20, status: "success", logs: "Updating Redis cache...\nSuccess." },
          { id: "63", title: "dist2", group: "distributions", duration: 20, status: "success", logs: "Updating Redis cache...\nSuccess." },
          { id: "64", title: "dist2", group: "distributions", duration: 20, status: "success", logs: "Updating Redis cache...\nSuccess." },
          { id: "65", title: "dist2", group: "distributions", duration: 20, status: "success", logs: "Updating Redis cache...\nSuccess." },
          { id: "66", title: "dist2", group: "distributions", duration: 20, status: "success", logs: "Updating Redis cache...\nSuccess." },
          { id: "7", title: "dist3", group: "distributions", duration: 20, status: "failure", logs: "Attempting to push to API...\nERROR: 503 Service Unavailable.\nRetrying (1/3)...\nFailed." }
        ],
        edges: [
          { source: "1", target: "2", duration: 30 },
          { source: "1", target: "21", duration: 30 },
          { source: "2", target: "3", duration: 40 },
          { source: "2", target: "4", duration: 140 },
          { source: "3", target: "5", duration: 20 },
          { source: "4", target: "6", duration: 40 },
          { source: "4", target: "6", duration: 40 },
          { source: "4", target: "61", duration: 40 },
          { source: "4", target: "62", duration: 40 },
          { source: "4", target: "63", duration: 40 },
          { source: "4", target: "64", duration: 40 },
          { source: "4", target: "65", duration: 40 },
          { source: "4", target: "66", duration: 40 },
          { source: "4", target: "7", duration: 10 }
        ]
      });
    }, 500); 
  });
};

// --- DAGRE LAYOUT CALCULATOR ---
const dagreGraph = new dagre.graphlib.Graph();
dagreGraph.setDefaultEdgeLabel(() => ({}));

const nodeWidth = 260;  // Slightly wider than our CSS width to account for padding
const nodeHeight = 140; // Approximate height of the node card

const getLayoutedElements = (nodes, edges, direction = 'LR') => {
  // ranksep: horizontal space between columns
  // nodesep: vertical space between nodes in a column
  dagreGraph.setGraph({ rankdir: direction, ranksep: 180, nodesep: 60 });

  nodes.forEach((node) => {
    dagreGraph.setNode(node.id, { width: nodeWidth, height: nodeHeight });
  });

  edges.forEach((edge) => {
    dagreGraph.setEdge(edge.source, edge.target);
  });

  // Calculate the layout mathematically
  dagre.layout(dagreGraph);

  nodes.forEach((node) => {
    const nodeWithPosition = dagreGraph.node(node.id);
    
    // Shift dagre's center anchor to React Flow's top-left anchor
    node.position = {
      x: nodeWithPosition.x - nodeWidth / 2,
      y: nodeWithPosition.y - nodeHeight / 2,
    };

    return node;
  });

  return { nodes, edges };
};

export default function App() {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [loading, setLoading] = useState(true);
  const [tooltip, setTooltip] = useState({ show: false, data: null, x: 0, y: 0 });

  const nodeTypes = useMemo(() => ({ pipelineNode: PipelineNode }), []);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      const data = await mockFetchPipelineData();

      // 1. Map Raw Nodes (Without position data yet)
      const mappedNodes = data.nodes.map((node) => ({
        id: node.id,
        type: 'pipelineNode',
        data: { ...node },
        position: { x: 0, y: 0 } // Temp position, Dagre will overwrite this
      }));

      // 2. Map Edges
      const mappedEdges = data.edges.map((edge) => ({
        id: `e${edge.source}-${edge.target}`,
        source: edge.source,
        target: edge.target,
        label: `${edge.duration} ms`,
        labelBgPadding: [6, 10],
        labelBgBorderRadius: 20,
        labelBgStyle: { fill: '#1e293b', fillOpacity: 0.9, stroke: '#334155', strokeWidth: 1 },
        labelStyle: { fill: '#38bdf8', fontWeight: 600, fontSize: 11, letterSpacing: '1px' },
        style: { stroke: '#38bdf8', strokeWidth: 3, opacity: 0.6, filter: 'drop-shadow(0 0 5px rgba(56, 189, 248, 0.5))' }, 
        markerEnd: { type: MarkerType.ArrowClosed, color: '#38bdf8' },
        animated: true, 
      }));

      // 3. Apply Dagre Auto-Layout
      const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(
        mappedNodes,
        mappedEdges
      );

      setNodes(layoutedNodes);
      setEdges(layoutedEdges);
      setLoading(false);
    };

    loadData();
  }, [setNodes, setEdges]);

  // --- TOOLTIP EVENT HANDLERS ---
  const onNodeMouseEnter = useCallback((event, node) => {
    if (node.type === 'pipelineNode') {
      setTooltip({ show: true, data: node.data, x: event.clientX + 15, y: event.clientY + 15 });
    }
  }, []);

  const onNodeMouseMove = useCallback((event, node) => {
    if (node.type === 'pipelineNode') {
      setTooltip((prev) => ({ ...prev, x: event.clientX + 15, y: event.clientY + 15 }));
    }
  }, []);

  const onNodeMouseLeave = useCallback((event, node) => {
    if (node.type === 'pipelineNode') {
      setTooltip({ show: false, data: null, x: 0, y: 0 });
    }
  }, []);

  if (loading) return <div style={{ height: '100vh', background: '#020617', color: '#38bdf8', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '20px', fontFamily: 'sans-serif' }}>Initializing Data Core...</div>;

  return (
    <div style={{ width: '100%', height: '100vh', background: '#020617', position: 'relative', overflow: 'hidden' }}>
      
      <div style={{ position: 'absolute', top: 20, left: 20, zIndex: 10, color: '#fff', fontFamily: 'sans-serif', pointerEvents: 'none' }}>
        <h1 style={{ margin: 0, fontSize: '24px', fontWeight: '800', letterSpacing: '1px' }}>Pipeline <span style={{ color: '#38bdf8' }}>Telemetry</span></h1>
        <p style={{ margin: 0, color: '#64748b', fontSize: '14px', marginTop: '4px' }}>Hover over nodes for real-time logs</p>
      </div>

      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeMouseEnter={onNodeMouseEnter}
        onNodeMouseMove={onNodeMouseMove}
        onNodeMouseLeave={onNodeMouseLeave}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        theme="dark"
      >
        <Background variant="cross" gap={30} size={2} color="#1e293b" />
        <Controls style={{ background: '#1e293b', border: 'none', fill: '#fff' }} />
        <MiniMap 
          style={{ background: '#0f172a', border: '1px solid #334155', borderRadius: '12px' }}
          nodeColor={(n) => {
            if (n.data?.status === 'failure') return '#ef4444';
            return '#10b981';
          }}
          maskColor="rgba(2, 6, 23, 0.8)"
        />
      </ReactFlow>

      {/* FLOATING TOOLTIP */}
      {tooltip.show && tooltip.data && (
        <div style={{
          position: 'fixed',
          top: tooltip.y,
          left: tooltip.x,
          zIndex: 1000,
          pointerEvents: 'none',
          width: '320px',
          background: 'rgba(15, 23, 42, 0.85)',
          backdropFilter: 'blur(16px)',
          border: `1px solid ${tooltip.data.status === 'failure' ? 'rgba(239, 68, 68, 0.4)' : 'rgba(56, 189, 248, 0.3)'}`,
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5), 0 8px 10px -6px rgba(0, 0, 0, 0.5)',
          borderRadius: '12px',
          padding: '16px',
          color: '#fff',
          fontFamily: 'sans-serif',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <h3 style={{ margin: 0, fontSize: '16px', color: '#f8fafc' }}>{tooltip.data.title}</h3>
            <span style={{ 
              fontSize: '10px', 
              fontWeight: 'bold', 
              textTransform: 'uppercase', 
              color: tooltip.data.status === 'failure' ? '#ef4444' : '#10b981',
              background: tooltip.data.status === 'failure' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)',
              padding: '2px 6px',
              borderRadius: '4px'
            }}>
              {tooltip.data.status}
            </span>
          </div>
          
          <div style={{ marginBottom: '12px' }}>
            <div style={{ fontSize: '10px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' }}>Execution Time</div>
            <div style={{ fontSize: '18px', color: '#38bdf8', fontWeight: 'bold' }}>{tooltip.data.duration} ms</div>
          </div>

          <div>
            <div style={{ fontSize: '10px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px' }}>Latest Logs</div>
            <pre style={{
              margin: 0,
              background: '#020617',
              padding: '10px',
              borderRadius: '6px',
              border: '1px solid #1e293b',
              color: tooltip.data.status === 'failure' ? '#fca5a5' : '#a3e635',
              fontSize: '11px',
              whiteSpace: 'pre-wrap',
              fontFamily: 'monospace',
              lineHeight: '1.4'
            }}>
              {tooltip.data.logs}
            </pre>
          </div>
        </div>
      )}

    </div>
  );
}