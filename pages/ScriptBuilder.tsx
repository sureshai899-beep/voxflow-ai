
import React, { useState, useRef, useCallback, useEffect } from 'react';
import ReactFlow, {
  ReactFlowProvider,
  addEdge,
  useNodesState,
  useEdgesState,
  Controls,
  Background,
  MiniMap,
  Handle,
  Position,
  Connection,
  Edge,
  Node,
  useReactFlow,
  Panel
} from 'reactflow';
import { Button, PageLoader, Modal, Badge } from '../components/ui';
import {
  Play, Save, Undo, Redo,
  MessageSquare, GitBranch, Mic, Hand,
  Trash2, Copy, Settings, AlertTriangle, RefreshCw, ChevronRight,
  X, Plus
} from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import { fetchScripts, saveScriptFlow, addNotification } from '../store/slices';

// --- Custom Node Components ---
const StartNode = ({ data, selected }: { data: any, selected: boolean }) => (
  <div className={`px-4 py-3 rounded-xl bg-white border-2 transition-all min-w-[160px] text-center shadow-lg ${selected ? 'border-success ring-2 ring-success/20' : 'border-success/50 hover:border-success'}`}>
    <Handle type="source" position={Position.Bottom} className="!bg-success !w-3 !h-3" />
    <div className="flex flex-col items-center gap-2">
      <div className="p-2 bg-success/10 rounded-full text-success"><Play size={16} fill="currentColor" /></div>
      <div>
        <div className="font-black text-slate-900 text-sm">Session Start</div>
        <div className="text-[10px] text-textMuted uppercase tracking-wider font-bold">Protocol Entry</div>
      </div>
    </div>
  </div>
);

const MessageNode = ({ data, selected }: { data: any, selected: boolean }) => (
  <div className={`p-4 rounded-xl bg-white border-2 transition-all min-w-[240px] shadow-lg ${selected ? 'border-primary ring-2 ring-primary/20' : 'border-slate-200 hover:border-primary/50'}`}>
    <Handle type="target" position={Position.Top} className="!bg-slate-300 !w-3 !h-3" />
    <div className="flex items-center gap-3 mb-3 border-b border-slate-50 pb-2">
      <div className="p-1.5 bg-primary/10 rounded-md text-primary"><MessageSquare size={14} /></div>
      <span className="font-black text-slate-400 text-[10px] uppercase tracking-widest">Neural Response</span>
    </div>
    <div className="text-sm text-slate-600 line-clamp-3 bg-slate-50 p-2 rounded border border-slate-100 italic min-h-[40px] font-medium">
      {data.label || "Enter response logic..."}
    </div>
    <Handle type="source" position={Position.Bottom} className="!bg-primary !w-3 !h-3" />
  </div>
);

const UserPromptNode = ({ data, selected }: { data: any, selected: boolean }) => (
  <div className={`p-4 rounded-xl bg-white border-2 transition-all min-w-[240px] shadow-lg ${selected ? 'border-accent ring-2 ring-accent/20' : 'border-slate-200 hover:border-accent/50'}`}>
    <Handle type="target" position={Position.Top} className="!bg-slate-300 !w-3 !h-3" />
    <div className="flex items-center gap-3 mb-3 border-b border-slate-50 pb-2">
      <div className="p-1.5 bg-accent/10 rounded-md text-accent"><Mic size={14} /></div>
      <span className="font-black text-slate-400 text-[10px] uppercase tracking-widest">User Expectation</span>
    </div>
    <div className="text-sm text-slate-600 font-bold">
      {data.label || "Listening for..."}
    </div>
    <Handle type="source" position={Position.Bottom} className="!bg-accent !w-3 !h-3" />
  </div>
);

const nodeTypes = {
  start: StartNode,
  message: MessageNode,
  userPrompt: UserPromptNode
};

const ScriptBuilderContent = () => {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const dispatch = useDispatch<AppDispatch>();
  const [isLoading, setIsLoading] = useState(true);
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [reactFlowInstance, setReactFlowInstance] = useState<any>(null);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);

  // Simulation State
  const [isSimulating, setIsSimulating] = useState(false);
  const [simStep, setSimStep] = useState<Node | null>(null);
  const [userInput, setUserInput] = useState('');

  // History and Clipboard State
  const [past, setPast] = useState<{ nodes: Node[]; edges: Edge[] }[]>([]);
  const [future, setFuture] = useState<{ nodes: Node[]; edges: Edge[] }[]>([]);
  const [clipboard, setClipboard] = useState<Node | null>(null);

  useEffect(() => {
    const init = async () => {
      setIsLoading(true);
      try {
        const scripts = await dispatch(fetchScripts()).unwrap();
        if (scripts && scripts.length > 0) {
          const savedFlow = scripts[0].flow_data;
          if (savedFlow) {
            setNodes(savedFlow.nodes || []);
            setEdges(savedFlow.edges || []);
          }
        } else {
          setNodes([
            { id: 'start', type: 'start', position: { x: 250, y: 50 }, data: { label: 'Start' } },
            { id: 'welcome', type: 'message', position: { x: 210, y: 180 }, data: { label: 'Hello! Welcome to VoxAssist Intelligence. How may I assist you?' } },
          ]);
          setEdges([{ id: 'e1-2', source: 'start', target: 'welcome' }]);
        }
      } finally {
        setIsLoading(false);
      }
    };
    init();
  }, [dispatch, setNodes, setEdges]);

  // Undo/Redo logic
  const takeSnapshot = useCallback(() => {
    setPast((prev) => [...prev, { nodes, edges }]);
    setFuture([]);
  }, [nodes, edges]);

  const undo = useCallback(() => {
    if (past.length === 0) return;
    const previous = past[past.length - 1];
    const newPast = past.slice(0, past.length - 1);

    setFuture((prev) => [{ nodes, edges }, ...prev]);
    setNodes(previous.nodes);
    setEdges(previous.edges);
    setPast(newPast);
  }, [past, nodes, edges, setNodes, setEdges]);

  const redo = useCallback(() => {
    if (future.length === 0) return;
    const next = future[0];
    const newFuture = future.slice(1);

    setPast((prev) => [...prev, { nodes, edges }]);
    setNodes(next.nodes);
    setEdges(next.edges);
    setFuture(newFuture);
  }, [future, nodes, edges, setNodes, setEdges]);

  // Copy/Paste logic
  const copyNode = useCallback(() => {
    if (selectedNode) {
      setClipboard(selectedNode);
      dispatch(addNotification({ message: 'Node identity copied to buffer.', type: 'info' }));
    }
  }, [selectedNode, dispatch]);

  const pasteNode = useCallback(() => {
    if (!clipboard || !reactFlowInstance) return;
    takeSnapshot();
    const id = Math.random().toString(36).substr(2, 9);
    const newNode = {
      ...clipboard,
      id,
      position: { x: clipboard.position.x + 40, y: clipboard.position.y + 40 },
      selected: false,
    };
    setNodes((nds) => nds.concat(newNode));
  }, [clipboard, reactFlowInstance, setNodes, takeSnapshot]);

  const onConnect = useCallback((params: Connection) => {
    takeSnapshot();
    setEdges((eds) => addEdge({ ...params, animated: true, style: { stroke: '#6366f1', strokeWidth: 2 } }, eds));
  }, [setEdges, takeSnapshot]);

  const onDragStart = (event: React.DragEvent, nodeType: string) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  };

  const onDrop = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    if (!reactFlowWrapper.current || !reactFlowInstance) return;
    const type = event.dataTransfer.getData('application/reactflow');
    if (!type) return;

    takeSnapshot();
    const position = reactFlowInstance.screenToFlowPosition({ x: event.clientX, y: event.clientY });
    const newNode: Node = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      position,
      data: { label: type === 'userPrompt' ? 'Awaiting Intent' : 'Neural Block' },
    };
    setNodes((nds) => nds.concat(newNode));
  }, [reactFlowInstance, setNodes, takeSnapshot]);

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const handleSave = async () => {
    const flow = reactFlowInstance.toObject();
    await dispatch(saveScriptFlow({
      id: 'main-script',
      name: 'Main Conversational Flow',
      flow_data: flow
    }));
    dispatch(addNotification({ message: 'Conversational matrix synchronized.', type: 'success' }));
  };

  const startSimulation = () => {
    const startNode = nodes.find(n => n.type === 'start');
    if (!startNode) {
      dispatch(addNotification({ message: 'Deployment error: Start node missing.', type: 'error' }));
      return;
    }
    setSimStep(startNode);
    setIsSimulating(true);
    setUserInput('');
  };

  const nextSimStep = () => {
    if (!simStep) return;

    // Find outbound edges from current step
    const outbound = edges.filter(e => e.source === simStep.id);

    if (outbound.length > 0) {
      // If current node is a userPrompt, it usually branches based on input.
      // For this simulator, we just take the first edge or match label if exists.
      const nextEdge = outbound[0];
      const nextNode = nodes.find(n => n.id === nextEdge.target);
      setSimStep(nextNode || null);
      setUserInput('');
    } else {
      setSimStep(null);
    }
  };

  if (isLoading) return <PageLoader />;

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] animate-in fade-in duration-500">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-2xl font-[900] text-slate-900 tracking-tight">Script Architecture</h1>
          <p className="text-textMuted text-sm font-medium">Design non-linear conversational protocols on the neural canvas.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex bg-white border border-slate-200 rounded-xl p-1 shadow-sm">
            <Button
              variant="ghost"
              size="sm"
              onClick={undo}
              disabled={past.length === 0}
              className="size-10 p-0 rounded-lg"
              title="Undo"
            >
              <Undo size={16} />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={redo}
              disabled={future.length === 0}
              className="size-10 p-0 rounded-lg"
              title="Redo"
            >
              <Redo size={16} />
            </Button>
            <div className="w-px h-6 bg-slate-100 mx-1 self-center" />
            <Button
              variant="ghost"
              size="sm"
              onClick={copyNode}
              disabled={!selectedNode}
              className="size-10 p-0 rounded-lg"
              title="Copy Node"
            >
              <Copy size={16} />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={pasteNode}
              disabled={!clipboard}
              className="size-10 p-0 rounded-lg"
              title="Paste Node"
            >
              <Plus size={16} />
            </Button>
          </div>

          <div className="w-px h-8 bg-slate-200 mx-1" />

          <Button variant="secondary" onClick={startSimulation} className="bg-white border-slate-200 h-11 px-6 rounded-xl font-bold">
            <Play size={16} className="mr-2" /> Run Simulator
          </Button>
          <Button className="gap-2 px-8 h-11 rounded-xl shadow-lg shadow-primary/20 font-black uppercase text-[10px] tracking-widest" onClick={handleSave}>
            <Save size={16} /> Deploy Architecture
          </Button>
        </div>
      </div>

      <div className="flex-1 flex border border-slate-200 rounded-[2.5rem] overflow-hidden bg-slate-50 relative shadow-sm">
        <div className="w-64 bg-white border-r border-slate-100 flex flex-col z-10 p-6">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">Available Nodes</p>
          <div className="space-y-3">
            <div
              className="p-4 bg-white border border-slate-200 rounded-2xl flex items-center gap-3 cursor-grab hover:border-primary transition-all hover:shadow-md active:scale-95"
              onDragStart={(event) => onDragStart(event, 'message')}
              draggable
            >
              <div className="p-2 bg-primary/10 rounded-xl text-primary"><MessageSquare size={18} /></div>
              <span className="text-sm font-bold text-slate-700">Neural Response</span>
            </div>
            <div
              className="p-4 bg-white border border-slate-200 rounded-2xl flex items-center gap-3 cursor-grab hover:border-accent transition-all hover:shadow-md active:scale-95"
              onDragStart={(event) => onDragStart(event, 'userPrompt')}
              draggable
            >
              <div className="p-2 bg-accent/10 rounded-xl text-accent"><Mic size={18} /></div>
              <span className="text-sm font-bold text-slate-700">User Prompt</span>
            </div>
          </div>
        </div>

        <div className="flex-1 relative h-full" ref={reactFlowWrapper}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onInit={setReactFlowInstance}
            onDrop={onDrop}
            onDragOver={onDragOver}
            onNodeClick={(_, node) => setSelectedNode(node)}
            onPaneClick={() => setSelectedNode(null)}
            nodeTypes={nodeTypes}
            fitView
          >
            <Background color="#cbd5e1" gap={24} size={1} />
            <Controls className="bg-white border-slate-200 rounded-xl shadow-xl" />
            <MiniMap nodeStrokeColor="#6366f1" nodeColor="#f8fafc" maskColor="rgba(255, 255, 255, 0.6)" className="bg-white border border-slate-200 rounded-[2rem]" />
          </ReactFlow>
        </div>

        {selectedNode && (
          <div className="w-80 bg-white border-l border-slate-100 z-10 flex flex-col animate-in slide-in-from-right-10 duration-300 p-8">
            <div className="flex justify-between items-center mb-8">
              <h3 className="font-black text-slate-900 text-sm uppercase tracking-widest">Node Properties</h3>
              <button onClick={() => {
                setNodes(nds => nds.filter(n => n.id !== selectedNode.id));
                setSelectedNode(null);
              }} className="text-textMuted hover:text-error transition-colors p-2 hover:bg-error/5 rounded-lg"><Trash2 size={20} /></button>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-1">Logic Label</label>
                <textarea
                  rows={4}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-4 text-sm font-bold text-slate-900 outline-none focus:border-primary transition-all resize-none"
                  value={selectedNode.data.label}
                  onChange={(e) => {
                    const val = e.target.value;
                    setNodes(nds => nds.map(n => n.id === selectedNode.id ? { ...n, data: { ...n.data, label: val } } : n));
                  }}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      <Modal isOpen={isSimulating} onClose={() => setIsSimulating(false)} className="max-w-lg w-full p-10 bg-slate-900 text-white rounded-[3rem] shadow-2xl overflow-hidden relative">
        <div className="absolute inset-0 grid-3d opacity-10 pointer-events-none" />

        <div className="flex justify-between items-center mb-10 relative z-10">
          <h2 className="text-3xl font-black tracking-tighter uppercase flex items-center gap-3">
            <RefreshCw className="text-primary animate-spin" size={32} /> Logic Simulator
          </h2>
          <button onClick={() => setIsSimulating(false)} className="text-slate-500 hover:text-white transition-colors"><X size={24} /></button>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-[2rem] p-10 mb-10 min-h-[200px] flex flex-col justify-center text-center relative z-10">
          {simStep ? (
            <div className="animate-in fade-in zoom-in duration-300">
              <Badge variant="primary" className="mb-4 py-1.5 px-4 bg-primary/10 border-primary/20 text-primary font-black uppercase text-[9px] tracking-[0.3em]">
                {simStep.type === 'start' ? 'Handshake Start' : simStep.type === 'userPrompt' ? 'Awaiting Input' : 'Inference Result'}
              </Badge>
              <h3 className="text-2xl font-black italic tracking-tight leading-tight">
                {simStep.type === 'start' ? 'Initial Session Protocol' : `"${simStep.data.label}"`}
              </h3>

              {simStep.type === 'userPrompt' && (
                <div className="mt-8">
                  <input
                    type="text"
                    autoFocus
                    value={userInput}
                    onChange={(e) => setUserInput(e.target.value)}
                    placeholder="Simulate user response..."
                    className="w-full bg-white/5 border border-white/20 rounded-2xl px-6 py-4 text-sm focus:border-primary outline-none transition-all placeholder:text-slate-600 font-bold"
                    onKeyDown={e => e.key === 'Enter' && userInput.trim() && nextSimStep()}
                  />
                </div>
              )}
            </div>
          ) : (
            <div className="text-slate-500 font-black uppercase tracking-widest text-xs italic">
              Protocol Terminated: Graph completed.
            </div>
          )}
        </div>

        <div className="flex gap-4 relative z-10">
          <Button variant="secondary" className="flex-1 bg-white/10 border-none text-white hover:bg-white/20 h-16 rounded-2xl font-black uppercase text-xs tracking-widest" onClick={() => setIsSimulating(false)}>Abort</Button>
          <Button
            className="flex-1 h-16 rounded-2xl font-black uppercase text-xs tracking-widest gap-2 shadow-2xl shadow-primary/20"
            disabled={!simStep || (simStep.type === 'userPrompt' && !userInput.trim())}
            onClick={nextSimStep}
          >
            {simStep?.type === 'userPrompt' ? 'Transmit' : 'Step Protocol'} <ChevronRight size={18} />
          </Button>
        </div>
      </Modal>
    </div>
  );
};

const ScriptBuilder = () => (
  <ReactFlowProvider>
    <ScriptBuilderContent />
  </ReactFlowProvider>
);

export default ScriptBuilder;
