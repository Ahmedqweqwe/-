import React, { useState, useRef, useEffect } from "react";
import { 
  Smartphone, 
  Monitor, 
  Wifi, 
  WifiOff, 
  Play, 
  Pause, 
  VolumeX, 
  Volume1, 
  Volume2, 
  CornerDownLeft, 
  Activity,
  Trash2,
  RefreshCw,
  Info
} from "lucide-react";

interface LogEntry {
  id: string;
  time: string;
  sender: "client" | "server" | "system";
  message: string;
}

interface TouchpadSimulatorProps {
  ipAddress: string;
  setIpAddress: (ip: string) => void;
  port: number;
  setPort: (port: number) => void;
  sensorSensitivity: number;
  setSensorSensitivity: (s: number) => void;
}

export default function TouchpadSimulator({
  ipAddress,
  setIpAddress,
  port,
  setPort,
  sensorSensitivity,
  setSensorSensitivity
}: TouchpadSimulatorProps) {
  // Connection states
  const [isConnected, setIsConnected] = useState(true);
  
  // Real-time simulated client log
  const [logs, setLogs] = useState<LogEntry[]>([
    { id: "1", time: "22:41:15", sender: "system", message: "Simulator Initialized." },
    { id: "2", time: "22:41:16", sender: "system", message: "Listening locally on port 8080. Connection Ready." },
    { id: "3", time: "22:41:18", sender: "client", message: "Connected successfully." }
  ]);

  // Simulated PC environment states
  const [cursor, setCursor] = useState({ x: 125, y: 100 }); // center of a 250x200 pixel monitor
  const [volume, setVolume] = useState(60);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showVolumeBadge, setShowVolumeBadge] = useState(false);
  const [lastAction, setLastAction] = useState<string>("");

  const trackpadRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);
  const lastPos = useRef({ x: 0, y: 0 });
  const logContainerRef = useRef<HTMLDivElement>(null);

  // Auto scroll logs
  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [logs]);

  // Timed dismiss for the volume prompt on screen
  useEffect(() => {
    if (showVolumeBadge) {
      const timer = setTimeout(() => setShowVolumeBadge(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [showVolumeBadge]);

  const addLog = (sender: "client" | "server" | "system", message: string) => {
    const timeStr = new Date().toTimeString().split(' ')[0];
    setLogs(prev => [...prev.slice(-49), { id: Date.now().toString(), time: timeStr, sender, message }]);
  };

  const handleConnectToggle = () => {
    if (isConnected) {
      setIsConnected(false);
      addLog("system", "Socket connection closed gracefully.");
    } else {
      if (!ipAddress) return;
      setIsConnected(true);
      addLog("system", `Routing connection state directly to ${ipAddress}:${port}`);
      addLog("client", `Connected to client sockets.`);
    }
  };

  const clearLogs = () => {
    setLogs([{ id: "1", time: "System", sender: "system", message: "Console buffer cleared." }]);
  };

  // Process a socket transmission string
  const dispatchCommand = (cmd: string) => {
    if (!isConnected) return;
    
    // Log outbound socket packet
    addLog("client", `TX -> "${cmd}\\n"`);

    // Parse command mimicking Python's socket split actions
    setTimeout(() => {
      addLog("server", `RX <- [Packet Received]: Executing`);
      
      if (cmd.startsWith("MOUSE_MOVE:")) {
        const payload = cmd.split(":")[1];
        const [dxStr, dyStr] = payload.split(",");
        const dx = Math.round(parseInt(dxStr) * sensorSensitivity);
        const dy = Math.round(parseInt(dyStr) * sensorSensitivity);
        
        setCursor(prev => {
          // Keep inside 250 x 200 grid
          const nextX = Math.max(5, Math.min(245, prev.x + dx));
          const nextY = Math.max(5, Math.min(195, prev.y + dy));
          return { x: nextX, y: nextY };
        });
        setLastAction(`Pointer Shift: (${dx > 0 ? '+' : ''}${dx}, ${dy > 0 ? '+' : ''}${dy})`);
      } 
      else if (cmd === "LEFT_CLICK") {
        setLastAction("Left click triggered!");
        triggerFlashEffect("left-click-flash");
      } 
      else if (cmd === "RIGHT_CLICK") {
        setLastAction("Right click triggered!");
        triggerFlashEffect("right-click-flash");
      } 
      else if (cmd === "VOLUME_UP") {
        setVolume(v => Math.min(100, v + 5));
        setShowVolumeBadge(true);
        setLastAction("Volume up standard request");
      } 
      else if (cmd === "VOLUME_DOWN") {
        setVolume(v => Math.max(0, v - 5));
        setShowVolumeBadge(true);
        setLastAction("Volume down standard request");
      } 
      else if (cmd === "MEDIA_PLAY_PAUSE") {
        setIsPlaying(p => !p);
        setLastAction("Media state toggled");
      }
    }, 60);
  };

  const triggerFlashEffect = (idName: string) => {
    const el = document.getElementById(idName);
    if (el) {
      el.classList.add("bg-indigo-500/30");
      setTimeout(() => el.classList.remove("bg-indigo-500/30"), 200);
    }
  };

  // Unified Mouse & Touch Event handlers for relative dragging
  const handleStart = (clientX: number, clientY: number) => {
    if (!isConnected) return;
    isDragging.current = true;
    lastPos.current = { x: clientX, y: clientY };
  };

  const handleMove = (clientX: number, clientY: number) => {
    if (!isDragging.current || !isConnected) return;
    
    const dx = Math.round(clientX - lastPos.current.x);
    const dy = Math.round(clientY - lastPos.current.y);

    if (dx !== 0 || dy !== 0) {
      dispatchCommand(`MOUSE_MOVE:${dx},${dy}`);
      lastPos.current = { x: clientX, y: clientY };
    }
  };

  const handleEnd = () => {
    isDragging.current = false;
  };

  // Event mappings
  const onMouseDown = (e: React.MouseEvent) => {
    handleStart(e.clientX, e.clientY);
  };

  const onMouseMove = (e: React.MouseEvent) => {
    handleMove(e.clientX, e.clientY);
  };

  const onTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    handleStart(touch.clientX, touch.clientY);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    handleMove(touch.clientX, touch.clientY);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      
      {/* Configuration Hub Side - Settings */}
      <div className="lg:col-span-4 bg-slate-50 border border-gray-100 rounded-2xl p-5 flex flex-col justify-between space-y-4">
        <div>
          <h3 className="font-semibold text-gray-900 text-sm md:text-base mb-1 flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-blue-600" />
            Control Variables Setup
          </h3>
          <p className="text-xs text-gray-500 mb-4">
            Customise factors to real-time update templates and simulate Wi-Fi parameters.
          </p>

          <div className="space-y-4 text-xs font-medium text-gray-700">
            <div>
              <label className="block mb-1 text-gray-800">Mock IP Address</label>
              <input 
                type="text" 
                value={ipAddress}
                onChange={(e) => setIpAddress(e.target.value)}
                className="w-full bg-white border border-gray-200 px-3 py-2 rounded-lg text-sm font-mono text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                placeholder="e.g. 192.168.1.100"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block mb-1 text-gray-800">Wi-Fi TCP Port</label>
                <input 
                  type="number" 
                  value={port}
                  onChange={(e) => setPort(parseInt(e.target.value) || 8080)}
                  className="w-full bg-white border border-gray-200 px-3 py-2 rounded-lg text-sm font-mono text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                  placeholder="8080"
                />
              </div>

              <div>
                <label className="block mb-1 text-gray-800">Touch Scale</label>
                <input 
                  type="number" 
                  step="0.1"
                  value={sensorSensitivity}
                  onChange={(e) => setSensorSensitivity(parseFloat(e.target.value) || 1.0)}
                  className="w-full bg-white border border-gray-200 px-3 py-2 rounded-lg text-sm font-mono text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span>Simulator Touchpad Gain</span>
                <span className="text-gray-500 text-[10px] font-mono font-bold bg-gray-200/65 px-1.5 py-0.5 rounded">{sensorSensitivity.toFixed(1)}x</span>
              </div>
              <input 
                type="range" 
                min="0.5" 
                max="3.0" 
                step="0.1"
                value={sensorSensitivity}
                onChange={(e) => setSensorSensitivity(parseFloat(e.target.value))}
                className="w-full accent-blue-600 h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-gray-200/70 text-[11px] text-gray-500 space-y-2">
          <div className="flex items-start gap-1.5">
            <Info className="w-3.5 h-3.5 text-blue-500 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              Updating these inputs modifies the live source files in the other tabs instantly. Feel free to download ready-to-run configurations!
            </p>
          </div>
        </div>
      </div>

      {/* Center Phone Emulator Grid */}
      <div className="lg:col-span-4 flex justify-center">
        
        {/* Android Shell */}
        <div className="w-[280px] bg-slate-900 rounded-[3rem] p-3 border-4 border-slate-800 shadow-2xl flex flex-col relative overflow-hidden shrink-0">
          
          {/* Top Speaker pill */}
          <div className="w-24 h-4 bg-slate-800 rounded-full mx-auto my-1 flex items-center justify-center">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-950"></span>
          </div>

          {/* Android Inner Screen */}
          <div className="flex-1 bg-slate-100 rounded-[2.2rem] p-4 flex flex-col justify-between overflow-hidden text-slate-800 select-none">
            
            {/* Phone Top Toolbar */}
            <div className="flex justify-between items-center text-[10px] text-gray-500 font-semibold mb-2">
              <span>9:41 AM</span>
              <div className="flex items-center gap-1.5">
                <Wifi className={`w-3.5 h-3.5 ${isConnected ? 'text-green-600' : 'text-gray-400'}`} />
                <span className={isConnected ? "text-green-600 font-bold" : "text-gray-400"}>
                  {isConnected ? "LTE/Wi-Fi" : "OFFLINE"}
                </span>
              </div>
            </div>

            {/* Input and Conn buttons */}
            <div className="space-y-1.5 mb-2.5">
              <div className="grid grid-cols-2 gap-1 text-[10px] font-mono">
                <div className="bg-white/80 border border-gray-200 px-1.5 py-1 rounded text-gray-700">
                  {ipAddress}
                </div>
                <div className="bg-white/80 border border-gray-200 px-1.5 py-1 rounded text-gray-700">
                  Port: {port}
                </div>
              </div>
              <button
                onClick={handleConnectToggle}
                className={`w-full py-1.5 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer ${
                  isConnected 
                    ? 'bg-red-500 text-white hover:bg-red-600' 
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                {isConnected ? <WifiOff className="w-3.5 h-3.5" /> : <Wifi className="w-3.5 h-3.5" />}
                {isConnected ? "Disconnect Client" : "Connect Client"}
              </button>
            </div>

            {/* Connection Status Flag */}
            <div className="text-center mb-2.5">
              <span className={`inline-block px-2.5 py-0.5 rounded-full text-[9px] font-bold tracking-wider ${
                isConnected 
                  ? 'bg-green-100 text-green-800 border border-green-200' 
                  : 'bg-gray-200 text-gray-600 border border-gray-300'
              }`}>
                {isConnected ? "CONNECTED" : "DISCONNECTED"}
              </span>
            </div>

            {/* Simulated Android Trackpad View */}
            <div 
              ref={trackpadRef}
              onMouseDown={onMouseDown}
              onMouseMove={onMouseMove}
              onMouseUp={handleEnd}
              onMouseLeave={handleEnd}
              onTouchStart={onTouchStart}
              onTouchMove={onTouchMove}
              onTouchEnd={handleEnd}
              className={`flex-1 min-h-[140px] rounded-xl border flex flex-col items-center justify-center transition cursor-crosshair text-center p-3 font-mono relative ${
                isConnected 
                  ? 'bg-slate-800 text-slate-300 border-slate-700 group hover:border-blue-500' 
                  : 'bg-slate-200 text-slate-400 border-slate-300/80 cursor-not-allowed'
              }`}
            >
              {isConnected ? (
                <>
                  <div className="absolute top-2 left-2 text-[8px] text-slate-500 select-none">TOUCHPAD BOARD</div>
                  <Smartphone className="w-8 h-8 text-blue-500/40 animate-bounce mb-1" />
                  <p className="text-[10px] text-slate-300 pointer-events-none font-semibold">Swipe / Drag pointer</p>
                  <p className="text-[9px] text-slate-500 pointer-events-none mt-1">Simulates MOUSE_MOVE packet deltas</p>
                </>
              ) : (
                <>
                  <WifiOff className="w-6 h-6 text-slate-400 mb-1" />
                  <p className="text-[10px] font-bold">Touchpad Locked</p>
                  <p className="text-[9px]">Tap "Connect Client" above to bind</p>
                </>
              )}
            </div>

            {/* Mouse Clicks Buttons block */}
            <div className="grid grid-cols-2 gap-2 my-2.5">
              <button
                disabled={!isConnected}
                onClick={() => dispatchCommand("LEFT_CLICK")}
                className="py-2.5 rounded-lg font-bold bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white text-xs transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                Left Click
              </button>
              <button
                disabled={!isConnected}
                onClick={() => dispatchCommand("RIGHT_CLICK")}
                className="py-2.5 rounded-lg font-bold bg-gray-600 hover:bg-gray-500 active:bg-gray-700 text-white text-xs transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                Right Click
              </button>
            </div>

            {/* Media Action Center */}
            <div className="bg-white p-2.5 rounded-xl border border-gray-200 space-y-1.5">
              <p className="text-[8px] font-bold tracking-widest text-gray-400 text-center uppercase">Media Center</p>
              
              <div className="grid grid-cols-3 gap-1">
                <button
                  disabled={!isConnected}
                  onClick={() => dispatchCommand("VOLUME_DOWN")}
                  className="py-2 bg-slate-100 hover:bg-slate-200 text-gray-800 rounded font-bold text-[10px] border border-gray-200 flex flex-col items-center justify-center gap-0.5 disabled:opacity-50 cursor-pointer"
                  title="Reduce Volume"
                >
                  <Volume1 className="w-3.5 h-3.5 text-gray-600" />
                  <span>Vol -</span>
                </button>

                <button
                  disabled={!isConnected}
                  onClick={() => dispatchCommand("MEDIA_PLAY_PAUSE")}
                  className="py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded font-bold text-[10px] border border-emerald-200 flex flex-col items-center justify-center gap-0.5 disabled:opacity-50 cursor-pointer"
                  title="Play/Pause PC Media Player"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5 text-emerald-600" /> : <Play className="w-3.5 h-3.5 text-emerald-600" />}
                  <span>Pause/Play</span>
                </button>

                <button
                  disabled={!isConnected}
                  onClick={() => dispatchCommand("VOLUME_UP")}
                  className="py-2 bg-slate-100 hover:bg-slate-200 text-gray-800 rounded font-bold text-[10px] border border-gray-200 flex flex-col items-center justify-center gap-0.5 disabled:opacity-50 cursor-pointer"
                  title="Increase Volume"
                >
                  <Volume2 className="w-3.5 h-3.5 text-gray-600" />
                  <span>Vol +</span>
                </button>
              </div>
            </div>

          </div>

          {/* Android Bottom Navigation pill */}
          <div className="w-20 h-1 bg-slate-700 rounded-full mx-auto my-1"></div>
        </div>

      </div>

      {/* Right Side: PC Server Output and Monitor Logs */}
      <div className="lg:col-span-4 bg-slate-950 border border-slate-900 rounded-2xl p-5 flex flex-col justify-between space-y-4">
        
        {/* Visual Simulated PC Screen */}
        <div className="relative">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1.5 font-mono">
            <Monitor className="w-3.5 h-3.5 text-indigo-400" />
            <span>Simulated PC Monitor Screen</span>
          </div>

          {/* Screen Area */}
          <div className="w-full h-[160px] bg-slate-900 border-2 border-slate-800 rounded-xl relative overflow-hidden select-none">
            
            {/* Left/Right click trigger visual flashes */}
            <div id="left-click-flash" className="absolute inset-y-0 left-0 w-1/2 transition-colors pointer-events-none duration-150 rounded-l-lg"></div>
            <div id="right-click-flash" className="absolute inset-y-0 right-0 w-1/2 transition-colors pointer-events-none duration-150 rounded-r-lg"></div>

            {/* Desktop Background elements representing relative movement mapping */}
            <div className="absolute inset-4 border border-teal-500/10 rounded-lg flex flex-col justify-between items-center text-[10px] text-slate-700 p-2 pointer-events-none">
              <span className="self-start text-[8px] font-mono text-slate-500/60">PC Host Screen [250x200 Coordinate Space]</span>
              
              {/* Centered Media Player Visualizer */}
              <div className="flex items-center gap-2 bg-slate-950/80 px-2.5 py-1.5 rounded-lg border border-slate-800">
                <div className={`w-2.5 h-2.5 rounded-full ${isPlaying ? 'bg-emerald-500 animate-ping' : 'bg-slate-600'}`}></div>
                <div className="text-[10px] font-mono font-medium text-slate-300">
                  {isPlaying ? "🎵 Playing Track..." : "⏸️ Media Stopped"}
                </div>
              </div>

              <span className="self-end text-[7px] font-mono text-slate-600/50">pyautogui.FAILSAFE = True</span>
            </div>

            {/* Simulated Desktop Volume popups */}
            {showVolumeBadge && (
              <div className="absolute top-3 right-3 bg-slate-950/90 text-slate-100 rounded-lg p-2 border border-slate-800 flex items-center gap-2 transition-all shadow-md animate-bounce">
                {volume === 0 ? <VolumeX className="w-4 h-4 text-rose-500" /> : <Volume2 className="w-4 h-4 text-teal-400" />}
                <div className="w-16 h-1.5 bg-slate-800 rounded overflow-hidden">
                  <div className="h-full bg-teal-400 transition-all duration-150" style={{ width: `${volume}%` }}></div>
                </div>
                <span className="font-mono text-[9px] font-bold">{volume}%</span>
              </div>
            )}

            {/* Relative mouse point */}
            <div 
              className="absolute w-3.5 h-3.5 bg-emerald-400 border border-white rounded-full transition-all duration-75 shadow-lg flex items-center justify-center pointer-events-none"
              style={{ 
                left: `${cursor.x}px`, 
                top: `${cursor.y}px`,
                transform: "translate(-50%, -50%)" 
              }}
            >
              <div className="w-1.5 h-1.5 bg-slate-900 rounded-full"></div>
            </div>

            {/* Floating Cursor Coord Tooltip */}
            <div className="absolute bottom-2 left-3 font-mono text-[9px] text-slate-400 bg-slate-950/90 px-1.5 py-0.5 rounded border border-slate-800">
              Pointer: {cursor.x}, {cursor.y}
            </div>

          </div>
        </div>

        {/* Console Logger Container */}
        <div className="flex-1 flex flex-col min-h-[170px] max-h-[220px]">
          <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono mb-1.5">
            <div className="flex items-center gap-1">
              <Activity className="w-3 text-emerald-400" />
              <span>Python TCP Server Stream / Logs</span>
            </div>
            
            <div className="flex items-center gap-1.5">
              <button 
                onClick={clearLogs}
                className="text-[10px] text-rose-400 hover:text-rose-300 px-1.5 py-0.5 rounded bg-rose-955 border border-rose-900/30 font-semibold cursor-pointer"
                title="Clear Logs Buffer"
              >
                Clear
              </button>
            </div>
          </div>

          {/* Terminal Console */}
          <div 
            ref={logContainerRef}
            className="flex-1 bg-slate-950 border border-slate-900 text-slate-300 font-mono text-[10px] p-3 rounded-xl overflow-y-auto space-y-1.5 select-text scrollbar-thin scrollbar-track-slate-950 scrollbar-thumb-slate-900"
          >
            {logs.map((log) => {
              let color = "text-slate-400";
              let prefix = "⚙️";
              if (log.sender === "client") {
                color = "text-blue-400";
                prefix = "📱 [Android Client]";
              } else if (log.sender === "server") {
                color = "text-teal-300";
                prefix = "🐍 [Python Server]";
              } else if (log.sender === "system") {
                color = "text-amber-400";
                prefix = "ℹ️ [Sys]";
              }
              return (
                <div key={log.id} className="leading-relaxed border-b border-slate-900/40 pb-1">
                  <span className="text-slate-600 mr-1.5">{log.time}</span>
                  <span className={`${color} font-bold mr-1`}>{prefix}</span>
                  <span className="text-slate-100">{log.message}</span>
                </div>
              );
            })}
          </div>
        </div>

      </div>

    </div>
  );
}
