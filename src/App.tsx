/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { 
  Laptop, 
  Settings2, 
  Compass, 
  Terminal, 
  HelpCircle, 
  Globe, 
  Info, 
  Layers, 
  Activity,
  Heart,
  ChevronRight,
  Wifi
} from "lucide-react";
import TouchpadSimulator from "./components/TouchpadSimulator";
import CodeViewer from "./components/CodeViewer";
import Instructions from "./components/Instructions";

export default function App() {
  // Shared parameter states connecting Simulator & Code Hub
  const [ipAddress, setIpAddress] = useState("192.168.1.100");
  const [port, setPort] = useState(8080);
  const [sensorSensitivity, setSensorSensitivity] = useState(1.5);

  // App Level navigation tab state
  const [activeTab, setActiveTab] = useState<"simulator" | "code" | "guide">("simulator");

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 selection:bg-blue-100 flex flex-col font-sans">
      
      {/* Top Main Navigation Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100 px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          
          {/* Logo & Subtext */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-md shadow-blue-500/10">
              <Laptop className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-gray-900 tracking-tight text-lg">Wi-Fi PC Remote</h1>
                <span className="text-[10px] bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full font-bold border border-blue-100">socket-v1</span>
              </div>
              <p className="text-xs text-gray-500">Local socket programming companion & code generator</p>
            </div>
          </div>

          {/* Quick Stats/Links bar */}
          <div className="flex items-center gap-3">
            <div className="bg-slate-100 text-slate-700 text-xs px-3 py-1.5 rounded-lg flex items-center gap-1.5 font-medium border border-slate-200">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
              <span>Network Protocol: <strong>TCP/IP Sockets</strong></span>
            </div>
          </div>

        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        
        {/* Banner Hero introducing the solution */}
        <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-indigo-800 text-white rounded-3xl p-6 md:p-8 shadow-xl relative overflow-hidden">
          
          {/* Background decoration */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-white/5 rounded-full blur-3xl -mr-20 -mt-20"></div>
          
          <div className="max-w-3xl relative z-10 space-y-2 md:space-y-3">
            <span className="text-[10px] md:text-xs uppercase bg-white/10 text-blue-200 px-3 py-1 rounded-full tracking-wider font-bold">
              Complete Full-stack Guideline
            </span>
            <h2 className="text-2xl md:text-3.5xl font-extrabold tracking-tight leading-tight">
              Control your Computer using Android Socket Programming
            </h2>
            <p className="text-xs md:text-sm text-blue-100/90 leading-relaxed font-normal">
              Bridge your hardware seamlessly over local Wi-Fi. We provide compile-ready <strong>Android Kotlin (Coroutine-based)</strong> client software mapping touchpad gestures to a <strong>Python PyAutoGUI host daemon</strong> on your computer. Try the interactive simulator below to learn the protocol, then download the source files to run!
            </p>
          </div>
        </div>

        {/* Dashboard Panels Routing and Tabs bar */}
        <div className="bg-white border border-gray-100 rounded-2xl p-3 shadow-xs">
          
          <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 p-1">
            
            {/* Visual Custom Navigation Buttons */}
            <div className="flex flex-wrap p-1 bg-gray-100 rounded-xl gap-1">
              
              <button
                onClick={() => setActiveTab("simulator")}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  activeTab === "simulator"
                    ? "bg-white text-blue-600 shadow-sm font-bold"
                    : "text-gray-600 hover:text-gray-900 hover:bg-white/50"
                }`}
              >
                <Compass className="w-4 h-4" />
                <span>1. Local Playground Simulator</span>
              </button>

              <button
                onClick={() => setActiveTab("code")}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  activeTab === "code"
                    ? "bg-white text-blue-600 shadow-sm font-bold"
                    : "text-gray-600 hover:text-gray-900 hover:bg-white/50"
                }`}
              >
                <Terminal className="w-4 h-4" />
                <span>2. Parameterized Code Hub</span>
              </button>

              <button
                onClick={() => setActiveTab("guide")}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  activeTab === "guide"
                    ? "bg-white text-blue-600 shadow-sm font-bold"
                    : "text-gray-600 hover:text-gray-900 hover:bg-white/50"
                }`}
              >
                <HelpCircle className="w-4 h-4" />
                <span>3. Setup & Firewall Guide</span>
              </button>

            </div>

            {/* Config summary overview */}
            <div className="bg-blue-50/50 border border-blue-100/60 rounded-xl px-4 py-2 text-xs flex items-center justify-between sm:justify-start gap-4">
              <span className="text-blue-800 font-medium font-mono">
                📟 Target Socket IP: <strong className="text-blue-900 font-bold">{ipAddress}:{port}</strong>
              </span>
              <div className="h-4 w-px bg-blue-200 hidden sm:block"></div>
              <span className="text-[11px] font-medium text-slate-500 hidden md:inline">
                Gain: {sensorSensitivity}x
              </span>
            </div>

          </div>
        </div>

        {/* Content Views */}
        <div className="min-h-[400px]">
          
          {activeTab === "simulator" && (
            <div className="space-y-6">
              
              {/* Simulator info panel */}
              <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                  <div>
                    <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
                      <Activity className="w-5 h-5 text-blue-600" />
                      Virtual Wi-Fi Playground & Network Packet Monitor
                    </h3>
                    <p className="text-xs text-gray-500">
                      Test relative delta touchpad tracking, media key press, and watch how the Python host processes TCP packets.
                    </p>
                  </div>
                </div>

                {/* Simulated environment */}
                <TouchpadSimulator 
                  ipAddress={ipAddress} 
                  setIpAddress={setIpAddress} 
                  port={port} 
                  setPort={setPort} 
                  sensorSensitivity={sensorSensitivity} 
                  setSensorSensitivity={setSensorSensitivity} 
                />
              </div>

            </div>
          )}

          {activeTab === "code" && (
            <div className="space-y-6">
              
              <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-xs space-y-2">
                <h3 className="font-bold text-gray-900 text-base">Compile-Ready Source Files Generator</h3>
                <p className="text-xs text-gray-500 leading-relaxed">
                  These source codes have been custom generated with IP <strong>{ipAddress}</strong>, Port <strong>{port}</strong>, and touchpad sensitivity gain <strong>{sensorSensitivity.toFixed(1)}f</strong>. Select tabs to copy or download files.
                </p>
              </div>

              <CodeViewer 
                params={{
                  pcIp: ipAddress,
                  port: port,
                  sensitivity: sensorSensitivity
                }} 
              />
            </div>
          )}

          {activeTab === "guide" && (
            <Instructions />
          )}

        </div>

      </main>

      {/* Styled Footer */}
      <footer className="mt-auto bg-white border-t border-gray-100 py-6 text-center text-xs text-slate-400 font-medium">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p>© 2026 Wi-Fi PC Remote System. Designed with pure local network architecture.</p>
          <div className="flex items-center gap-1 text-slate-400">
            <span>Made as a complete Developer Reference Guide</span>
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
          </div>
        </div>
      </footer>

    </div>
  );
}
