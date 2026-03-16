"use client"

import React, { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence, useDragControls } from "framer-motion"
import { HexColorPicker } from "react-colorful"
import { X, Type, Palette, ChevronDown, RotateCcw, Move, Download } from "lucide-react"
import { useStyles } from "@/context/StyleContext" // Zorg dat dit pad klopt naar je context bestand

const FONT_OPTIONS = [
  "Inter", "Roboto", "Roboto Condensed", "Jost", "Lexend", "Nunito", "Raleway", 
  "Oswald", "Sofia Sans Condensed", "Gabarito", "Work Sans", "Quicksand", 
  "Josefin Sans", "Maven Pro", "Rubik", "Exo 2", "Catamaran", "Comfortaa", 
  "Playfair Display", "Merriweather", "Crimson Pro", "Noto Serif", "Bitter", 
  "Josefin Slab", "Alegreya", "Cormorant", "Cormorant Garamond", "Barlow", "Syne"
]

const WEIGHT_MAP: Record<string, number> = { 
  "Thin": 100, "ExtraLight": 200, "Light": 300, "Regular": 400, 
  "Medium": 500, "SemiBold": 600, "Bold": 700, "ExtraBold": 800, "Black": 900 
}

const TAGS_TO_EDIT = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'li', 'button'];

interface SliderProps {
  label: string;
  tag: string;
  prop: string;
  min: number;
  max: number;
  step?: number;
  isUnit?: boolean;
}

export default function VisualEditor() {
  const { styles, setStyle, resetProp, resetAll } = useStyles();
  const [mounted, setMounted] = useState(false)
  const [showTypography, setShowTypography] = useState(false)
  const [showTheme, setShowTheme] = useState(false)
  const [expandedSection, setExpandedSection] = useState<string | null>("h1")
  
  const constraintsRef = useRef(null)
  const dragControlsTypo = useDragControls()
  const dragControlsTheme = useDragControls()

  useEffect(() => {
    setMounted(true)
  }, [])

  const updateStyleHandler = (tag: string, prop: string, value: string | number, isUnit = true) => {
    const varName = prop.startsWith('--') ? prop : `--${tag}-${prop}`
    let finalVal = isUnit ? `${value}px` : value
    
    if (prop === 'font') {
      finalVal = `"${value}"`
    }

    setStyle(varName, finalVal.toString())
  }

  const exportCSS = () => {
    const props = ['font', 'size', 'weight', 'align', 'transform', 'opacity', 'mt', 'mr', 'mb', 'ml', 'pt', 'pr', 'pb', 'pl', 'color', 'radius'];
    let cssString = ":root {\n";
    
    // Export van de tags
    TAGS_TO_EDIT.forEach(tag => {
      props.forEach(prop => {
        const varName = `--${tag}-${prop}`;
        if (styles[varName]) cssString += `  ${varName}: ${styles[varName]};\n`;
      });
    });

    // Export van de theme variabelen
    if (styles['--background']) cssString += `  --background: ${styles['--background']};\n`;
    if (styles['--editor-letter-spacing']) cssString += `  --editor-letter-spacing: ${styles['--editor-letter-spacing']};\n`;
    if (styles['--radius']) cssString += `  --radius: ${styles['--radius']};\n`;

    cssString += "}";
    navigator.clipboard.writeText(cssString);
    alert("CSS Variabelen gekopieerd naar klembord!");
  };

  if (!mounted) return null

  const ControlRow = ({ label, tag, prop, min, max, step = 1, isUnit = true }: SliderProps) => {
    const varName = prop.startsWith('--') ? prop : `--${tag}-${prop}`;
    const currentValue = styles[varName]?.toString().replace('px', '') || 0;

    return (
      <div className="flex items-center justify-between gap-4 py-1.5 group">
        <span className="text-[10px] font-bold text-gray-400 w-24 uppercase tracking-tighter">{label}</span>
        <div className="flex-1 flex items-center gap-3">
          <input 
            type="range" min={min} max={max} step={step}
            value={currentValue}
            className="flex-1 h-1 bg-blue-100 rounded-lg appearance-none cursor-pointer accent-blue-600 pointer-events-auto"
            onChange={(e) => updateStyleHandler(tag, prop, e.target.value, isUnit)}
          />
          <span className="text-[9px] text-gray-400 w-10 tabular-nums text-right font-medium">
              {isUnit ? `${currentValue}px` : currentValue}
          </span>
        </div>
        <button onClick={() => resetProp(varName)} className="text-[9px] font-black text-gray-200 hover:text-blue-600 transition-colors uppercase cursor-pointer">Reset</button>
      </div>
    )
  }

  const SelectRow = ({ label, tag, prop, options, isWeight = false }: any) => {
    const varName = `--${tag}-${prop}`;
    const rawValue = styles[varName] || "";
    const cleanValue = rawValue.toString().replace(/"/g, "").trim();

    return (
      <div className="flex items-center justify-between gap-4 py-2 border-b border-gray-50 last:border-0">
        <span className="text-[10px] font-bold text-gray-400 w-24 uppercase tracking-tighter">{label}</span>
        <select 
          value={isWeight ? (Object.keys(WEIGHT_MAP).find(key => WEIGHT_MAP[key].toString() === cleanValue) || "") : cleanValue}
          className="flex-1 bg-gray-50 border border-gray-100 rounded-lg p-1.5 text-[11px] font-bold outline-none pointer-events-auto cursor-pointer text-black"
          onChange={(e) => updateStyleHandler(tag, prop, isWeight ? WEIGHT_MAP[e.target.value] : e.target.value, false)}
        >
          <option value="">Ontwerp standaard...</option>
          {options.map((opt: string) => (
            <option key={opt} value={opt} style={prop === 'font' ? { fontFamily: opt } : {}}>{opt}</option>
          ))}
        </select>
        <button onClick={() => resetProp(varName)} className="text-[9px] font-black text-gray-200 hover:text-blue-600 uppercase cursor-pointer">Reset</button>
      </div>
    )
  }

  return (
    <div ref={constraintsRef} className="fixed inset-0 pointer-events-none z-[9999] p-8">
      
      <div className="absolute bottom-8 right-8 pointer-events-auto flex gap-3">
        <button onClick={resetAll} title="Volledige Reset" className="p-4 rounded-full shadow-2xl bg-white hover:bg-red-50 text-red-500 border border-red-50 transition-all cursor-pointer hover:scale-110 active:scale-95"><RotateCcw size={20} /></button>
        <button onClick={() => { setShowTypography(!showTypography); setShowTheme(false); }} className={`p-4 rounded-full shadow-2xl transition-all cursor-pointer hover:scale-110 active:scale-95 ${showTypography ? 'bg-blue-600 text-white' : 'bg-white text-black border border-gray-100'}`}><Type size={20} /></button>
        <button onClick={() => { setShowTheme(!showTheme); setShowTypography(false); }} className={`p-4 rounded-full shadow-2xl transition-all cursor-pointer hover:scale-110 active:scale-95 ${showTheme ? 'bg-blue-600 text-white' : 'bg-white text-black border border-gray-100'}`}><Palette size={20} /></button>
      </div>

      <AnimatePresence>
        {showTypography && (
          <motion.div 
            drag dragControls={dragControlsTypo} dragListener={false} dragConstraints={constraintsRef} dragMomentum={false}
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
            className="absolute left-10 top-10 w-[460px] bg-white rounded-[32px] shadow-2xl p-6 pointer-events-auto border border-gray-100 text-black max-h-[90vh] flex flex-col"
          >
            <div onPointerDown={(e: any) => dragControlsTypo.start(e)} className="flex justify-between items-center mb-4 border-b border-gray-50 pb-4 cursor-grab active:cursor-grabbing select-none text-black">
              <h2 className="text-xl font-black uppercase italic tracking-tighter">Typography</h2>
              <div className="flex gap-2">
                <Move size={18} className="text-blue-600" />
                <X className="cursor-pointer text-gray-300 hover:text-black" onClick={() => setShowTypography(false)} />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
              {TAGS_TO_EDIT.map((tag) => (
                <div key={tag} className="border-b border-gray-100 last:border-0">
                  <button onClick={() => setExpandedSection(expandedSection === tag ? null : tag)} className="flex justify-between items-center w-full py-3 text-[14px] font-black uppercase tracking-widest text-black hover:text-blue-600">
                    {tag} <ChevronDown className={`transition-transform ${expandedSection === tag ? "rotate-180 text-blue-600" : "text-gray-300"}`} size={16} />
                  </button>

                  <AnimatePresence>
                    {expandedSection === tag && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden pb-6 space-y-1">
                        <SelectRow label="Font Family" tag={tag} prop="font" options={FONT_OPTIONS} />
                        <SelectRow label="Text Align" tag={tag} prop="align" options={["left", "center", "right", "justify"]} />
                        <SelectRow label="Font Weight" tag={tag} prop="weight" options={Object.keys(WEIGHT_MAP)} isWeight={true} />
                        <SelectRow label="Text Transform" tag={tag} prop="transform" options={["none", "uppercase", "lowercase", "capitalize"]} />
                        
                        <div className="h-4" />
                        <ControlRow label="Size" tag={tag} prop="size" min={8} max={200} />
                        <ControlRow label="Opacity" tag={tag} prop="opacity" min={0} max={1} step={0.1} isUnit={false} />
                        
                        <div className="space-y-4 mt-4">
                            <div className="grid grid-cols-1 gap-2 bg-gray-50 p-4 rounded-2xl border border-gray-100">
                              <p className="text-[9px] font-black uppercase text-gray-400 mb-2 tracking-widest">Margins</p>
                              <ControlRow label="Margin Top" tag={tag} prop="mt" min={-50} max={150} />
                              <ControlRow label="Margin Right" tag={tag} prop="mr" min={-50} max={150} />
                              <ControlRow label="Margin Bottom" tag={tag} prop="mb" min={-50} max={150} />
                              <ControlRow label="Margin Left" tag={tag} prop="ml" min={-50} max={150} />
                            </div>
                            <div className="grid grid-cols-1 gap-2 bg-gray-50 p-4 rounded-2xl border border-gray-100">
                              <p className="text-[9px] font-black uppercase text-gray-400 mb-2 tracking-widest">Paddings</p>
                              <ControlRow label="Padding Top" tag={tag} prop="pt" min={0} max={100} />
                              <ControlRow label="Padding Right" tag={tag} prop="pr" min={0} max={100} />
                              <ControlRow label="Padding Bottom" tag={tag} prop="pb" min={0} max={100} />
                              <ControlRow label="Padding Left" tag={tag} prop="pl" min={0} max={100} />
                            </div>
                            <div className="space-y-2 pt-2">
                               <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Text Color</label>
                               <HexColorPicker 
                                  color={styles[`--${tag}-color`] || "#000000"} 
                                  className="!w-full !h-32 rounded-xl" 
                                  onChange={(color) => updateStyleHandler(tag, 'color', color, false)} 
                                />
                            </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
            
            <div className="mt-4 pt-4 border-t border-gray-50 flex justify-between items-center">
              <button onClick={exportCSS} className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-blue-600 hover:underline cursor-pointer">
                <Download size={14} /> Export CSS
              </button>
              <span className="text-[9px] text-gray-300 font-bold uppercase italic tracking-widest">Live Editor</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showTheme && (
          <motion.div 
            drag dragControls={dragControlsTheme} dragListener={false} dragConstraints={constraintsRef} dragMomentum={false}
            initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
            className="absolute right-10 top-10 w-[320px] bg-white rounded-[32px] shadow-2xl p-6 pointer-events-auto border border-gray-100 text-black flex flex-col"
          >
            <div onPointerDown={(e: any) => dragControlsTheme.start(e)} className="flex justify-between items-center mb-6 cursor-grab active:cursor-grabbing border-b border-gray-50 pb-4">
              <h2 className="text-xl font-black uppercase italic tracking-tighter text-black">Theme Engine</h2>
              <X size={18} className="text-gray-300 cursor-pointer hover:text-black" onClick={() => setShowTheme(false)} />
            </div>
            <div className="space-y-6">
               <div className="space-y-4">
                  <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Canvas Color</label>
                  <HexColorPicker 
                    color={styles['--background'] || "#ffffff"}
                    className="!w-full !h-32" 
                    onChange={(color) => updateStyleHandler('raw', '--background', color, false)} 
                  />
               </div>
               <div className="space-y-3 pt-4 border-t border-gray-50">
                  <ControlRow label="Letter Spacing" tag="raw" prop="--editor-letter-spacing" min={-2} max={10} step={0.5} />
                  <ControlRow label="Radius" tag="raw" prop="--radius" min={0} max={40} />
               </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}