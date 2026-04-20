
import { GoogleGenAI, GenerateContentResponse, ThinkingLevel } from "@google/genai";
import { AspectRatio } from "../constants";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export async function generateRefinedPrompt(
  productImageBase64: string,
  styleImageBase64: string | null,
  aspectRatio: string,
  lighting: string,
  perspective: string,
  marketingVibe: string,
  photoStyle: string,
  decorStyle: string,
  includeModels: boolean
): Promise<string> {
  try {
    const parts: any[] = [];
    
    const productData = productImageBase64.includes(',') ? productImageBase64.split(',')[1] : productImageBase64;

    parts.push({
      text: `Eres un director de arte y fotógrafo profesional. 
      Analiza la imagen del producto. Genera un prompt para una IA de imagen que cree un entorno fotorrealista.

      REGLA DE ORO: El producto, logotipos y tipografía DEBEN mantenerse IDÉNTICOS. No los modifiques.

      ESTILO VISUAL REQUERIDO: ${photoStyle}. 
      - CRÍTICO: Evita el look "perfecto, liso y plástico" típico de la IA básica.
      - PRIORIDAD: Enfatiza texturas tangibles, micro-detalles, imperfecciones naturales de los materiales y un grano cinematográfico sutil.
      - Buscamos un resultado que parezca una fotografía real de alta gama, no un render digital.

      Parámetros técnicos:
      - Relación de aspecto: ${aspectRatio}
      - Iluminación: ${lighting}
      - Perspectiva: ${perspective}
      - Sensación de Marketing: ${marketingVibe}
      - Estilo de Decoración de Interiores: ${decorStyle !== 'none' ? decorStyle : 'Ambiente de estudio neutro o exterior según el producto'}
      - Presencia Humana/Animal: ${includeModels ? 'Añade personas, manos o animales interactuando de forma natural y orgánica con el producto (lifestyle photography). El enfoque principal sigue siendo el producto.' : 'SÓLO el producto, sin personas ni animales visibles.'}
      
      ${styleImageBase64 ? "Inspírate en la atmósfera y color de la segunda imagen, pero aplica el estilo de textura: " + photoStyle : "Crea una escena que evoque " + marketingVibe + " con un acabado de " + photoStyle + "."}
      
      Describe el entorno con precisión táctil: superficies realistas, polvo ambiental sutil si es necesario, sombras naturales no perfectas, y una profundidad de campo orgánica.
      
      Devuelve SOLO el prompt en INGLÉS.`
    });

    parts.push({
      inlineData: {
        mimeType: "image/jpeg",
        data: productData
      }
    });

    if (styleImageBase64) {
      const styleData = styleImageBase64.includes(',') ? styleImageBase64.split(',')[1] : styleImageBase64;
      parts.push({
        inlineData: {
          mimeType: "image/jpeg",
          data: styleData
        }
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash", // Using a highly stable model to avoid hanging
      contents: { parts },
    });

    return response.text || "Professional studio shot of the product, realistic lighting, high detail, commercial photography style.";
  } catch (error) {
    console.error("Error in generateRefinedPrompt:", error);
    return "Professional studio shot of the product, realistic lighting, high detail, commercial photography style.";
  }
}

export async function generateNanoBananaImage(
  prompt: string,
  aspectRatio: AspectRatio,
  productImageBase64: string
): Promise<string | null> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: productImageBase64.split(',')[1]
            }
          },
          {
            text: `Using this product image, generate a new professional product shot based on this prompt: ${prompt}`,
          },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio: aspectRatio,
          imageSize: "1K"
        },
      },
    });

    if (!response.candidates || response.candidates.length === 0) return null;

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error) {
    console.error("Error in generateNanoBananaImage:", error);
    return null;
  }
}

export async function refineGeneratedImage(
  instructions: string,
  baseImageBase64: string,
  aspectRatio: AspectRatio
): Promise<string | null> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: baseImageBase64.split(',')[1]
            }
          },
          {
            text: `Refine and edit this image according to these instructions: ${instructions}. Keep the main product and general composition consistent.`,
          },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio: aspectRatio,
          imageSize: "1K"
        },
      },
    });

    if (!response.candidates || response.candidates.length === 0) return null;

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error) {
    console.error("Error in refineGeneratedImage:", error);
    return null;
  }
}

export async function identifyProduct(productImageBase64: string): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash", // Using stable model
      contents: {
        parts: [
          {
            text: "Dime qué producto es este en 1 o 2 palabras máximo para usarlo como nombre de archivo (ej: 'zapatillas-running', 'lata-refresco', 'perfume-lujo'). Responde SOLO con esas palabras separadas por guiones.",
          },
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: productImageBase64.includes(',') ? productImageBase64.split(',')[1] : productImageBase64
            }
          }
        ]
      },
    });

    return response.text?.trim().toLowerCase().replace(/\s+/g, '-') || 'producto-ai';
  } catch (error) {
    console.error("Error identifying product:", error);
    return 'producto-ai';
  }
}
