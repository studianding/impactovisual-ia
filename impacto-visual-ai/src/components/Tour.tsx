import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronRight, X, Sparkles, CheckCircle2 } from 'lucide-react';

interface TourStep {
  id: string;
  target: string;
  title: string;
  content: string;
  position: 'bottom' | 'top' | 'left' | 'right';
}

const TOUR_STEPS: TourStep[] = [
  {
    id: 'welcome',
    target: 'tour-logo',
    title: '¡Bienvenido!',
    content: 'Impacto Visual AI te permite crear renders profesionales de tus productos usando inteligencia artificial avanzada.',
    position: 'bottom'
  },
  {
    id: 'upload',
    target: 'tour-upload',
    title: 'Sube tu Producto',
    content: 'Comienza cargando una imagen de tu producto. El motor identificará el objeto automáticamente.',
    position: 'right'
  },
  {
    id: 'params',
    target: 'tour-params',
    title: 'Configuración de Escena',
    content: 'Ajusta la relación de aspecto y la iluminación dinámica para crear el ambiente perfecto.',
    position: 'right'
  },
  {
    id: 'perspective',
    target: 'tour-perspective',
    title: 'Cámara y Ángulo',
    content: 'Elige entre diferentes perspectivas (Flatlay, Gran Angular, etc.) para resaltar tu producto.',
    position: 'right'
  },
  {
    id: 'vibe',
    target: 'tour-vibe',
    title: 'Objetivo de Marketing',
    content: 'Selecciona la sensación que buscas generar en el consumidor (Lujo, Energía, Naturaleza...).',
    position: 'right'
  },
  {
    id: 'style',
    target: 'tour-style',
    title: 'Estilo Fotográfico',
    content: 'Añade texturas reales. Elige estilos tipo película o editorial para evitar el look artificial de la IA.',
    position: 'right'
  },
  {
    id: 'reference',
    target: 'tour-reference',
    title: 'Referencia Visual',
    content: 'Sube una imagen de referencia si quieres copiar un estilo o esquema de colores específico.',
    position: 'right'
  },
  {
    id: 'prompt-gen',
    target: 'tour-prompt-gen',
    title: 'Generador Maestro',
    content: 'Crea un prompt detallado basado en todas tus preferencias con un solo clic.',
    position: 'right'
  },
  {
    id: 'prompt-text',
    target: 'tour-prompt-text',
    title: 'Control Total',
    content: '¡Nuevo! Puedes editar el prompt generado o escribir el tuyo propio antes de renderizar.',
    position: 'top'
  },
  {
    id: 'generate',
    target: 'tour-generate',
    title: 'Crear Render',
    content: 'Haz clic aquí para procesar la imagen final. Nano Banana creará una obra maestra para ti.',
    position: 'top'
  },
  {
    id: 'viewport',
    target: 'tour-viewport',
    title: 'Estudio Visual',
    content: 'Verás tus resultados aquí. Podrás ampliarlos, descargarlos o editarlos con lenguaje natural.',
    position: 'left'
  },
  {
    id: 'theme',
    target: 'tour-theme',
    title: 'Modos de Trabajo',
    content: 'Alterna entre el modo claro y oscuro según tu preferencia estética.',
    position: 'bottom'
  }
];

export function OnboardingTour() {
  const [currentStep, setCurrentStep] = useState<number | null>(null);
  const [rect, setRect] = useState<DOMRect | null>(null);

  useEffect(() => {
    const hasSeenTour = localStorage.getItem('hasSeenTour');
    if (!hasSeenTour) {
      // Small delay to ensure layout is ready
      setTimeout(() => setCurrentStep(0), 1000);
    }
  }, []);

  const updateRect = useCallback(() => {
    if (currentStep !== null && TOUR_STEPS[currentStep]) {
      const el = document.getElementById(TOUR_STEPS[currentStep].target);
      if (el) {
        setRect(el.getBoundingClientRect());
      }
    }
  }, [currentStep]);

  useEffect(() => {
    updateRect();
    window.addEventListener('resize', updateRect);
    return () => window.removeEventListener('resize', updateRect);
  }, [updateRect]);

  const nextStep = () => {
    if (currentStep !== null) {
      if (currentStep < TOUR_STEPS.length - 1) {
        setCurrentStep(currentStep + 1);
      } else {
        finishTour();
      }
    }
  };

  const finishTour = () => {
    localStorage.setItem('hasSeenTour', 'true');
    setCurrentStep(null);
  };

  if (currentStep === null || !rect) return null;

  const step = TOUR_STEPS[currentStep];
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 1024;

  return (
    <div className="fixed inset-0 z-[200] pointer-events-none">
      {/* Overlay Backdrop with Spotlight */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-[2px] transition-all duration-500" style={{
        clipPath: isMobile ? 'none' : `polygon(
          0% 0%, 
          0% 100%, 
          ${rect.left - 8}px 100%, 
          ${rect.left - 8}px ${rect.top - 8}px, 
          ${rect.right + 8}px ${rect.top - 8}px, 
          ${rect.right + 8}px ${rect.bottom + 8}px, 
          ${rect.left - 8}px ${rect.bottom + 8}px, 
          ${rect.left - 8}px 100%, 
          100% 100%, 
          100% 0%
        )`
      }} />

      {/* Target Highlight Ring */}
      <motion.div
        layoutId="spotlight"
        className={`absolute border-2 border-[var(--accent)] rounded-xl shadow-[0_0_30px_rgba(var(--accent-rgb),0.5)] z-[201] pointer-events-auto ${isMobile ? 'hidden' : 'block'}`}
        initial={false}
        animate={{
          top: rect.top - 8,
          left: rect.left - 8,
          width: rect.width + 16,
          height: rect.height + 16,
        }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      />

      {/* Message Box */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, scale: 0.9, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 10 }}
          className={`absolute z-[202] w-[90vw] max-w-[320px] pointer-events-auto ${isMobile ? 'left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2' : ''}`}
          style={!isMobile ? {
            top: step.position === 'bottom' ? rect.bottom + 20 : 
                 step.position === 'top' ? rect.top - 200 : 
                 rect.top,
            left: step.position === 'right' ? rect.right + 20 : 
                  step.position === 'left' ? rect.left - 308 : 
                  rect.left + (rect.width / 2) - 144,
          } : {}}
        >
          <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-5 shadow-2xl shadow-black/50 backdrop-blur-xl">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[var(--accent)]" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-dim)]">Paso {currentStep + 1} de {TOUR_STEPS.length}</span>
              </div>
              <button onClick={finishTour} className="text-[var(--text-dim)] hover:text-white"><X className="w-4 h-4" /></button>
            </div>
            
            <h3 className="text-sm font-bold text-[var(--text-main)] mb-1 uppercase italic tracking-tight">{step.title}</h3>
            <p className="text-xs text-[var(--text-dim)] leading-relaxed mb-4">{step.content}</p>
            
            <div className="flex items-center justify-between">
              <button 
                onClick={finishTour}
                className="text-[10px] uppercase font-bold text-[var(--text-dim)] hover:text-[var(--text-main)] transition-colors"
              >
                Saltar
              </button>
              <button 
                onClick={nextStep}
                className="flex items-center gap-2 px-4 py-2 bg-[var(--accent)] text-black rounded-lg text-[10px] font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all"
              >
                {currentStep === TOUR_STEPS.length - 1 ? (
                  <>Finalizar <CheckCircle2 className="w-3 h-3" /></>
                ) : (
                  <>Siguiente <ChevronRight className="w-3 h-3" /></>
                )}
              </button>
            </div>
          </div>

          {/* Indicator Arrow */}
          {!isMobile && (
            <div className={`absolute w-3 h-3 bg-[var(--bg-card)] border-l border-t border-[var(--border)] rotate-45 ${
              step.position === 'bottom' ? '-top-1.5 left-1/2 -translate-x-1/2' :
              step.position === 'top' ? '-bottom-1.5 left-1/2 -translate-x-1/2 rotate-[225deg]' :
              step.position === 'right' ? 'top-6 -left-1.5 -rotate-45' :
              'top-6 -right-1.5 rotate-[135deg]'
            }`} />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
