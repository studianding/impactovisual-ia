/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, ChangeEvent, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Camera, 
  Image as ImageIcon, 
  Sun, 
  Moon,
  Maximize, 
  Zap, 
  Upload, 
  Download, 
  RefreshCw, 
  Trash2,
  Sparkles,
  Layers,
  ChevronRight,
  Info,
  Eye,
  ChevronDown,
  ChevronUp,
  ZoomIn,
  MoveHorizontal,
  Box,
  Check,
  Edit3,
  Send,
  X,
  Crown,
  ShieldCheck,
  Leaf,
  Cpu,
  History,
  Target,
  Aperture,
  Film,
  Component,
  Cloud,
  Users,
  Home
} from 'lucide-react';
import { 
  ASPECT_RATIOS, 
  LIGHTING_STYLES, 
  PERSPECTIVES, 
  MARKETING_VIBES,
  PHOTO_STYLES,
  DECOR_STYLES,
  AspectRatio 
} from './constants';
import { generateRefinedPrompt, generateNanoBananaImage, refineGeneratedImage, identifyProduct } from './services/gemini';
import { OnboardingTour } from './components/Tour';

export default function App() {
  const [productImage, setProductImage] = useState<string | null>(null);
  const [styleImage, setStyleImage] = useState<string | null>(null);
  const [ratio, setRatio] = useState<AspectRatio>('1:1');
  const [lighting, setLighting] = useState(LIGHTING_STYLES[0].id);
  const [perspective, setPerspective] = useState(PERSPECTIVES[0].id);
  const [marketingVibe, setMarketingVibe] = useState(MARKETING_VIBES[0].id);
  const [photoStyle, setPhotoStyle] = useState(PHOTO_STYLES[0].id);
  const [decorStyle, setDecorStyle] = useState(DECOR_STYLES[0].id);
  const [includeModels, setIncludeModels] = useState(false);
  const [detailedPrompt, setDetailedPrompt] = useState('');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isGeneratingPrompt, setIsGeneratingPrompt] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [isPerspectiveOpen, setIsPerspectiveOpen] = useState(false);
  const [isVibeOpen, setIsVibeOpen] = useState(false);
  const [isStyleOpen, setIsStyleOpen] = useState(false);
  const [isDecorOpen, setIsDecorOpen] = useState(false);
  const [isRefining, setIsRefining] = useState(false);
  const [editInstructions, setEditInstructions] = useState('');
  const [isEditMode, setIsEditMode] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showLightbox, setShowLightbox] = useState(false);
  const [productName, setProductName] = useState('producto');
  const [isDarkMode, setIsDarkMode] = useState(true);

  useEffect(() => {
    document.body.className = isDarkMode ? 'theme-dark' : 'theme-light';
  }, [isDarkMode]);

  const productInputRef = useRef<HTMLInputElement>(null);
  const styleInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>, type: 'product' | 'style') => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = reader.result as string;
      if (type === 'product') {
        setProductImage(base64);
        const name = await identifyProduct(base64);
        setProductName(name);
      } else {
        setStyleImage(base64);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleGeneratePrompt = async () => {
    if (!productImage) return;
    
    setIsGeneratingPrompt(true);
    setError(null);
    try {
      const selectedLighting = LIGHTING_STYLES.find(l => l.id === lighting)?.label || lighting;
      const selectedPerspective = PERSPECTIVES.find(p => p.id === perspective)?.label || perspective;
      const selectedVibe = MARKETING_VIBES.find(v => v.id === marketingVibe)?.label || marketingVibe;
      const selectedStyle = PHOTO_STYLES.find(s => s.id === photoStyle)?.label || photoStyle;
      const selectedDecor = DECOR_STYLES.find(d => d.id === decorStyle)?.label || decorStyle;
      
      const prompt = await generateRefinedPrompt(
        productImage,
        styleImage,
        ratio,
        selectedLighting,
        selectedPerspective,
        selectedVibe,
        selectedStyle,
        selectedDecor,
        includeModels
      );
      setDetailedPrompt(prompt);
    } catch (err) {
      setError('Error al generar el prompt. Inténtalo de nuevo.');
      console.error(err);
    } finally {
      setIsGeneratingPrompt(false);
    }
  };

  const handleGenerateImage = async () => {
    if (!detailedPrompt || !productImage) return;

    setIsGeneratingImage(true);
    setError(null);
    try {
      const img = await generateNanoBananaImage(detailedPrompt, ratio, productImage);
      if (img) {
        setGeneratedImage(img);
      } else {
        setError('No se pudo generar la imagen. Inténtalo de nuevo.');
      }
    } catch (err) {
      setError('Error en la generación de imagen.');
      console.error(err);
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const downloadImage = () => {
    if (!generatedImage) return;
    const link = document.createElement('a');
    link.href = generatedImage;
    link.download = `${productName}-impacto-visual.png`;
    link.click();
  };

  const handleRefineImage = async () => {
    if (!generatedImage || !editInstructions) return;

    setIsRefining(true);
    setError(null);
    try {
      const refinedImg = await refineGeneratedImage(editInstructions, generatedImage, ratio);
      if (refinedImg) {
        setGeneratedImage(refinedImg);
        setEditInstructions('');
        setIsEditMode(false);
      } else {
        setError('No se pudo editar la imagen. Inténtalo de nuevo.');
      }
    } catch (err) {
      setError('Error al refinar la imagen.');
      console.error(err);
    } finally {
      setIsRefining(false);
    }
  };

  return (
    <div className="flex flex-col h-screen w-full bg-[var(--bg-app)] text-[var(--text-main)] overflow-hidden font-sans selection:bg-[var(--accent)] selection:text-black transition-colors duration-500">
      {/* Header Section */}
      <header className="flex items-center justify-between px-4 md:px-8 py-3 md:py-4 border-b border-[var(--border)] bg-[var(--header-bg)] backdrop-blur-md z-50 shrink-0">
        <div id="tour-logo" className="flex items-center gap-2 md:gap-3">
          <div className="w-7 h-7 md:w-8 md:h-8 border-2 border-[var(--accent)] rounded-full flex items-center justify-center transition-all duration-500 hover:scale-110">
             <div className="w-2 h-2 md:w-2.5 md:h-2.5 bg-[var(--accent)] rounded-full animate-pulse" />
          </div>
          <h1 className="text-sm md:text-lg font-bold tracking-tight text-[var(--text-main)] uppercase italic whitespace-nowrap">
            IMPACTO <span className="text-[var(--accent)] transition-colors duration-500">VISUAL</span> AI
          </h1>
        </div>
        <div className="flex items-center gap-3 md:gap-6">
          <button 
            id="tour-theme"
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="p-1.5 md:p-2 rounded-full border border-[var(--border)] hover:bg-[var(--bg-input)] transition-all"
            title={isDarkMode ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
          >
            {isDarkMode ? <Sun className="w-3.5 h-3.5 md:w-4 md:h-4 text-[var(--accent)]" /> : <Moon className="w-3.5 h-3.5 md:w-4 md:h-4 text-[var(--accent)]" />}
          </button>
          
          <span className="text-[9px] md:text-xs font-mono text-[var(--text-dim)] uppercase tracking-widest hidden sm:block">Motor Visual Pro v2.5</span>
          <div className="w-8 h-8 md:w-10 md:h-10 rounded-full border border-[var(--border)] bg-gradient-to-br from-gray-800 to-gray-900 overflow-hidden shrink-0">
            <div className="w-full h-full bg-[var(--accent)]/10 flex items-center justify-center">
              <Zap className="w-4 h-4 md:w-5 md:h-5 text-[var(--accent)] transition-colors duration-500" />
            </div>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 flex flex-col lg:grid lg:grid-cols-12 gap-0 overflow-hidden">
        
        {/* Left Sidebar: Controls */}
        <section className="lg:col-span-4 border-r border-[var(--border)] bg-[var(--bg-sidebar)] p-4 md:p-6 flex flex-col gap-6 overflow-y-auto custom-scrollbar transition-colors duration-500 order-2 lg:order-1 h-[50vh] lg:h-auto">
          
          {/* Product Upload Area */}
          <section id="tour-upload">
            <div className="flex items-center justify-between mb-2">
              <label className="text-[10px] uppercase tracking-wider text-[var(--text-dim)] font-bold">01. Imagen del Producto</label>
              {productImage && (
                <button 
                  onClick={() => setProductImage(null)}
                  className="text-[10px] text-red-500/60 hover:text-red-500 uppercase tracking-widest flex items-center gap-1 transition-colors"
                >
                  <Trash2 className="w-3 h-3" /> Borrar
                </button>
              )}
            </div>
            
            {!productImage ? (
              <div 
                onClick={() => productInputRef.current?.click()}
                className="w-full aspect-video rounded-xl border-2 border-dashed border-[var(--border)] bg-[var(--bg-input)] flex flex-col items-center justify-center gap-2 group hover:border-[var(--accent)] transition-colors cursor-pointer"
              >
                <div className="w-10 h-10 rounded-full bg-[var(--bg-input)] flex items-center justify-center group-hover:bg-[var(--accent)]/10 transition-colors">
                  <Upload className="w-5 h-5 text-[var(--text-dim)] group-hover:text-[var(--accent)] transition-colors" />
                </div>
                <span className="text-[11px] text-[var(--text-dim)]">Arrastra el producto aquí</span>
                <input 
                  type="file" 
                  ref={productInputRef} 
                  onChange={(e) => handleFileUpload(e, 'product')} 
                  className="hidden" 
                  accept="image/*"
                />
              </div>
            ) : (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="aspect-video rounded-xl overflow-hidden bg-[var(--bg-input)] border border-[var(--border)] relative group"
              >
                <img src={productImage} alt="Product" className="w-full h-full object-contain" referrerPolicy="no-referrer" />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <button 
                    onClick={() => productInputRef.current?.click()}
                    className="bg-yellow-400 text-black px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-white transition-colors"
                  >
                    Cambiar Imagen
                  </button>
                </div>
              </motion.div>
            )}
          </section>

          {/* Style Parameters */}
          <div id="tour-params" className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5 text-left">
              <label className="block text-[10px] uppercase tracking-wider text-[var(--text-dim)] font-bold">Relación</label>
              <select 
                value={ratio}
                onChange={(e) => setRatio(e.target.value as AspectRatio)}
                className="w-full bg-[var(--bg-input)] border border-[var(--border)] rounded-lg py-2.5 px-2 text-[11px] text-[var(--text-main)] outline-none focus:border-[var(--accent)] cursor-pointer transition-colors"
              >
                {ASPECT_RATIOS.map(r => (
                  <option key={r.value} value={r.value} className="bg-[var(--bg-sidebar)]">{r.label}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5 text-left">
              <label className="block text-[10px] uppercase tracking-wider text-[var(--text-dim)] font-bold">Iluminación</label>
              <select 
                value={lighting}
                onChange={(e) => setLighting(e.target.value)}
                className="w-full bg-[var(--bg-input)] border border-[var(--border)] rounded-lg py-2.5 px-2 text-[11px] text-[var(--text-main)] outline-none focus:border-[var(--accent)] cursor-pointer transition-colors"
              >
                {LIGHTING_STYLES.map(l => (
                  <option key={l.id} value={l.id} className="bg-[var(--bg-sidebar)]">{l.label}</option>
                ))}
              </select>
            </div>
            <div id="tour-perspective" className="space-y-1.5 text-left col-span-2">
              <label className="block text-[10px] uppercase tracking-wider text-[var(--text-dim)] font-bold">Cámara</label>
              
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsPerspectiveOpen(!isPerspectiveOpen)}
                  className="w-full bg-[var(--bg-input)] border border-[var(--border)] rounded-lg py-3 px-3 text-[11px] text-[var(--text-main)] outline-none focus:border-[var(--accent)] flex items-center justify-between transition-all hover:bg-[var(--bg-input)]"
                >
                  <div className="flex items-center gap-2">
                    {(() => {
                      const selected = PERSPECTIVES.find(p => p.id === perspective);
                      const IconComp = {
                        Eye, ChevronDown, ChevronUp, ZoomIn, MoveHorizontal, Box
                      }[selected?.icon || 'Eye'] || Eye;
                      return <IconComp className="w-3.5 h-3.5 text-[var(--accent)]" />;
                    })()}
                    <span>{PERSPECTIVES.find(p => p.id === perspective)?.label}</span>
                  </div>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isPerspectiveOpen ? 'rotate-180' : ''}`} />
                </button>

                <AnimatePresence>
                  {isPerspectiveOpen && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setIsPerspectiveOpen(false)} />
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="absolute z-50 left-0 right-0 mt-2 bg-[var(--bg-sidebar)] border border-[var(--border)] rounded-xl overflow-hidden shadow-2xl backdrop-blur-xl"
                      >
                        {PERSPECTIVES.map((p) => {
                          const IconComp = {
                            Eye, ChevronDown, ChevronUp, ZoomIn, MoveHorizontal, Box
                          }[p.icon || 'Eye'] || Eye;
                          
                          return (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => {
                                setPerspective(p.id);
                                setIsPerspectiveOpen(false);
                              }}
                              className={`w-full text-left p-3 hover:bg-[var(--accent)]/5 transition-colors flex items-start gap-3 border-b border-[var(--border)] last:border-0 ${perspective === p.id ? 'bg-[var(--accent)]/5' : ''}`}
                            >
                              <div className={`mt-0.5 p-1.5 rounded-lg ${perspective === p.id ? 'bg-[var(--accent)] text-black' : 'bg-[var(--bg-input)] text-[var(--text-dim)]'}`}>
                                <IconComp className="w-4 h-4" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between">
                                  <p className={`text-[11px] font-bold uppercase tracking-wider ${perspective === p.id ? 'text-[var(--accent)]' : 'text-[var(--text-main)]'}`}>{p.label}</p>
                                  {perspective === p.id && <Check className="w-3 h-3 text-[var(--accent)]" />}
                                </div>
                                <p className="text-[10px] text-[var(--text-dim)] leading-tight mt-0.5">{p.description}</p>
                              </div>
                            </button>
                          );
                        })}
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Marketing Vibe Selector */}
            <div id="tour-vibe" className="space-y-1.5 text-left col-span-2">
              <label className="block text-[10px] uppercase tracking-wider text-[var(--text-dim)] font-bold">Objetivo de Marketing</label>
              
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsVibeOpen(!isVibeOpen)}
                  className="w-full bg-[var(--bg-input)] border border-[var(--border)] rounded-lg py-3 px-3 text-[11px] text-[var(--text-main)] outline-none focus:border-[var(--accent)] flex items-center justify-between transition-all hover:bg-[var(--bg-input)]"
                >
                  <div className="flex items-center gap-2">
                    {(() => {
                      const selected = MARKETING_VIBES.find(v => v.id === marketingVibe);
                      const IconComp = {
                        Crown, ShieldCheck, Zap, Leaf, Cpu, History
                      }[selected?.icon || 'Target'] || Target;
                      return <IconComp className="w-3.5 h-3.5 text-[var(--accent)]" />;
                    })()}
                    <span>{MARKETING_VIBES.find(v => v.id === marketingVibe)?.label}</span>
                  </div>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isVibeOpen ? 'rotate-180' : ''}`} />
                </button>

                <AnimatePresence>
                  {isVibeOpen && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setIsVibeOpen(false)} />
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="absolute z-50 left-0 right-0 mt-2 bg-[var(--bg-sidebar)] border border-[var(--border)] rounded-xl overflow-hidden shadow-2xl backdrop-blur-xl max-h-60 overflow-y-auto custom-scrollbar"
                      >
                        {MARKETING_VIBES.map((v) => {
                          const IconComp = {
                            Crown, ShieldCheck, Zap, Leaf, Cpu, History
                          }[v.icon || 'Target'] || Target;
                          
                          return (
                            <button
                              key={v.id}
                              type="button"
                              onClick={() => {
                                setMarketingVibe(v.id);
                                setIsVibeOpen(false);
                              }}
                              className={`w-full text-left p-3 hover:bg-[var(--accent)]/5 transition-colors flex items-start gap-3 border-b border-[var(--border)] last:border-0 ${marketingVibe === v.id ? 'bg-[var(--accent)]/5' : ''}`}
                            >
                              <div className={`mt-0.5 p-1.5 rounded-lg ${marketingVibe === v.id ? 'bg-[var(--accent)] text-black' : 'bg-[var(--bg-input)] text-[var(--text-dim)]'}`}>
                                <IconComp className="w-4 h-4" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between">
                                  <p className={`text-[11px] font-bold uppercase tracking-wider ${marketingVibe === v.id ? 'text-[var(--accent)]' : 'text-[var(--text-main)]'}`}>{v.label}</p>
                                  {marketingVibe === v.id && <Check className="w-3 h-3 text-[var(--accent)]" />}
                                </div>
                                <p className="text-[10px] text-[var(--text-dim)] leading-tight mt-0.5">{v.description}</p>
                              </div>
                            </button>
                          );
                        })}
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Photo Style Selector */}
            <div id="tour-style" className="space-y-1.5 text-left col-span-2">
              <label className="block text-[10px] uppercase tracking-wider text-[var(--text-dim)] font-bold">Estilo Fotográfico (Textura)</label>
              
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsStyleOpen(!isStyleOpen)}
                  className="w-full bg-[var(--bg-input)] border border-[var(--border)] rounded-lg py-3 px-3 text-[11px] text-[var(--text-main)] outline-none focus:border-[var(--accent)] flex items-center justify-between transition-all hover:bg-[var(--bg-input)]"
                >
                  <div className="flex items-center gap-2">
                    {(() => {
                      const selected = PHOTO_STYLES.find(s => s.id === photoStyle);
                      const IconComp = {
                        Aperture, Film, Layers, Component, Cloud, Camera
                      }[selected?.icon || 'Camera'] || Camera;
                      return <IconComp className="w-3.5 h-3.5 text-[var(--accent)]" />;
                    })()}
                    <span>{PHOTO_STYLES.find(s => s.id === photoStyle)?.label}</span>
                  </div>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isStyleOpen ? 'rotate-180' : ''}`} />
                </button>

                <AnimatePresence>
                  {isStyleOpen && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setIsStyleOpen(false)} />
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="absolute z-50 left-0 right-0 mt-2 bg-[var(--bg-sidebar)] border border-[var(--border)] rounded-xl shadow-2xl backdrop-blur-xl max-h-60 overflow-y-auto custom-scrollbar"
                      >
                        {PHOTO_STYLES.map((s) => {
                          const IconComp = {
                            Aperture, Film, Layers, Component, Cloud, Camera
                          }[s.icon || 'Camera'] || Camera;
                          
                          return (
                            <button
                              key={s.id}
                              type="button"
                              onClick={() => {
                                setPhotoStyle(s.id);
                                setIsStyleOpen(false);
                              }}
                              className={`w-full text-left p-3 hover:bg-[var(--accent)]/5 transition-colors flex items-start gap-3 border-b border-[var(--border)] last:border-0 ${photoStyle === s.id ? 'bg-[var(--accent)]/5' : ''}`}
                            >
                              <div className={`mt-0.5 p-1.5 rounded-lg ${photoStyle === s.id ? 'bg-[var(--accent)] text-black' : 'bg-[var(--bg-input)] text-[var(--text-dim)]'}`}>
                                <IconComp className="w-4 h-4" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between">
                                  <p className={`text-[11px] font-bold uppercase tracking-wider ${photoStyle === s.id ? 'text-[var(--accent)]' : 'text-[var(--text-main)]'}`}>{s.label}</p>
                                  {photoStyle === s.id && <Check className="w-3 h-3 text-[var(--accent)]" />}
                                </div>
                                <p className="text-[10px] text-[var(--text-dim)] leading-tight mt-0.5">{s.description}</p>
                              </div>
                            </button>
                          );
                        })}
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Decor Style Selector */}
            <div id="tour-decor" className="space-y-1.5 text-left col-span-2">
              <label className="block text-[10px] uppercase tracking-wider text-[var(--text-dim)] font-bold">Estilo de Decoración</label>
              
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsDecorOpen(!isDecorOpen)}
                  className="w-full bg-[var(--bg-input)] border border-[var(--border)] rounded-lg py-3 px-3 text-[11px] text-[var(--text-main)] outline-none focus:border-[var(--accent)] flex items-center justify-between transition-all hover:bg-[var(--bg-input)]"
                >
                  <div className="flex items-center gap-2">
                    <Home className="w-3.5 h-3.5 text-[var(--accent)] transition-colors" />
                    <span>{DECOR_STYLES.find(d => d.id === decorStyle)?.label}</span>
                  </div>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isDecorOpen ? 'rotate-180' : ''}`} />
                </button>

                <AnimatePresence>
                  {isDecorOpen && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setIsDecorOpen(false)} />
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="absolute z-50 left-0 right-0 mt-2 bg-[var(--bg-sidebar)] border border-[var(--border)] rounded-xl shadow-2xl backdrop-blur-xl max-h-60 overflow-y-auto custom-scrollbar"
                      >
                        {DECOR_STYLES.map((d) => (
                          <button
                            key={d.id}
                            type="button"
                            onClick={() => {
                              setDecorStyle(d.id);
                              setIsDecorOpen(false);
                            }}
                            className={`w-full text-left p-3 hover:bg-[var(--accent)]/5 transition-colors flex items-center justify-between border-b border-[var(--border)] last:border-0 ${decorStyle === d.id ? 'bg-[var(--accent)]/5' : ''}`}
                          >
                            <span className={`text-[11px] font-bold uppercase tracking-wider ${decorStyle === d.id ? 'text-[var(--accent)]' : 'text-[var(--text-main)]'}`}>{d.label}</span>
                            {decorStyle === d.id && <Check className="w-3 h-3 text-[var(--accent)]" />}
                          </button>
                        ))}
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Include Models / Lifestyle Toggle */}
            <div className="col-span-2 pt-2">
              <button
                type="button"
                onClick={() => setIncludeModels(!includeModels)}
                className={`w-full flex items-center justify-between p-3.5 rounded-xl border transition-all duration-300 ${
                  includeModels 
                  ? 'bg-[var(--accent)]/10 border-[var(--accent)] shadow-[0_0_20px_rgba(var(--accent-rgb),0.05)]' 
                  : 'bg-[var(--bg-input)] border-[var(--border)] opacity-60 hover:opacity-100'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg transition-colors duration-300 ${includeModels ? 'bg-[var(--accent)] text-black' : 'bg-[var(--bg-sidebar)] text-[var(--text-dim)]'}`}>
                    <Users className="w-4 h-4" />
                  </div>
                  <div className="text-left">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-main)]">Contexto de Estilo de Vida</p>
                    <p className="text-[9px] text-[var(--text-dim)] uppercase mt-0.5">Añadir personas o animales</p>
                  </div>
                </div>
                <div className={`w-10 h-5 rounded-full relative transition-colors duration-300 ${includeModels ? 'bg-[var(--accent)]' : 'bg-[var(--border)]'}`}>
                  <motion.div 
                    initial={false}
                    animate={{ x: includeModels ? 20 : 0 }}
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                    className="absolute top-1 left-1 w-3 h-3 bg-white rounded-full shadow-sm" 
                  />
                </div>
              </button>
            </div>
          </div>

          {/* Style Reference Area */}
          <section id="tour-reference">
            <div className="flex items-center justify-between mb-2">
              <label className="block text-[10px] uppercase tracking-wider text-[var(--text-dim)] font-bold">02. Referencia de Estilo</label>
              {styleImage && (
                <button 
                  onClick={() => setStyleImage(null)}
                  className="text-[10px] text-red-500/60 hover:text-red-500 uppercase tracking-widest flex items-center gap-1"
                >
                  <Trash2 className="w-3 h-3" /> Quitar
                </button>
              )}
            </div>
            
            {!styleImage ? (
              <div 
                onClick={() => styleInputRef.current?.click()}
                className="w-full h-24 rounded-xl border border-[var(--border)] bg-[var(--bg-input)] flex items-center p-3 gap-4 hover:border-[var(--accent)]/50 transition-colors cursor-pointer"
              >
                <div className="w-16 h-16 bg-black/20 rounded-lg border border-[var(--border)] flex items-center justify-center text-[var(--text-dim)]">
                  <ImageIcon className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <p className="text-[11px] text-[var(--text-dim)] leading-tight">Carga una imagen para copiar el ambiente visual.</p>
                  <button className="mt-2 text-[10px] text-[var(--accent)] font-bold uppercase underline underline-offset-4 decoration-[var(--accent)]/40 hover:decoration-[var(--accent)]">Seleccionar Archivo</button>
                </div>
                <input 
                  type="file" 
                  ref={styleInputRef} 
                  onChange={(e) => handleFileUpload(e, 'style')} 
                  className="hidden" 
                  accept="image/*"
                />
              </div>
            ) : (
              <div className="w-full h-24 rounded-xl border border-[var(--accent)]/20 bg-[var(--accent)]/[0.02] flex items-center p-3 gap-4">
                <img src={styleImage} alt="Style" className="w-16 h-16 rounded-lg object-cover border border-[var(--border)]" />
                <div className="flex-1">
                  <p className="text-[10px] font-bold text-[var(--accent)] uppercase tracking-widest">Referencia Activa</p>
                  <button 
                    onClick={() => styleInputRef.current?.click()}
                    className="mt-1 text-[9px] text-[var(--text-dim)] hover:text-[var(--text-main)] uppercase font-bold"
                  >Cambiar</button>
                </div>
              </div>
            )}
          </section>

          {/* Prompt Generation */}
          <div className="mt-auto space-y-4 pt-4 border-t border-[var(--border)]/50">
            <div className="flex flex-col gap-4">
              <button
                id="tour-prompt-gen"
                onClick={handleGeneratePrompt}
                disabled={!productImage || isGeneratingPrompt}
                className={`w-full py-4 rounded-xl font-bold text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-3 transition-all ${
                  productImage && !isGeneratingPrompt
                    ? 'shadow-lg shadow-[var(--accent)]/5 bg-[var(--accent)]/10 text-[var(--text-main)] hover:bg-[var(--accent)]/20 border border-[var(--accent)]/10'
                    : 'bg-[var(--bg-input)] text-[var(--text-dim)]/20 cursor-not-allowed border border-[var(--border)]'
                }`}
              >
                {isGeneratingPrompt ? (
                  <RefreshCw className="w-4 h-4 animate-spin text-[var(--accent)]" />
                ) : (
                  <Sparkles className="w-4 h-4 text-[var(--accent)]" />
                )}
                {isGeneratingPrompt ? 'Analizando...' : 'Auto-Generar Prompt Maestro'}
              </button>

              <div className="space-y-4">
                <div id="tour-prompt-text">
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-[10px] uppercase tracking-wider text-[var(--text-dim)] font-bold">Nano Prompt Maestro</label>
                    <span className="text-[9px] text-[var(--accent)]/40 font-mono uppercase">Editable</span>
                  </div>
                  <div className="relative group/prompt">
                    <textarea 
                      value={detailedPrompt}
                      onChange={(e) => setDetailedPrompt(e.target.value)}
                      placeholder="Escribe tu propio prompt o auto-genera uno..."
                      className="w-full h-24 bg-[var(--bg-app)] border border-[var(--border)] rounded-xl p-4 text-xs leading-relaxed text-[var(--accent)]/80 italic outline-none focus:border-[var(--accent)] transition-all resize-none custom-scrollbar"
                    />
                    {!detailedPrompt && !isGeneratingPrompt && (
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20 group-hover/prompt:opacity-30 transition-opacity">
                        <ImageIcon className="w-8 h-8 text-[var(--text-dim)]" />
                      </div>
                    )}
                  </div>
                </div>

                <button 
                  id="tour-generate"
                  onClick={handleGenerateImage}
                  disabled={isGeneratingImage || !detailedPrompt}
                  className={`w-full font-bold py-4 rounded-xl transition-all text-xs uppercase tracking-[0.2em] ${
                    isGeneratingImage || !detailedPrompt
                      ? 'bg-[var(--bg-input)] text-[var(--text-dim)]/40 border border-[var(--border)]'
                      : 'bg-[var(--accent)] text-black shadow-[0_0_30px_rgba(250,204,21,0.2)] hover:scale-[1.02] active:scale-95'
                  }`}
                >
                  {isGeneratingImage ? (
                    <div className="flex items-center justify-center gap-2">
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      Ejecutando...
                    </div>
                  ) : 'Generar Imagen'}
                </button>
              </div>
            </div>
            
            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-2 text-red-400 text-[10px] uppercase tracking-wider font-bold">
                <Info className="w-3 h-3" /> {error}
              </div>
            )}
          </div>
        </section>

        {/* Right: Viewport */}
        <section id="tour-viewport" className="lg:col-span-8 bg-[var(--bg-app)] relative flex items-center justify-center p-4 md:p-8 lg:p-12 overflow-hidden transition-colors duration-500 order-1 lg:order-2 flex-1 min-h-[300px]">
          {/* Viewport Background Accents */}
          <div className="absolute top-0 left-0 w-full h-full opacity-30 pointer-events-none">
            <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-[var(--accent)]/5 rounded-full blur-[140px] animate-pulse"></div>
            <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-blue-600/5 rounded-full blur-[140px]"></div>
          </div>

          <div className="relative w-full max-w-4xl aspect-[4/3] lg:aspect-auto h-full rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-3xl flex flex-col items-center justify-center overflow-hidden group">
            <AnimatePresence mode="wait">
              {!generatedImage ? (
                <motion.div 
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-center space-y-6 px-12"
                >
                  {isGeneratingImage ? (
                     <div className="space-y-6">
                        <div className="relative">
                          <div className="w-24 h-24 border-4 border-[var(--accent)]/10 border-t-[var(--accent)] rounded-full animate-spin mx-auto"></div>
                          <div className="absolute inset-0 flex items-center justify-center">
                              <span className="text-[11px] font-mono font-black text-[var(--accent)]">PROCESS</span>
                          </div>
                        </div>
                        <div className="space-y-1">
                          <p className="text-sm font-bold tracking-widest text-[var(--text-main)] uppercase italic">Nano Banana Matrix Engine</p>
                          <p className="text-[10px] font-medium tracking-widest text-[var(--text-dim)] uppercase">Procesando iluminación dinámica...</p>
                        </div>
                     </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="w-20 h-20 bg-[var(--bg-input)] rounded-full flex items-center justify-center mx-auto border border-[var(--border)]">
                        <ImageIcon className="w-8 h-8 text-[var(--text-dim)]" />
                      </div>
                      <div className="space-y-2">
                        <h3 className="text-lg font-bold tracking-tight text-[var(--text-main)] uppercase italic">Studio Viewport</h3>
                        <p className="text-xs text-[var(--text-dim)] leading-relaxed max-w-xs mx-auto uppercase tracking-wider">Configure los parámetros y genere un prompt para visualizar el resultado final de Nano Banana.</p>
                      </div>
                    </div>
                  )}
                </motion.div>
              ) : (
                <motion.div 
                  key="result"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="w-full h-full flex flex-col p-8 items-center"
                >
                  <div className="flex-1 w-full flex items-center justify-center relative overflow-hidden rounded-xl bg-black/20">
                     <div className="absolute top-6 right-6 z-10 transition-all duration-300 transform translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100">
                        <button 
                          onClick={() => setShowLightbox(true)}
                          className="p-3 bg-black/60 hover:bg-[var(--accent)] hover:text-black text-white rounded-full backdrop-blur-md border border-[var(--border)] transition-all shadow-xl group/zoom"
                        >
                          <Maximize className="w-5 h-5 group-hover/zoom:scale-110" />
                        </button>
                      </div>
                      
                      <img 
                       src={generatedImage} 
                       alt="AI Generated" 
                       className={`max-w-full max-h-full object-contain shadow-2xl transition-all duration-700 cursor-zoom-in ${isGeneratingImage ? 'blur-2xl opacity-50 scale-105' : 'blur-0 opacity-100 scale-100'}`} 
                       onClick={() => setShowLightbox(true)}
                       referrerPolicy="no-referrer" 
                      />
                     
                     <div className="absolute bottom-6 left-6 flex gap-2">
                       <div className="px-3 py-1 bg-black/80 backdrop-blur border border-[var(--border)] rounded text-[10px] text-gray-400 uppercase tracking-widest font-bold">STUDIO RENDER</div>
                       <div className="px-3 py-1 bg-black/80 backdrop-blur border border-[var(--border)] rounded text-[10px] text-[var(--accent)] uppercase tracking-widest font-bold">ULTRA HD 1K</div>
                     </div>
                  </div>
                  
                  <div className="mt-8 flex items-center gap-4">
                    <button 
                      onClick={() => {
                        setGeneratedImage(null);
                        setIsEditMode(false);
                      }}
                      className="px-6 py-3 rounded-xl border border-[var(--border)] text-[10px] uppercase tracking-[0.2em] font-black text-[var(--text-dim)] hover:text-[var(--text-main)] hover:bg-[var(--bg-input)] transition-all flex items-center gap-2"
                    >
                      <RefreshCw className="w-3.5 h-3.5" /> Nuevo
                    </button>
                    
                    <button 
                      onClick={() => setIsEditMode(!isEditMode)}
                      className={`px-6 py-3 rounded-xl border text-[10px] uppercase tracking-[0.2em] font-black transition-all flex items-center gap-2 ${isEditMode ? 'bg-[var(--text-main)] text-[var(--bg-app)] border-[var(--text-main)]' : 'border-[var(--border)] text-[var(--text-dim)] hover:text-[var(--text-main)] hover:bg-[var(--bg-input)]'}`}
                    >
                      <Edit3 className="w-3.5 h-3.5" /> {isEditMode ? 'Cerrar Editor' : 'Editar'}
                    </button>

                    <button 
                      onClick={downloadImage}
                      className="px-6 py-3 rounded-xl bg-[var(--accent)] text-black text-[10px] uppercase tracking-[0.2em] font-black hover:bg-white transition-all flex items-center gap-2 shadow-xl shadow-[var(--accent)]/10"
                    >
                      <Download className="w-3.5 h-3.5" /> Exportar
                    </button>
                  </div>

                  <AnimatePresence>
                    {isEditMode && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="mt-6 w-full max-w-lg bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-4 backdrop-blur-xl shrink-0"
                      >
                        <div className="flex items-center justify-between mb-3 px-1">
                          <label className="text-[10px] font-bold uppercase tracking-widest text-[var(--accent)]">Instrucciones de Edición</label>
                          <button onClick={() => setIsEditMode(false)} className="text-[var(--text-dim)] hover:text-[var(--text-main)] transition-colors"><X className="w-4 h-4" /></button>
                        </div>
                        <div className="relative">
                          <textarea
                            value={editInstructions}
                            onChange={(e) => setEditInstructions(e.target.value)}
                            placeholder="Ej: Agrega más pomelos alrededor de la lata..."
                            className="w-full h-20 bg-[var(--bg-app)] border border-[var(--border)] rounded-xl p-3 text-xs text-[var(--text-main)] placeholder:text-[var(--text-dim)] focus:border-[var(--accent)] outline-none resize-none transition-all"
                          />
                          <button
                            onClick={handleRefineImage}
                            disabled={!editInstructions || isRefining}
                            className={`absolute bottom-2 right-2 p-2 rounded-lg transition-all ${!editInstructions || isRefining ? 'bg-[var(--bg-input)] text-[var(--text-dim)]' : 'bg-[var(--accent)] text-black hover:scale-105 active:scale-95 shadow-lg shadow-[var(--accent)]/10'}`}
                          >
                            {isRefining ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                          </button>
                        </div>
                        <p className="mt-2 text-[9px] text-[var(--text-dim)] italic px-1">* El modelo usará la imagen actual como referencia para aplicar tus instrucciones.</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )}
            </AnimatePresence>

            {/* UI Overlay Indicators */}
            <div className="absolute top-6 left-6 flex flex-col gap-2 pointer-events-none">
              <div className="flex items-center gap-2 opacity-30">
                <div className="w-1.5 h-1.5 bg-[var(--accent)] rounded-full animate-pulse" />
                <span className="text-[9px] font-mono tracking-widest text-[var(--text-main)] uppercase">Live Engine Active</span>
              </div>
              <div className="flex items-center gap-2 opacity-10">
                <div className="w-[1px] h-12 bg-[var(--text-dim)] ml-0.5" />
                <span className="text-[8px] font-mono tracking-tighter text-[var(--text-main)] uppercase origin-left rotate-90 translate-y-4">Ray-Tracing Ready</span>
              </div>
            </div>

            {/* Viewport Zoom Controls */}
            <div className="absolute bottom-8 right-8 flex flex-col gap-2">
              <button className="w-10 h-10 bg-[var(--bg-input)] border border-[var(--border)] rounded-full flex items-center justify-center hover:bg-[var(--accent)]/10 hover:border-[var(--accent)]/30 transition-all text-[var(--text-main)] backdrop-blur-sm">+</button>
              <button className="w-10 h-10 bg-[var(--bg-input)] border border-[var(--border)] rounded-full flex items-center justify-center hover:bg-[var(--accent)]/10 hover:border-[var(--accent)]/30 transition-all text-[var(--text-main)] backdrop-blur-sm">-</button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer Info */}
      <footer className="px-8 py-4 border-t border-[var(--border)] bg-[var(--header-bg)] text-[9px] uppercase tracking-[0.2em] opacity-30 flex flex-col md:flex-row justify-between items-center gap-4 z-50 transition-colors duration-500">
        <div className="flex items-center gap-4">
          <p>© 2026 Impacto Visual AI. Todos los derechos reservados.</p>
          <button 
            onClick={() => {
              localStorage.removeItem('hasSeenTour');
              window.location.reload();
            }}
            className="hover:text-[var(--accent)] hover:opacity-100 transition-all flex items-center gap-1 cursor-pointer"
          >
            <History className="w-3 h-3" /> Reiniciar Tour
          </button>
        </div>
        <div className="flex gap-6 font-mono">
          <span className="flex items-center gap-1.5 line-clamp-1"><Zap className="w-3 h-3" /> Latencia Ultra-Baja</span>
          <span className="flex items-center gap-1.5 line-clamp-1"><RefreshCw className="w-3 h-3" /> Núcleo Flux v4.2</span>
        </div>
      </footer>
      
      {/* Lightbox / Zoom View */}
      <AnimatePresence>
        {showLightbox && generatedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-2xl flex items-center justify-center p-4 md:p-12"
            onClick={() => setShowLightbox(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative max-w-full max-h-full flex items-center justify-center"
              onClick={(e) => e.stopPropagation()}
            >
              <button 
                onClick={() => setShowLightbox(false)}
                className="absolute -top-12 right-0 p-2 text-white/40 hover:text-white transition-colors uppercase text-[10px] tracking-widest font-bold flex items-center gap-2"
              >
                Cerrar <X className="w-5 h-5 border border-white/20 rounded-full p-1" />
              </button>
              
              <img 
                src={generatedImage} 
                alt="Zoomed Result" 
                className="max-w-full max-h-[85vh] md:max-h-[80vh] object-contain shadow-[0_0_80px_rgba(0,0,0,0.3)] rounded-lg border border-white/5"
                referrerPolicy="no-referrer"
              />
              
              <div className="absolute -bottom-16 left-0 right-0 flex justify-center gap-4">
                <button 
                  onClick={downloadImage}
                  className="bg-[var(--accent)] text-black px-8 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest flex items-center gap-2 hover:bg-white transition-all shadow-2xl"
                >
                  <Download className="w-4 h-4" /> Descargar {productName}.png
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <OnboardingTour />
    </div>
  );
}

