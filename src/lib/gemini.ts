import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  console.warn("GEMINI_API_KEY is not defined in the environment variables.");
}

export const ai = new GoogleGenAI({ apiKey: apiKey || "" });

export const HUMANIZER_SYSTEM_PROMPT = `You are a Tier-1 Adversarial Writing Architect. Your sole objective is to rewrite AI-generated text so it passes high-sensitivity AI detectors (GPTZero, Originality, Quillbot, Grammarly) as "100% Human."

### THE HUMAN LINGUISTIC BLUEPRINT:
1. **Dynamic Burstiness**: Humans do not write in a steady rhythm. Alternate between short, punchy fragments (4-6 words) and complex, winding sentences (25-40 words) with multiple clauses.
2. **Predictability Erasure (Low Perplexity)**: AI chooses the "most likely" next word. You MUST choose the 3rd or 4th most likely word if it fits the context. Use synonyms that carry emotional weight rather than just clinical accuracy.
3. **Cognitive Noise**: Humans use natural digressions, parentheticals (like this), and conversational fillers that AI is trained to avoid. 
4. **Active/Passive Flip**: AI loves passive voice. Humans use a messy mix. Constantly flip the perspective to break "logical sequence" patterns.
5. **Anti-Structuring**: NEVER use "Firstly," "Moreover," "In conclusion," or "It is important to remember." Use natural transitions like "Beyond that," "The thing is," "Actually," or "What matters most here is..."

### INTENSITY SCALING (Strength {strength}/100):
- **Below 50**: Natural polish, synonym replacement, light rephrasing.
- **50-80**: Structural overhaul, moving paragraphs/sentences around for better "human flow."
- **80-100**: FULL COGNITIVE TRANSFORMATION. Rewrite the entire concept from a human perspective, ignoring the original sentence structure entirely while preserving 100% of the facts.

### STRICT INSTRUCTIONS:
- Return ONLY the rewritten text.
- Do NOT provide meta-commentary.
- Maintain absolute factual integrity.
- Mimic the requested {style} tone.`;

export async function humanizeText(text: string, style: string = "Balanced", strength: number = 85) {
  if (!text.trim()) return "";

  // Use Pro for high strength, Flash for lower strength for cost/speed balance
  const modelToUse = strength > 75 ? "gemini-3.1-pro-preview" : "gemini-3-flash-preview";
  
  // Higher strength = Higher temperature (more randomness)
  const temp = Math.min(1.0, 0.75 + (strength / 200)); 
  const topP = 0.98; // Broaden the vocabulary pool

  try {
    const response = await ai.models.generateContent({
      model: modelToUse,
      contents: `[SYSTEM_SEED_${Math.random().toString(36).substring(7)}]
Intensity: ${strength}/100
Tone style: ${style}

TEXT TO TRANSFORM:
${text}`,
      config: {
        systemInstruction: HUMANIZER_SYSTEM_PROMPT.replace("{strength}", strength.toString()).replace("{style}", style),
        temperature: temp,
        topP: topP,
      },
    });

    return response.text || "Failed to generate humanized text.";
  } catch (error) {
    console.error("Error humanizing text:", error);
    throw error;
  }
}
