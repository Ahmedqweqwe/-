import { useState } from "react";
import { Copy, Check, Terminal, Code2, Layers, ShieldCheck, Download } from "lucide-react";
import { 
  TemplateParams, 
  getPythonServerCode, 
  getKotlinClientCode, 
  getAndroidManifest, 
  getAndroidLayoutXml 
} from "./CodeTemplates";

interface CodeViewerProps {
  params: TemplateParams;
}

type TabType = 'python' | 'kotlin' | 'xml_layout' | 'xml_manifest';

export default function CodeViewer({ params }: CodeViewerProps) {
  const [activeTab, setActiveTab] = useState<TabType>('python');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const rawPython = getPythonServerCode(params);
  const rawKotlin = getKotlinClientCode(params);
  const rawLayout = getAndroidLayoutXml();
  const rawManifest = getAndroidManifest();

  const getCodeContent = () => {
    switch (activeTab) {
      case 'python': return { code: rawPython, filename: 'host_server.py', language: 'python' };
      case 'kotlin': return { code: rawKotlin, filename: 'MainActivity.kt', language: 'kotlin' };
      case 'xml_layout': return { code: rawLayout, filename: 'activity_main.xml', language: 'xml' };
      case 'xml_manifest': return { code: rawManifest, filename: 'AndroidManifest.xml', language: 'xml' };
    }
  };

  const activeContent = getCodeContent();

  const handleCopyCode = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const handleDownloadFile = (filename: string, text: string) => {
    const element = document.createElement("a");
    const file = new Blob([text], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = filename;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const tabs: { id: TabType; label: string; icon: any }[] = [
    { id: 'python', label: '1. PC Python Host', icon: Terminal },
    { id: 'kotlin', label: '2. Kotlin Controller', icon: Code2 },
    { id: 'xml_layout', label: '3. XML Screen Layout', icon: Layers },
    { id: 'xml_manifest', label: '4. Android Network Manifest', icon: ShieldCheck },
  ];

  return (
    <div className="bg-slate-900 text-slate-100 rounded-2xl overflow-hidden border border-slate-800 shadow-xl">
      
      {/* Header Tabs */}
      <div className="flex overflow-x-auto bg-slate-950/80 border-b border-slate-800/80 scrollbar-none">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-5 py-4 text-xs font-semibold whitespace-nowrap transition-all border-b-2 outline-none cursor-pointer ${
                isActive 
                  ? 'border-blue-500 text-blue-400 bg-slate-900 font-bold' 
                  : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/40'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-blue-400' : 'text-slate-500'}`} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Code Controls bar */}
      <div className="px-5 py-3.5 bg-slate-900 border-b border-slate-800 flex flex-wrap justify-between items-center gap-3">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="font-mono text-xs text-slate-300 font-medium">
            📂 {activeContent.filename}
          </span>
          {activeTab === 'python' && (
            <span className="text-[10px] bg-blue-950 text-blue-300 px-2 py-0.5 rounded-full border border-blue-900/50">
              Parametric Generated
            </span>
          )}
          {activeTab === 'kotlin' && (
            <span className="text-[10px] bg-indigo-950 text-indigo-300 px-2 py-0.5 rounded-full border border-indigo-900/50">
              Coroutines Configured
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Download Button */}
          <button
            onClick={() => handleDownloadFile(activeContent.filename, activeContent.code)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-300 hover:text-white bg-slate-800 rounded-lg hover:bg-slate-700 transition cursor-pointer"
            title="Download code source file"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download</span>
          </button>

          {/* Copy Button */}
          <button
            onClick={() => handleCopyCode(activeContent.code, activeTab)}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs rounded-lg font-medium transition cursor-pointer ${
              copiedKey === activeTab
                ? 'bg-emerald-600/90 text-white'
                : 'bg-blue-600 hover:bg-blue-500 text-white'
            }`}
          >
            {copiedKey === activeTab ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Code</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Code Block area with Custom line numbering inside scroll */}
      <div className="relative">
        <pre className="p-5 overflow-auto text-xs font-mono leading-relaxed bg-slate-950/70 max-h-[520px] scrollbar-thin scrollbar-track-slate-900 scrollbar-thumb-slate-800 text-emerald-400 select-text selection:bg-slate-800">
          <code>{activeContent.code}</code>
        </pre>
      </div>

      {/* Dynamic parameters feedback footer */}
      <div className="px-5 py-3 bg-slate-950 text-[11px] text-slate-500 flex justify-between items-center border-t border-slate-800/60 font-mono">
        <span>Sensitivity: {params.sensitivity.toFixed(1)}x</span>
        <span>Target: Socket TCP://{params.pcIp}:{params.port}</span>
      </div>

    </div>
  );
}
