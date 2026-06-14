import { Terminal, Activity, Info, Wifi, Code2, AlertTriangle, ArrowRight, HelpCircle } from "lucide-react";

export default function Instructions() {
  return (
    <div className="space-y-6 text-gray-800">
      
      {/* Network Requirements Warning */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 shadow-xs flex items-start gap-4">
        <div className="p-2 bg-amber-100 text-amber-800 rounded-lg shrink-0 mt-0.5">
          <Wifi className="w-5 h-5 animate-pulse" />
        </div>
        <div>
          <h4 className="font-semibold text-amber-900 text-sm md:text-base">Wi-Fi Connection Check (Prerequisite)</h4>
          <p className="text-sm text-amber-800 mt-1 leading-relaxed">
            Both your computer (running Python) and your Android phone <strong>must be connected to the exact same local Wi-Fi router network</strong>. 
            Socket data packets flow point-to-point through your local network IP range. Public or office networks with Client Isolation enabled might block this communication.
          </p>
        </div>
      </div>

      {/* Grid for Steps */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Step 1: PC Socket Server Prep */}
        <div className="bg-white border border-gray-100 rounded-xl p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-sm">1</span>
            <h3 className="font-semibold text-gray-900 text-base flex items-center gap-2">
              <Terminal className="w-4 h-4 text-blue-600" />
              Prepare PC Python Server
            </h3>
          </div>
          
          <div className="space-y-3 text-sm text-gray-600">
            <div>
              <p className="font-medium text-gray-800">1. Install Python</p>
              <p className="text-xs">Ensure Python 3.7+ is installed. Add Python to Path during setup.</p>
            </div>
            
            <div>
              <p className="font-medium text-gray-800">2. Install Required Modules</p>
              <p className="text-xs mb-1.5">Open your developer terminal and run the following pip setup:</p>
              <div className="bg-gray-950 text-emerald-400 font-mono p-2.5 rounded-lg text-xs relative select-all scrollbar-thin">
                pip install pyautogui
              </div>
            </div>

            <div>
              <p className="font-medium text-gray-800">3. Save Code to File</p>
              <p className="text-xs">Save the generated server code opposite to a file named <code className="bg-gray-100 px-1 py-0.5 rounded text-red-600 text-[11px] font-semibold">host_server.py</code>.</p>
            </div>

            <div className="bg-blue-50/50 p-3 rounded-lg border border-blue-100 text-xs">
              <span className="font-semibold text-blue-900 block mb-1">💡 Troubleshooting Firewalls:</span>
              If the Android app repeats "CONNECTION FAILED", add an exception in Windows Defender / OS Firewall for port <strong className="text-blue-800">8080</strong>, or change your network profile back from "Public" to "Private".
            </div>
          </div>
        </div>

        {/* Step 2: Android Layout & Build Prep */}
        <div className="bg-white border border-gray-100 rounded-xl p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold text-sm">2</span>
            <h3 className="font-semibold text-gray-900 text-base flex items-center gap-2">
              <Code2 className="w-4 h-4 text-emerald-600" />
              Setup Android Kotlin App
            </h3>
          </div>

          <div className="space-y-3 text-sm text-gray-600">
            <div>
              <p className="font-medium text-gray-800">1. Create a New Android Studio Project</p>
              <p className="text-xs">Select "Empty Views Activity" or "Empty Activity" template, choose <strong>Kotlin</strong> as language, and target SDK level 21+.</p>
            </div>

            <div>
              <p className="font-medium text-gray-800">2. Include Coroutines Libraries</p>
              <p className="text-xs mb-1.5">Add to App-level module <code className="bg-gray-100 text-gray-900 px-1 rounded text-xs select-all">build.gradle.kts</code> dependencies block:</p>
              <div className="bg-gray-950 text-emerald-400 font-mono p-2.5 rounded-lg text-xs relative select-all overflow-x-auto scrollbar-thin leading-relaxed">
                implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.7.3")
              </div>
            </div>

            <div>
              <p className="font-medium text-gray-800">3. Copy Client & Elements</p>
              <ul className="list-disc list-inside text-xs space-y-1 mt-1 pl-1">
                <li>Paste Manifest in path <code className="text-gray-900 font-mono bg-gray-50 px-1 rounded">app/src/main/AndroidManifest.xml</code></li>
                <li>Paste UI structure in path <code className="text-gray-900 font-mono bg-gray-50 px-1 rounded">app/src/main/res/layout/activity_main.xml</code></li>
                <li>Paste Main logic in class <code className="text-gray-900 font-mono bg-gray-50 px-1 rounded">app/src/main/java/com/remote/pccentre/MainActivity.kt</code></li>
              </ul>
            </div>
          </div>
        </div>

      </div>

      {/* Grid: Finding IP Assist */}
      <div className="bg-white border border-gray-100 rounded-xl p-5 shadow-xs">
        <h3 className="font-semibold text-gray-900 text-base mb-3 flex items-center gap-2">
          <HelpCircle className="w-4 h-5 text-indigo-600" />
          How do I locate my PC's Local IP address?
        </h3>
        <p className="text-sm text-gray-600 leading-relaxed mb-4">
          To connect, you have to find your PC's private IPv4 address. Run the appropriate command below inside your computer's terminal:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 space-y-2">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Windows Command Prompt</p>
            <div className="font-mono text-xs bg-gray-900 text-emerald-400 p-2.5 rounded-lg flex justify-between items-center select-all">
              <span>ipconfig</span>
            </div>
            <p className="text-xs text-gray-500">
              Look for the active connection (Ethernet or Wi-Fi) and copy the <strong>IPv4 Address</strong> (e.g., <code className="bg-gray-200 text-gray-800 px-1 rounded text-[11px]">192.168.1.105</code>).
            </p>
          </div>

          <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 space-y-2">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">macOS / Linux Terminal</p>
            <div className="font-mono text-xs bg-gray-900 text-emerald-400 p-2.5 rounded-lg flex justify-between items-center select-all">
              <span>ifconfig  | grep inet</span>
            </div>
            <p className="text-xs text-gray-500">
              Look under the interface (usually en0 or wlan0) for your private address starting with <code className="bg-gray-200 text-gray-800 px-1 rounded text-[11px]">192.168.x.x</code> or <code className="bg-gray-200 text-gray-800 px-1 rounded text-[11px]">10.x.x.x</code>.
            </p>
          </div>

        </div>
      </div>

      {/* Socket Pipeline Flowchart */}
      <div className="bg-slate-900 text-white rounded-xl p-5 border border-slate-800">
        <h4 className="font-semibold text-sm uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
          <Activity className="w-4 h-4 text-emerald-400" />
          Real-Time Data Pipeline Architecture
        </h4>
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-xs font-mono py-1">
          <div className="p-3 bg-slate-800/80 rounded-lg border border-slate-700 w-full md:w-auto text-center">
            <p className="text-[10px] text-slate-400">Android Client Touch Event</p>
            <p className="font-semibold text-emerald-400 mt-1">Delta MOUSE_MOVE:15,4\n</p>
          </div>
          <ArrowRight className="w-5 h-5 text-slate-500 hidden md:block" />
          <div className="p-3 bg-slate-800/80 rounded-lg border border-slate-700 w-full md:w-auto text-center">
            <p className="text-[10px] text-slate-400">Wi-Fi TCP Socket Segment</p>
            <p className="font-semibold text-blue-400 mt-1">Port 8080 (Non-blocking)</p>
          </div>
          <ArrowRight className="w-5 h-5 text-slate-500 hidden md:block" />
          <div className="p-3 bg-slate-800/80 rounded-lg border border-slate-700 w-full md:w-auto text-center">
            <p className="text-[10px] text-slate-400">Python pyAutoGUI Driver</p>
            <p className="font-semibold text-violet-400 mt-1">moveRel(15, 4)</p>
          </div>
        </div>
      </div>

    </div>
  );
}
