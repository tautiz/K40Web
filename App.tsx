import React, { useState, useCallback, useEffect, useRef } from 'react';
import { 
  Power, 
  Wifi, 
  WifiOff, 
  Play, 
  Square, 
  Pause, 
  Upload, 
  FileCode,
  AlertCircle,
  HelpCircle,
  LayoutDashboard,
  Octagon,
  Scan,
  Maximize2,
  Eye
} from 'lucide-react';
import { ControlPanel } from './components/ControlPanel';
import { JobSettings } from './components/JobSettings';
import { MaterialAssistant } from './components/MaterialAssistant';
import { Console } from './components/Console';
import { SetupGuide } from './components/SetupGuide';
import { 
  ConnectionStatus, 
  MachineState, 
  Position, 
  JobConfig, 
  LogEntry,
  ViewState
} from './types';

// K40 Bed Dimensions in mm
const BED_WIDTH_MM = 300;
const BED_HEIGHT_MM = 200;

function App() {
  // --- State ---
  const [view, setView] = useState<ViewState>(ViewState.DASHBOARD);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>(ConnectionStatus.DISCONNECTED);
  const [machineState, setMachineState] = useState<MachineState>(MachineState.IDLE);
  const [position, setPosition] = useState<Position>({ x: 0, y: 0 });
  const [isLocked, setIsLocked] = useState(true);
  const [isInitialized, setIsInitialized] = useState(false);
  
  const [currentFile, setCurrentFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  
  const [jobConfig, setJobConfig] = useState<JobConfig>({
    rasterSpeed: 100,
    vectorEngraveSpeed: 20,
    vectorCutSpeed: 10,
    passes: 1,
    activeModes: {
      raster: false,
      vectorEngrave: true,
      vectorCut: false
    }
  });

  const [logs, setLogs] = useState<LogEntry[]>([]);
  const jobTimerRef = useRef<number | null>(null);

  // --- Helpers ---
  const addLog = useCallback((message: string, type: LogEntry['type'] = 'INFO') => {
    setLogs(prev => [...prev, {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: Date.now(),
      message,
      type
    }]);
  }, []);

  const handleClearLogs = () => setLogs([]);

  // --- Handlers ---
  const handleConnect = () => {
    setConnectionStatus(ConnectionStatus.CONNECTING);
    addLog('Connecting to WS://raspberry-pi.local:5000 ...', 'INFO');
    
    setTimeout(() => {
      setConnectionStatus(ConnectionStatus.CONNECTED);
      addLog('Bridge Connected.', 'SUCCESS');
      addLog('WARNING: Please click INITIALIZE to zero axes.', 'WARNING');
    }, 1500);
  };

  const handleDisconnect = () => {
    setConnectionStatus(ConnectionStatus.DISCONNECTED);
    setMachineState(MachineState.IDLE);
    setIsInitialized(false);
    if (jobTimerRef.current) clearInterval(jobTimerRef.current);
    addLog('Disconnected from controller', 'WARNING');
  };

  const handleJog = (dx: number, dy: number) => {
    if (!isInitialized) {
      addLog('Cannot jog: Machine not initialized', 'ERROR');
      return;
    }
    
    setPosition(prev => {
        const newX = Math.max(0, Math.min(BED_WIDTH_MM, prev.x + dx));
        const newY = Math.max(0, Math.min(BED_HEIGHT_MM, prev.y + dy));
        return { x: newX, y: newY };
    });
  };

  const handleInitialize = () => {
    setMachineState(MachineState.INITIALIZING);
    addLog('Initializing... Moving to Home (0,0)', 'INFO');
    setTimeout(() => {
        setPosition({ x: 0, y: 0 });
        setMachineState(MachineState.IDLE);
        setIsInitialized(true);
        setIsLocked(false);
        addLog('Initialization Complete. Machine Ready.', 'SUCCESS');
    }, 3000);
  };

  const handleHome = () => {
    if (!isInitialized) return handleInitialize();
    setMachineState(MachineState.HOMING);
    addLog('Homing axes...', 'INFO');
    setTimeout(() => {
      setPosition({ x: 0, y: 0 });
      setMachineState(MachineState.IDLE);
      addLog('Homing Complete', 'SUCCESS');
    }, 2000);
  };

  const handleEmergencyStop = () => {
    if (jobTimerRef.current) clearInterval(jobTimerRef.current);
    setMachineState(MachineState.IDLE);
    setConnectionStatus(ConnectionStatus.DISCONNECTED);
    setIsLocked(true);
    addLog('!!! EMERGENCY STOP TRIGGERED !!!', 'ERROR');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setCurrentFile(file);
      
      // Create a preview URL for the image
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);

      addLog(`Loaded: ${file.name}`, 'SUCCESS');
      addLog('Visualizer updated.', 'INFO');
    }
  };

  const handleStartJob = () => {
    if (!currentFile) {
      addLog('No file loaded!', 'ERROR');
      return;
    }
    if (!isInitialized) {
      addLog('Machine not initialized!', 'ERROR');
      return;
    }
    
    if (!Object.values(jobConfig.activeModes).some(v => v)) {
      addLog('No operation mode selected.', 'WARNING');
      return;
    }

    setMachineState(MachineState.WORKING);
    setProgress(0);
    addLog(`Starting Job: ${currentFile.name}`, 'INFO');
    
    // --- SIMULATION LOGIC ---
    // Start inside the bed to avoid edge clamping immediately
    let simX = 50; 
    let simY = 50;
    let simDir = 1; // 1 for right, -1 for left
    let currentProgress = 0;
    const isRaster = jobConfig.activeModes.raster;
    
    // Bounds for simulation (scan center of bed)
    const MIN_X = 20;
    const MAX_X = 280;
    const START_Y = 20;

    if (isRaster) {
        simX = MIN_X;
        simY = START_Y;
    }

    // Start simulation loop
    jobTimerRef.current = window.setInterval(() => {
        currentProgress += 0.2; 
        setProgress(Math.min(100, currentProgress));

        if (isRaster) {
            // RASTER MODE: Smoother scan simulation
            const speed = jobConfig.rasterSpeed / 5; 
            simX += (speed * simDir);

            // Turn around before hitting physical edge
            if (simX >= MAX_X) {
                simX = MAX_X;
                simDir = -1;
                simY += 3; // Step down Y
            } else if (simX <= MIN_X) {
                simX = MIN_X;
                simDir = 1;
                simY += 3; // Step down Y
            }
        } else {
            // VECTOR MODE: Lissajous figure (Infinity Symbol)
            const t = currentProgress * 0.2; // Slower time step for smooth vector
            const centerX = BED_WIDTH_MM / 2;
            const centerY = BED_HEIGHT_MM / 2;
            
            // Draw a figure-8
            simX = centerX + (Math.sin(t) * 100); 
            simY = centerY + (Math.sin(2 * t) * 60);
        }
        
        // Safety Clamp
        simX = Math.max(0, Math.min(BED_WIDTH_MM, simX));
        simY = Math.max(0, Math.min(BED_HEIGHT_MM, simY));

        setPosition({ x: simX, y: simY });

        // End Job
        if (currentProgress >= 100) {
            if (jobTimerRef.current) clearInterval(jobTimerRef.current);
            setMachineState(MachineState.IDLE);
            addLog('Job Complete!', 'SUCCESS');
            handleHome(); // Return home after job
        }
    }, 20); // Faster update rate for smoother look
  };

  const handleStopJob = () => {
    if (jobTimerRef.current) clearInterval(jobTimerRef.current);
    setMachineState(MachineState.IDLE);
    addLog('Job Aborted by User', 'ERROR');
  };

  // Clean up object URLs to avoid memory leaks
  useEffect(() => {
      return () => {
          if (previewUrl) URL.revokeObjectURL(previewUrl);
          if (jobTimerRef.current) clearInterval(jobTimerRef.current);
      }
  }, []);

  // --- Render ---
  return (
    <div className="h-screen bg-tech-950 text-slate-200 flex flex-col font-sans overflow-hidden">
      
      {/* Header */}
      <header className="h-16 bg-tech-900 border-b border-slate-800 flex items-center justify-between px-6 shrink-0 z-50">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-laser-600 rounded flex items-center justify-center text-white font-bold text-lg shadow-[0_0_15px_rgba(225,29,72,0.5)]">
              K
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-100 hidden md:block">K40 <span className="text-laser-500 font-light">Web</span></h1>
          </div>
          
          <nav className="flex gap-1 bg-slate-800 p-1 rounded-lg">
            <button 
              onClick={() => setView(ViewState.DASHBOARD)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm transition-all ${view === ViewState.DASHBOARD ? 'bg-slate-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
            >
              <LayoutDashboard className="w-4 h-4" /> Dashboard
            </button>
             <button 
              onClick={() => setView(ViewState.SETUP)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm transition-all ${view === ViewState.SETUP ? 'bg-slate-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
            >
              <HelpCircle className="w-4 h-4" /> Setup Guide
            </button>
          </nav>
        </div>

        <div className="flex items-center gap-4">
           {/* E-Stop Button */}
           <button 
              onClick={handleEmergencyStop}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 shadow-[0_0_15px_rgba(220,38,38,0.5)] animate-pulse hover:animate-none transition-all"
           >
              <Octagon className="w-5 h-5 fill-current" /> E-STOP
           </button>

           <div className="h-8 w-px bg-slate-800"></div>

          <div className={`flex items-center gap-2 text-sm font-medium px-3 py-1.5 rounded-full border ${
            connectionStatus === ConnectionStatus.CONNECTED 
              ? 'bg-green-950/30 border-green-800 text-green-400'
              : 'bg-red-950/30 border-red-800 text-red-400'
          }`}>
            {connectionStatus === ConnectionStatus.CONNECTED ? <Wifi className="w-4 h-4" /> : <WifiOff className="w-4 h-4" />}
            <span className="hidden md:inline">{connectionStatus}</span>
          </div>
          
          <button
            onClick={connectionStatus === ConnectionStatus.CONNECTED ? handleDisconnect : handleConnect}
            className="p-2 hover:bg-slate-800 rounded-full transition-colors text-slate-400 hover:text-white"
            title={connectionStatus === ConnectionStatus.CONNECTED ? "Disconnect" : "Connect"}
          >
            <Power className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      {view === ViewState.SETUP ? (
        <SetupGuide />
      ) : (
        <main className="flex-1 p-4 md:p-6 overflow-hidden flex flex-col md:flex-row gap-6">
          
          {/* Left Column: Controls (Fixed Width) */}
          <div className="w-full md:w-72 flex flex-col gap-6 shrink-0 overflow-y-auto">
            
            {/* Status Card */}
            <div className="bg-tech-800 rounded-xl p-4 border border-slate-700 shadow-lg">
               <div className="flex justify-between items-end mb-2">
                  <span className="text-slate-400 text-sm">Head Position</span>
                  <span className={`text-xl font-mono ${isInitialized ? 'text-laser-400' : 'text-slate-500'}`}>
                    X:{position.x.toFixed(1)} <span className="text-slate-600">|</span> Y:{position.y.toFixed(1)}
                  </span>
               </div>
               <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden">
                  {machineState === MachineState.WORKING && (
                     <div className="h-full bg-laser-500 animate-pulse transition-all duration-300" style={{ width: '100%' }}></div>
                  )}
                  {machineState === MachineState.INITIALIZING && (
                     <div className="h-full bg-blue-500 animate-pulse w-full"></div>
                  )}
                  {machineState === MachineState.IDLE && (
                      <div className="h-full bg-slate-800 w-full"></div>
                  )}
               </div>
               <div className="mt-2 flex justify-between items-center">
                  <span className="text-xs text-slate-500 uppercase font-bold">{machineState}</span>
                  {!isInitialized && connectionStatus === ConnectionStatus.CONNECTED && (
                    <span className="text-[10px] text-amber-500 animate-bounce">Initialize Required</span>
                  )}
               </div>
            </div>

            <ControlPanel 
              machineState={machineState}
              onJog={handleJog}
              onHome={handleHome}
              onInitialize={handleInitialize}
              onUnlock={() => setIsLocked(!isLocked)}
              isLocked={isLocked}
            />
            
            <MaterialAssistant 
              disabled={connectionStatus !== ConnectionStatus.CONNECTED}
              onApplySettings={(newSettings) => {
                const m = newSettings.mode;
                
                setJobConfig(prev => {
                   const newState = { ...prev };
                   
                   // Apply speed to the specific mode recommended
                   if (m === 'RASTER') newState.rasterSpeed = newSettings.speed;
                   else if (m === 'VECTOR_ENGRAVE') newState.vectorEngraveSpeed = newSettings.speed;
                   else if (m === 'VECTOR_CUT') newState.vectorCutSpeed = newSettings.speed;

                   newState.activeModes = {
                     raster: m === 'RASTER',
                     vectorEngrave: m === 'VECTOR_ENGRAVE',
                     vectorCut: m === 'VECTOR_CUT'
                   };
                   
                   return newState;
                });
                addLog('Applied settings from AI Assistant', 'INFO');
              }}
            />
          </div>

          {/* Center Column: Workspace (Flexible) */}
          <div className="flex-1 flex flex-col gap-6 min-w-0 min-h-0">
            
            {/* Visualizer Area */}
            <div className="flex-1 bg-slate-950 rounded-xl border-2 border-slate-700 relative group overflow-hidden min-h-[300px] flex flex-col">
               
               {/* Toolbar */}
               <div className="absolute top-0 left-0 right-0 p-3 flex justify-between items-center z-20 pointer-events-none">
                  <div className="bg-slate-900/80 backdrop-blur px-3 py-1 rounded-full border border-slate-700 text-xs text-slate-400 font-mono shadow-sm">
                    Bed: {BED_WIDTH_MM}mm x {BED_HEIGHT_MM}mm
                  </div>
                  <div className="bg-slate-900/80 backdrop-blur px-3 py-1 rounded-full border border-slate-700 text-xs font-mono shadow-sm flex items-center gap-2">
                    {machineState === MachineState.WORKING ? (
                        <>
                          <Scan className="w-3 h-3 text-laser-500 animate-pulse" />
                          <span className="text-laser-400">LASER BUSY</span>
                        </>
                    ) : (
                        <span className="text-slate-500">SIMULATION VIEW</span>
                    )}
                  </div>
               </div>

               {/* Canvas / Bed Area */}
               <div className="relative flex-1 flex items-center justify-center p-8 bg-[#1a1a1a]">
                  {/* The Physical Bed Representation */}
                  <div 
                    className="relative bg-white shadow-2xl transition-all duration-500"
                    style={{ 
                        width: '100%', 
                        maxWidth: '600px', 
                        aspectRatio: `${BED_WIDTH_MM}/${BED_HEIGHT_MM}`,
                        background: 'linear-gradient(to bottom right, #e2e8f0, #cbd5e1)' // Metallic look
                    }}
                  >
                        {/* Grid Lines */}
                        <div className="absolute inset-0 opacity-20" style={{ 
                            backgroundImage: 'linear-gradient(#94a3b8 1px, transparent 1px), linear-gradient(90deg, #94a3b8 1px, transparent 1px)', 
                            backgroundSize: '20px 20px' 
                        }}></div>

                        {/* Uploaded Image Preview */}
                        {previewUrl ? (
                            <img 
                                src={previewUrl} 
                                alt="Job Preview" 
                                className="absolute inset-0 w-full h-full object-contain p-4 mix-blend-multiply opacity-90"
                            />
                        ) : (
                            <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 opacity-50">
                                <Maximize2 className="w-12 h-12 mb-2" />
                                <span className="text-sm font-medium">Work Area Empty</span>
                            </div>
                        )}
                        
                        {/* Simulation Overlay Disclaimer */}
                        {machineState === MachineState.WORKING && (
                            <div className="absolute top-2 right-2 flex items-center gap-1 text-[10px] text-laser-600 bg-white/80 px-2 py-0.5 rounded-full border border-laser-200 shadow-sm z-30">
                                <Eye className="w-3 h-3"/> Simulating Path
                            </div>
                        )}

                        {/* The Laser Head (Red Crosshair) */}
                        {/* 
                            NOTE: We conditionally remove 'transition-all' when WORKING to prevent 
                            CSS interpolation from fighting with high-frequency JS updates (which caused shaking).
                        */}
                        <div 
                            className={`absolute w-6 h-6 -ml-3 -mt-3 pointer-events-none z-30 ${
                                machineState === MachineState.WORKING ? '' : 'transition-all duration-300 ease-out'
                            }`}
                            style={{ 
                                left: `${(position.x / BED_WIDTH_MM) * 100}%`,
                                top: `${(position.y / BED_HEIGHT_MM) * 100}%`,
                            }}
                        >
                            {/* Crosshair lines */}
                            <div className="absolute top-1/2 left-0 right-0 h-px bg-red-500 shadow-[0_0_2px_rgba(255,0,0,0.8)]"></div>
                            <div className="absolute left-1/2 top-0 bottom-0 w-px bg-red-500 shadow-[0_0_2px_rgba(255,0,0,0.8)]"></div>
                            {/* Glowing Center Dot */}
                            <div className={`absolute top-1/2 left-1/2 w-2 h-2 -ml-1 -mt-1 rounded-full bg-red-600 shadow-[0_0_10px_rgba(255,0,0,1)] ${machineState === MachineState.WORKING ? 'opacity-100 scale-125' : 'opacity-50'}`}></div>
                        </div>

                        {/* Origin Marker */}
                        <div className="absolute top-0 left-0 w-2 h-2 border-l-2 border-t-2 border-blue-500 z-10"></div>
                  </div>
               </div>
               
               {/* Progress Bar Overlay */}
                {machineState === MachineState.WORKING && (
                    <div className="absolute bottom-0 left-0 right-0 bg-slate-900/90 backdrop-blur border-t border-slate-700 p-4">
                        <div className="flex justify-between text-xs text-slate-300 mb-1">
                            <span>Job Progress</span>
                            <span>{Math.round(progress)}%</span>
                        </div>
                        <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                            <div 
                                className="h-full bg-gradient-to-r from-laser-600 to-orange-500 transition-all duration-200"
                                style={{ width: `${progress}%` }}
                            ></div>
                        </div>
                    </div>
                )}
            </div>

            {/* Action Bar */}
            <div className="h-auto md:h-20 bg-tech-800 rounded-xl border border-slate-700 flex flex-wrap md:flex-nowrap items-center p-4 gap-4 shadow-lg shrink-0">
               
               <label className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg cursor-pointer transition-colors text-sm font-medium text-slate-200 whitespace-nowrap">
                  <Upload className="w-4 h-4" />
                  Load File
                  <input type="file" className="hidden" accept=".svg,.dxf,.png,.jpg" onChange={handleFileUpload} />
               </label>

               <div className="hidden md:block h-8 w-px bg-slate-700 mx-2"></div>

               <div className="flex-1 flex gap-2 w-full md:w-auto">
                 {machineState === MachineState.WORKING ? (
                   <>
                     <button 
                      onClick={() => setMachineState(MachineState.PAUSED)}
                      className="flex-1 px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-lg font-bold flex items-center justify-center gap-2 shadow-lg transition-all"
                     >
                        <Pause className="w-5 h-5 fill-current" /> Pause
                     </button>
                     <button 
                      onClick={handleStopJob}
                      className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg font-bold flex items-center justify-center gap-2 shadow-lg transition-all"
                     >
                        <Square className="w-5 h-5 fill-current" /> Stop
                     </button>
                   </>
                 ) : (
                    <button 
                      onClick={handleStartJob}
                      disabled={!currentFile || connectionStatus !== ConnectionStatus.CONNECTED || isLocked || !isInitialized}
                      className="flex-1 px-6 py-3 bg-gradient-to-r from-laser-600 to-laser-500 hover:from-laser-500 hover:to-laser-400 text-white rounded-lg font-bold flex items-center justify-center gap-2 shadow-lg shadow-laser-900/20 disabled:opacity-50 disabled:grayscale disabled:cursor-not-allowed transition-all"
                    >
                      <Play className="w-5 h-5 fill-current" /> Start Job
                    </button>
                 )}
               </div>

               {isLocked && (
                 <div className="text-amber-500 flex items-center gap-2 text-sm font-medium animate-pulse whitespace-nowrap">
                   <AlertCircle className="w-4 h-4" />
                   <span className="hidden lg:inline">Machine Locked</span>
                 </div>
               )}
            </div>
          </div>

          {/* Right Column: Settings & Console (Fixed Width) */}
          <div className="w-full md:w-80 flex flex-col gap-6 shrink-0 h-[500px] md:h-auto min-h-0">
            <div className="flex-1 min-h-0 flex flex-col gap-4">
              <div className="flex-[3] min-h-0">
                <JobSettings 
                  config={jobConfig} 
                  onChange={setJobConfig} 
                  disabled={machineState === MachineState.WORKING}
                />
              </div>
              <div className="flex-[2] min-h-0">
                <Console logs={logs} onClear={handleClearLogs} />
              </div>
            </div>
          </div>

        </main>
      )}
    </div>
  );
}

export default App;