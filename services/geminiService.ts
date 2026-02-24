import { GoogleGenAI, Type } from "@google/genai";

// Initialize Gemini
const apiKey = process.env.API_KEY || '';
let ai: GoogleGenAI | null = null;

if (apiKey) {
  ai = new GoogleGenAI({ apiKey });
}

export interface SoapNote {
  subjective: string[];
  objective: string[];
  assessment: string;
  plan: string[];
  suggestedPrescriptions: string[];
  patientSummary: string;
  riskLevel: 'Low' | 'Moderate' | 'High';
}

export const generateClinicalNote = async (transcript: string): Promise<SoapNote | null> => {
  if (!ai) {
    console.warn("Gemini API Key not found. Returning mock data for UI demo.");
    return mockSoapNote(transcript);
  }

  try {
    const model = ai.models;
    const response = await model.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Act as a clinical AI scribe. Analyze the following patient transcript and generate a structured SOAP note draft for doctor review.
      
      Transcript: "${transcript}"
      
      Requirements:
      1. Extract subjective symptoms.
      2. Identify objective observations (vitals, visible signs).
      3. Draft an assessment.
      4. Suggest a plan.
      5. Suggest 2-3 potential medications/prescriptions based on the condition (mark as suggestions).
      6. Write a simple, non-medical jargon summary for the patient.
      
      Output JSON only.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            subjective: { type: Type.ARRAY, items: { type: Type.STRING } },
            objective: { type: Type.ARRAY, items: { type: Type.STRING } },
            assessment: { type: Type.STRING },
            plan: { type: Type.ARRAY, items: { type: Type.STRING } },
            suggestedPrescriptions: { type: Type.ARRAY, items: { type: Type.STRING } },
            patientSummary: { type: Type.STRING },
            riskLevel: { type: Type.STRING, enum: ['Low', 'Moderate', 'High'] }
          }
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as SoapNote;
    }
    return null;

  } catch (error) {
    console.error("Gemini API Error:", error);
    return mockSoapNote(transcript);
  }
};

const mockSoapNote = (text: string): SoapNote => {
  const isHighRisk = text.toLowerCase().includes('pain') || text.toLowerCase().includes('heart');
  
  return {
    subjective: [
      "Patient reports chest tightness and shortness of breath.",
      "Symptoms persist for 2 days, worse when lying down.",
      "History of hypertension acknowledged."
    ],
    objective: [
      "Observed mild distress during conversation.",
      "Voice prosody indicates fatigue.",
      "Transcript implies potential orthopnea."
    ],
    assessment: isHighRisk ? "Suspected angina or cardiovascular strain. Needs immediate workup." : "Respiratory infection vs. mild hypertension exacerbation.",
    plan: [
      "Order 12-lead ECG immediately.",
      "Check Troponin T levels.",
      "Schedule Echocardiogram."
    ],
    suggestedPrescriptions: [
      "Aspirin 81mg (Daily)",
      "Nitroglycerin SL (PRN for chest pain)",
      "Lisinopril 10mg (Adjust dosage)"
    ],
    patientSummary: "You mentioned having chest tightness and trouble breathing when lying down. Based on your history, we need to rule out heart strain. I am ordering some heart tests today.",
    riskLevel: isHighRisk ? 'High' : 'Moderate'
  };
};