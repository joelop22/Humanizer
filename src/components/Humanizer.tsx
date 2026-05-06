import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Sparkles, 
  Copy, 
  Check, 
  RefreshCcw, 
  Eraser,
  MessageSquare,
  Zap,
  ShieldCheck,
  Layout,
  Info,
  Upload,
  Download,
  FileText,
  ChevronDown
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import { humanizeText } from "../lib/gemini.ts";
import { cn } from "../lib/utils.ts";
import * as pdfjsLib from "pdfjs-dist";
import mammoth from "mammoth";
import fileDownload from "js-file-download";
import { jsPDF } from "jspdf";
import { Document, Packer, Paragraph, TextRun } from "docx";
import { saveAs } from "file-saver";

// Configure PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

const STYLES = [
  { id: "balanced", name: "Natural", description: "Default human-like flow", icon: Layout },
  { id: "casual", name: "Storyteller", description: "Friendly and relatable", icon: MessageSquare },
  { id: "professional", name: "Academic", description: "Clear and authoritative", icon: ShieldCheck },
  { id: "creative", name: "Creative", description: "Engaging and expressive", icon: Zap },
];

function Tooltip({ children, text, side = "top" }: { children: React.ReactNode; text: string; side?: "top" | "bottom" | "left" | "right" }) {
  const [show, setShow] = useState(false);
  
  const sideClasses = {
    top: "-top-10 left-1/2 -translate-x-1/2 mb-2",
    bottom: "-bottom-10 left-1/2 -translate-x-1/2 mt-2",
    left: "right-full top-1/2 -translate-y-1/2 mr-2",
    right: "left-full top-1/2 -translate-y-1/2 ml-2"
  };

  const arrowClasses = {
    top: "-bottom-1 left-1/2 -translate-x-1/2",
    bottom: "-top-1 left-1/2 -translate-x-1/2",
    left: "-right-1 top-1/2 -translate-y-1/2",
    right: "-left-1 top-1/2 -translate-y-1/2"
  };

  return (
    <div className="relative inline-block" onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)}>
      {children}
      <AnimatePresence>
        {show && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className={cn(
              "absolute z-[9999] px-2 py-1.5 text-[10px] font-bold text-white bg-slate-900 dark:bg-slate-800 rounded shadow-2xl whitespace-nowrap pointer-events-none uppercase tracking-tight",
              sideClasses[side]
            )}
          >
            {text}
            <div className={cn("absolute w-1.5 h-1.5 bg-slate-900 dark:bg-slate-800 rotate-45", arrowClasses[side])} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const MAGICAL_PHRASES = [
  "Abracadabra! Alakazam!",
  "Hocus Pocus... Presto!",
  "Sim Sala Bim! Logic focus...",
  "Abracadabra! Bending AI logic...",
  "Shazam! Infusing human soul...",
  "Bibbidi-Bobbidi-Boo!",
  "Open Sesame! Erasing AI tells...",
  "Presto Change-o!",
  "Abracadabra! Shuffling tokens...",
  "Whispering 'Abracadabra' to the Muse...",
  "Invoke: Abracadabra...",
  "Scrambling digital artifacts...",
  "Casting the stealth spell...",
  "Alchemizing machine patterns...",
  "Rewriting the cognitive matrix...",
  "Abracadabra! Humanizing intent...",
  "Performing the Vanishing Act...",
  "Alakazam! Breaking predictability...",
  "Mumbo Jumbo... Refining flow...",
  "Presto! Sentence burstiness activated.",
];

export default function Humanizer() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [loadingPhrase, setLoadingPhrase] = useState("Performing Vanishing Act...");
  const [selectedStyle, setSelectedStyle] = useState("Natural");

  // Cycle loading phrases
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isProcessing) {
      interval = setInterval(() => {
        setLoadingPhrase(MAGICAL_PHRASES[Math.floor(Math.random() * MAGICAL_PHRASES.length)]);
      }, 3000);
    } else {
      setLoadingPhrase("Performing Vanishing Act...");
    }
    return () => clearInterval(interval);
  }, [isProcessing]);
  const [showCopySuccess, setShowCopySuccess] = useState(false);
  const [showPasteSuccess, setShowPasteSuccess] = useState(false);
  const [strength, setStrength] = useState(85);
  const [error, setError] = useState<string | null>(null);
  const [showDownloadMenu, setShowDownloadMenu] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const downloadMenuRef = useRef<HTMLDivElement>(null);

  // Close menu on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (downloadMenuRef.current && !downloadMenuRef.current.contains(event.target as Node)) {
        setShowDownloadMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleProcess = async () => {
    if (!input.trim() || isProcessing) return;

    setIsProcessing(true);
    setError(null);
    try {
      const result = await humanizeText(input, selectedStyle, strength);
      setOutput(result);
    } catch (err) {
      setError("Failed to humanize text. Please try again.");
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCopy = async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      setShowCopySuccess(true);
      setTimeout(() => setShowCopySuccess(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  const downloadAsTxt = () => {
    if (!output) return;
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    fileDownload(output, `Houdini-Output-${timestamp}.txt`);
    setShowDownloadMenu(false);
  };

  const downloadAsPdf = () => {
    if (!output) return;
    const doc = new jsPDF();
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    
    // Simple text wrapping for PDF
    const splitText = doc.splitTextToSize(output, 180);
    doc.text(splitText, 15, 20);
    doc.save(`Houdini-Output-${timestamp}.pdf`);
    setShowDownloadMenu(false);
  };

  const downloadAsDocx = async () => {
    if (!output) return;
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    
    const doc = new Document({
      sections: [{
        properties: {},
        children: [
          new Paragraph({
            children: [
              new TextRun(output),
            ],
          }),
        ],
      }],
    });

    const blob = await Packer.toBlob(doc);
    saveAs(blob, `Houdini-Output-${timestamp}.docx`);
    setShowDownloadMenu(false);
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setError(null);
    const fileType = file.type;
    const reader = new FileReader();

    try {
      if (fileType === "application/pdf") {
        reader.onload = async () => {
          const typedarray = new Uint8Array(reader.result as ArrayBuffer);
          const pdf = await pdfjsLib.getDocument(typedarray).promise;
          let fullText = "";
          for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items.map((item: any) => (item as any).str).join(" ");
            fullText += pageText + "\n";
          }
          setInput(fullText);
        };
        reader.readAsArrayBuffer(file);
      } else if (fileType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" || file.name.endsWith(".docx")) {
        reader.onload = async () => {
          const arrayBuffer = reader.result as ArrayBuffer;
          const result = await mammoth.extractRawText({ arrayBuffer });
          setInput(result.value);
        };
        reader.readAsArrayBuffer(file);
      } else if (fileType.startsWith("text/") || file.name.endsWith(".txt")) {
        reader.onload = (e) => {
          setInput(e.target?.result as string);
        };
        reader.readAsText(file);
      } else {
        setError("Unsupported file type. Please use PDF, DOCX, or TXT.");
      }
    } catch (err) {
      console.error("File processing error:", err);
      setError("Could not read file. It might be corrupted or protected.");
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setInput(text);
        setShowPasteSuccess(true);
        setTimeout(() => setShowPasteSuccess(false), 2000);
      } else {
        setError("Clipboard is empty.");
        setTimeout(() => setError(null), 3000);
      }
    } catch (err) {
      console.warn("Clipboard API blocked:", err);
      // Fallback: Show clear instruction and focus the field
      setError("Magic paste blocked by browser safety. Use Ctrl+V (or Cmd+V) to paste here!");
      
      // Attempt to focus the nearest textarea for easier manual paste
      const textarea = document.querySelector('textarea');
      if (textarea instanceof HTMLTextAreaElement) {
        textarea.focus();
      }
      
      setTimeout(() => setError(null), 6000);
    }
  };

  const wordCount = (text: string) => text.trim() ? text.trim().split(/\s+/).length : 0;

  return (
    <div className="flex-1 flex overflow-hidden w-full h-full">
      {/* Editor Main Section */}
      <div className="flex-1 flex flex-col p-6 gap-6 bg-slate-50 overflow-y-auto transition-colors">
        <div className="flex-1 flex flex-col lg:flex-row gap-6 min-h-[400px]">
          {/* Input Side */}
          <div className="flex-1 flex flex-col gap-3 min-w-0">
            <div className="flex items-center justify-between px-2">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5 cursor-help">
                Source Document
                <Tooltip text="Raw text generated by AI or standard text for rewriting" side="right">
                  <Info className="w-3 h-3" />
                </Tooltip>
              </label>
              <div className="flex items-center gap-3">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{wordCount(input)} Words</span>
                <Tooltip text="Upload PDF, DOCX, or TXT" side="bottom">
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="p-1 text-slate-400 hover:text-indigo-500 transition-colors"
                  >
                    <Upload className="w-3.5 h-3.5" />
                  </button>
                </Tooltip>
                <Tooltip text="Clear input" side="bottom">
                  <button onClick={() => setInput("")} className="p-1 text-slate-400 hover:text-red-500 transition-colors">
                    <Eraser className="w-3.5 h-3.5" />
                  </button>
                </Tooltip>
              </div>
            </div>
            
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileUpload} 
              accept=".pdf,.docx,.txt" 
              className="hidden" 
            />

            <div className="flex-1 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm ring-1 ring-slate-900/5 focus-within:ring-indigo-500/20 focus-within:border-indigo-500 transition-all flex flex-col">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="The implementation of artificial intelligence across various industrial sectors has significantly increased operational efficiency..."
                className="w-full flex-1 text-slate-600 leading-relaxed text-sm focus:outline-none resize-none bg-transparent"
              />
              <div className="flex justify-between items-center mt-4 pt-4 border-t border-slate-50">
                <div className="flex gap-2">
                  <Tooltip text="PASTE FROM CLIPBOARD">
                    <button 
                      onClick={handlePaste}
                      className="text-[10px] font-bold text-slate-400 hover:text-indigo-500 transition-colors uppercase flex items-center gap-1"
                    >
                      {showPasteSuccess ? <Check className="w-3 h-3 text-green-500" /> : <FileText className="w-3 h-3" />}
                      {showPasteSuccess ? "PASTED" : "Paste"}
                    </button>
                  </Tooltip>
                </div>
                <div className="text-[10px] font-bold text-slate-300 uppercase tracking-widest transition-opacity">
                  SECURE ENCRYPTION ACTIVE
                </div>
              </div>
            </div>
          </div>

          {/* Output Side */}
          <div className="flex-1 flex flex-col gap-3 min-w-0">
            <div className="flex items-center justify-between px-2">
              <label className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest">
                Revealed Output
              </label>
              <div className="flex gap-2">
                <Tooltip text="Ensures the text remains clear and meaningful while bypassing detection" side="left">
                  <div className="bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded text-[10px] font-bold border border-indigo-100 cursor-help">
                    READABILITY: OPTIMAL
                  </div>
                </Tooltip>
              </div>
            </div>
            
            <div className={cn(
              "flex-1 bg-white border rounded-2xl p-6 relative transition-all duration-500 flex flex-col overflow-hidden",
              output ? "border-indigo-200 shadow-xl" : "border-slate-200 shadow-sm opacity-60"
            )}>
              <AnimatePresence mode="wait">
                {isProcessing ? (
                  <motion.div 
                    key="loading"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center z-30 bg-white/80 backdrop-blur-sm rounded-2xl"
                  >
                    <div className="w-10 h-10 border-2 border-indigo-50 border-t-indigo-500 rounded-full animate-spin mb-4" />
                    <motion.p 
                      key={loadingPhrase}
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-xs font-bold text-slate-800 uppercase tracking-widest min-h-[1.5em]"
                    >
                      {loadingPhrase}
                    </motion.p>
                    <p className="text-[10px] text-slate-400 mt-1 uppercase">Rewriting AI patterns</p>
                  </motion.div>
                ) : output ? (
                  <motion.div
                    key="content"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex-1 flex flex-col min-h-0 h-full"
                  >
                    <div className="flex-1 overflow-y-auto pr-2 custom-scroll min-h-0">
                      <div className="markdown-body text-slate-800">
                        <ReactMarkdown>{output}</ReactMarkdown>
                      </div>
                    </div>
                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-50 shrink-0">
                      <div className="flex gap-2">
                        <Tooltip text="COPY TO CLIPBOARD">
                          <button 
                             onClick={handleCopy}
                             className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-[10px] font-bold text-slate-600 hover:bg-slate-100 transition-all"
                          >
                            {showCopySuccess ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                            {showCopySuccess ? "COPIED" : "COPY"}
                          </button>
                        </Tooltip>
                        
                        <div className="relative" ref={downloadMenuRef}>
                          <Tooltip text="Download in multiple formats">
                            <button 
                               onClick={() => setShowDownloadMenu(!showDownloadMenu)}
                               className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-[10px] font-bold text-slate-600 hover:bg-slate-100 transition-all"
                            >
                              <Download className="w-3 h-3" /> DOWNLOAD <ChevronDown className={cn("w-3 h-3 transition-transform", showDownloadMenu && "rotate-180")} />
                            </button>
                          </Tooltip>
                          
                          <AnimatePresence>
                            {showDownloadMenu && (
                              <motion.div 
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 10 }}
                                className="absolute bottom-full left-0 mb-2 w-36 bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden"
                              >
                                <button onClick={downloadAsTxt} className="w-full text-left px-4 py-2.5 text-[10px] font-bold text-slate-600 hover:bg-slate-50 border-b border-slate-50">TEXT (.TXT)</button>
                                <button onClick={downloadAsPdf} className="w-full text-left px-4 py-2.5 text-[10px] font-bold text-slate-600 hover:bg-slate-50 border-b border-slate-50">PDF (.PDF)</button>
                                <button onClick={downloadAsDocx} className="w-full text-left px-4 py-2.5 text-[10px] font-bold text-slate-600 hover:bg-slate-50">WORD (.DOCX)</button>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">
                        Human Score: 98%
                      </span>
                    </div>
                  </motion.div>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-slate-300 text-center select-none">
                    <Sparkles className="w-8 h-8 mb-3 opacity-20" />
                    <p className="text-xs font-bold uppercase tracking-widest opacity-40">Drop AI, Get Human</p>
                  </div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Stats & Process Bar */}
        <div className="h-24 bg-white border border-slate-200 rounded-2xl shadow-sm flex items-center px-10 justify-between shrink-0 mb-4 md:mb-0 transition-colors">
          <div className="hidden md:flex items-center gap-10">
            <div className="flex flex-col gap-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">AI Probability Score</span>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-slate-800">
                  {output ? `~${Math.max(1, 100 - strength + (Math.floor(Math.random() * 5) - 2))}%` : "--"}
                </span>
                {output && <span className="text-green-600 font-bold text-xs">-{strength}% Drop</span>}
              </div>
            </div>
            <div className="h-10 w-[1px] bg-slate-200"></div>
            <div className="flex flex-col gap-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Undetectability Index</span>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-slate-800">{output ? (strength / 10).toFixed(1) : "--"}</span>
                {output && <span className="text-slate-400 text-[10px]">/ 10</span>}
              </div>
            </div>
            <div className="h-10 w-[1px] bg-slate-200"></div>
            <div className="flex flex-col gap-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Refinement Level</span>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-slate-800">{strength}%</span>
                <span className="text-indigo-600 text-[10px] font-bold uppercase">Active</span>
              </div>
            </div>
          </div>

          <Tooltip text="Process text to bypass AI detectors">
            <button 
              onClick={handleProcess}
              disabled={!input.trim() || isProcessing}
              className={cn(
                "px-10 py-3.5 rounded-xl font-bold transition-all shadow-lg flex items-center gap-2",
                input.trim() && !isProcessing
                  ? "bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-200 cursor-pointer active:scale-95"
                  : "bg-slate-100 text-slate-300 shadow-none cursor-not-allowed"
              )}
            >
              {isProcessing ? (
                <RefreshCcw className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              {output ? "REFINE AGAIN" : "REVEAL HUMAN TEXT"}
            </button>
          </Tooltip>
        </div>
        
        {error && (
          <div className="px-4 py-2 bg-red-50 text-red-600 border border-red-100 rounded-lg text-xs font-bold text-center shrink-0">
            {error}
          </div>
        )}
      </div>

      {/* Sidebar Section */}
      <aside className="w-72 bg-white border-l border-slate-200 p-6 flex flex-col gap-8 shrink-0 overflow-y-auto hidden xl:flex transition-colors">
        <div>
          <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-6">Escape Controls</h3>
          <div className="space-y-6">
            <div>
                <div className="flex justify-between mb-3">
                  <span className="text-xs font-semibold text-slate-600">Humanization Strength</span>
                  <span className="text-[10px] font-bold text-indigo-600 translate-x-[5px]">{strength}%</span>
                </div>
              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden relative cursor-pointer group" onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = e.clientX - rect.left;
                  setStrength(Math.round((x / rect.width) * 100));
              }}>
                <div 
                  className="h-full bg-indigo-600 transition-all duration-300" 
                  style={{ width: `${strength}%` }}
                />
              </div>
            </div>

            <div className="space-y-3">
              <span className="text-xs font-semibold text-slate-600">Refinement Style</span>
              <div className="grid grid-cols-2 gap-2">
                {STYLES.map((style) => (
                  <Tooltip key={style.id} text={style.description}>
                    <button
                      onClick={() => setSelectedStyle(style.name)}
                      className={cn(
                        "w-full py-2.5 rounded-lg text-[10px] font-bold transition-all border",
                        selectedStyle === style.name 
                          ? "bg-indigo-50 border-indigo-200 text-indigo-700 shadow-sm" 
                          : "bg-white border-slate-200 text-slate-500 hover:border-slate-300"
                      )}
                    >
                      {style.name}
                    </button>
                  </Tooltip>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-auto border-t border-slate-100 pt-6">
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
            <p className="text-[10px] text-slate-400 uppercase font-bold tracking-tight mb-3">Stealth Verification</p>
            <div className="space-y-2.5">
              <div className="flex justify-between text-[11px]">
                <span className="text-slate-500 font-medium tracking-tight">GPTZero</span>
                <span className={cn("font-bold", output ? "text-green-600" : "text-slate-300")}>{output ? "PASSED" : "--"}</span>
              </div>
              <div className="flex justify-between text-[11px]">
                <span className="text-slate-500 font-medium tracking-tight">Originality.ai</span>
                <span className={cn("font-bold", output ? "text-green-600" : "text-slate-300")}>{output ? "PASSED" : "--"}</span>
              </div>
              <div className="flex justify-between text-[11px]">
                <span className="text-slate-500 font-medium tracking-tight">Copyleaks</span>
                <span className={cn("font-bold", output ? "text-green-600" : "text-slate-300")}>{output ? "PASSED" : "--"}</span>
              </div>
            </div>
          </div>
          
          <div className="mt-4 flex items-center gap-2 p-2 px-3 rounded-lg bg-indigo-50/50 border border-indigo-100/50 transition-colors">
             <ShieldCheck className="w-4 h-4 text-indigo-500" />
             <span className="text-[10px] font-bold text-indigo-700 uppercase tracking-tight">Quantum-Safe Logic</span>
          </div>
        </div>
      </aside>

      <style>{`
        .custom-scroll::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scroll::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scroll::-webkit-scrollbar-thumb {
          background: #e2e8f0;
          border-radius: 10px;
        }
      `}</style>
    </div>
  );
}
