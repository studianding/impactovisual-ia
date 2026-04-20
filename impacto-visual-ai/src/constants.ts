
export type AspectRatio = '1:1' | '16:9' | '9:16' | '4:3' | '3:4';

export interface PromptParams {
  aspectRatio: AspectRatio;
  lighting: string;
  perspective: string;
  decorStyle: string;
  includeModels: boolean;
  isCustomStyle: boolean;
}

export const DECOR_STYLES = [
  { id: 'none', label: 'Sin estilo de decoración' },
  { id: 'minimalist', label: 'Minimalista' },
  { id: 'scandinavian', label: 'Escandinavo / Nórdico' },
  { id: 'industrial', label: 'Industrial' },
  { id: 'boho', label: 'Bohemio / Boho Chic' },
  { id: 'mid-century', label: 'Mid-Century Modern' },
  { id: 'rustic', label: 'Rústico / Farmhouse' },
  { id: 'japandi', label: 'Japandi' },
  { id: 'art-deco', label: 'Art Deco' },
  { id: 'mediterranean', label: 'Mediterráneo' },
  { id: 'maximalist', label: 'Maximalista / Ecléctico' },
  { id: 'luxury-classic', label: 'Clásico de Lujo' },
  { id: 'shabby-chic', label: 'Shabby Chic' },
];

export const LIGHTING_STYLES = [
  { id: 'natural', label: 'Luz Natural' },
  { id: 'studio', label: 'Estudio Profesional' },
  { id: 'neon', label: 'Cibernético / Neón' },
  { id: 'dramatic', label: 'Dramático / Claroscuro' },
  { id: 'soft', label: 'Suave / Difuso' },
  { id: 'golden-hour', label: 'Hora Dorada' },
];

export const PERSPECTIVES = [
  { 
    id: 'eye-level', 
    label: 'Nivel del ojo', 
    description: 'Vista natural a la altura del producto.',
    icon: 'Eye'
  },
  { 
    id: 'top-down', 
    label: 'Cenital / Flat Lay', 
    description: 'Desde arriba. Ideal para sets minimalistas.',
    icon: 'ChevronDown'
  },
  { 
    id: 'low-angle', 
    label: 'Contrapicado', 
    description: 'Desde abajo. Hace que el producto se vea imponente.',
    icon: 'ChevronUp'
  },
  { 
    id: 'macro', 
    label: 'Macro / Detalle', 
    description: 'Enfoque súper cercano para texturas y detalles.',
    icon: 'ZoomIn'
  },
  { 
    id: 'wide', 
    label: 'Gran Angular', 
    description: 'Abarca más paisaje y contexto alrededor.',
    icon: 'MoveHorizontal'
  },
  { 
    id: 'isometric', 
    label: 'Isométrica', 
    description: 'Vista técnica 3D equilibrada y moderna.',
    icon: 'Box'
  },
];

export const ASPECT_RATIOS: { value: AspectRatio; label: string }[] = [
  { value: '1:1', label: 'Cuadrado (1:1)' },
  { value: '16:9', label: 'Panorámico (16:9)' },
  { value: '9:16', label: 'Vertical (9:16)' },
  { value: '4:3', label: 'Estándar (4:3)' },
  { value: '3:4', label: 'Retrato (3:4)' },
];

export const MARKETING_VIBES = [
  { 
    id: 'luxury', 
    label: 'Lujo y Exclusividad', 
    description: 'Tonos oscuros, destellos dorados, minimalismo premium.',
    icon: 'Crown'
  },
  { 
    id: 'trust', 
    label: 'Confianza y Seguridad', 
    description: 'Colores claros, azules, iluminación limpia y honesta.',
    icon: 'ShieldCheck'
  },
  { 
    id: 'excitement', 
    label: 'Energía y Acción', 
    description: 'Colores vibrantes, alto contraste, sensación dinámica.',
    icon: 'Zap'
  },
  { 
    id: 'nature', 
    label: 'Orgánico y Natural', 
    description: 'Texturas de madera, plantas, luz solar suave.',
    icon: 'Leaf'
  },
  { 
    id: 'tech', 
    label: 'Innovación / Tech', 
    description: 'Sombras nítidas, acentos de neón, entorno futurista.',
    icon: 'Cpu'
  },
  { 
    id: 'nostalgia', 
    label: 'Nostalgia / Vintage', 
    description: 'Granulado sutil, colores cálidos, estilo analógico.',
    icon: 'History'
  },
];

export const PHOTO_STYLES = [
  { 
    id: 'raw', 
    label: 'Realismo RAW / Sin Filtros', 
    description: 'Texturas naturales, imperfecciones reales, nitidez orgánica.',
    icon: 'Aperture'
  },
  { 
    id: 'film', 
    label: 'Fotografía de Carrete (Film)', 
    description: 'Grano sutil, colores nostálgicos, luz no perfecta.',
    icon: 'Film'
  },
  { 
    id: 'editorial', 
    label: 'Editorial / Alta Textura', 
    description: 'Enfoque en materiales, contrastes táctiles, estilo revista.',
    icon: 'Layers'
  },
  { 
    id: 'brutalist', 
    label: 'Brutalismo / Crudo', 
    description: 'Fondos de cemento, luz dura y honesta, texturas pesadas.',
    icon: 'Component'
  },
  { 
    id: 'soft-dreamy', 
    label: 'Mood Etéreo / Suave', 
    description: 'Desenfoque orgánico (bokeh), luces difusas, atmósfera onírica.',
    icon: 'Cloud'
  },
  { 
    id: 'street', 
    label: 'Street / Snapshot', 
    description: 'Captura espontánea, sombras naturales, sensación de momento real.',
    icon: 'Camera'
  }
];
