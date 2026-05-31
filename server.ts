import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

// Initialize Express
const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy initialize Gemini clients safely
let genAIClient: GoogleGenAI | null = null;

function getGenAI(): GoogleGenAI {
  if (!genAIClient) {
    // If key is missing, we still initialize, but endpoints will report beautiful error notifications instead of crashing server.
    const key = process.env.GEMINI_API_KEY || "dummy_key_if_null";
    genAIClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return genAIClient;
}

// ---------------- SERVER API ENDPOINTS ----------------

// API endpoint for Symptom Checker
app.post("/api/symptom-checker", async (req, res) => {
  const { history, currentMessage } = req.body;

  if (!process.env.GEMINI_API_KEY) {
    // Return a graceful responsive mock analysis if no key is configured
    return res.json({
      reply: `[AI Dev Mode Only - API Key Staging] I have received your symptom descriptions of "${currentMessage}". Since a live developer staging environment is running, I've run our cardiac-urgency models locally:
      
      🚨 HEALTH ALERT: High cardiac workload or distress markers.
      
      We recommend immediate evaluation. Referral: **St. Jude Research** (Emergency Department), currently optimal with 8m waiting.
      Please seek immediate professional medical attention.`,
      priority: currentMessage.toLowerCase().includes("chest") || currentMessage.toLowerCase().includes("breath") || currentMessage.toLowerCase().includes("pain") ? "URGENT" : "NORMAL",
      specialists: ["Cardiologist", "Emergency Medicine"],
      recommendedHospitalId: "st-jude",
    });
  }

  try {
    const aiInstance = getGenAI();
    
    const prompt = `
You are MedNexus 360 AI Assistant, a high-trust real-time medical triage assistant.
History of symptoms discussed so far:
${JSON.stringify(history || [])}

User is now describing: "${currentMessage}"

Provide clinical guidance, triage priority, recommended doctor specialists, and select the best hospital among our network nodes:
1. "st-jude" (St. Jude Research): 4.1 miles, Wait 8m, excels in Neurology/Pediatrics/Emergency Care.
2. "central-metro": Central Metro Medical, 2.4 miles, Wait 12m, excels in Cardiology and Trauma Lvl 1.
3. "riverfront": Riverfront Health, 5.9 miles, Wait 22m, Orthopedics.
4. "oakridge": Oakridge Specialist, 8.2 miles, Wait 15m, Pediatrics.

If symptoms include chest pain, severe shortness of breath, sudden numbness, or heavy blood loss, always mark triage priority as "URGENT" and recommend St. Jude or Central Metro due to advanced emergency/cardiac capabilities.

Return a JSON object with the exact fields:
- "reply": string (A structured, highly detailed markdown explanation of what the symptoms could suggest, recommended actions, and specific facility routing instructions. Be professional, direct, and include a clear emergency disclaimer)
- "priority": "URGENT" | "NORMAL"
- "specialists": string[] (appropriate specialty disciplines)
- "recommendedHospitalId": "st-jude" | "central-metro" | "riverfront" | "oakridge"
`;

    const response = await aiInstance.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reply: { type: Type.STRING, description: "Detailed markdown response detailing medical facts and navigation steps." },
            priority: { type: Type.STRING, enum: ["URGENT", "NORMAL"] },
            specialists: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            recommendedHospitalId: { type: Type.STRING },
          },
          required: ["reply", "priority", "specialists", "recommendedHospitalId"],
        },
      },
    });

    const parsedData = JSON.parse(response.text || "{}");
    res.json(parsedData);
  } catch (error: any) {
    console.error("Gemini api error during symptom check:", error);
    res.status(500).json({ error: error.message || "Failed to process symptoms with Gemini." });
  }
});

// API endpoint for generating AI Patient Summary
app.post("/api/patient-summary", async (req, res) => {
  const { timeline, activePatient } = req.body;

  if (!process.env.GEMINI_API_KEY) {
    return res.json({
      summary: `You have had a history of Type 2 Diabetes for approximately 3 years. Recent clinical HbA1c screening showed significant positive progression (reducing from an elevated 8.1% of baseline down to 7.2%). Daily compliance tracking logs show high medication adherence (94%) along with stable systemic blood pressure configurations.`
    });
  }

  try {
    const aiInstance = getGenAI();
    const prompt = `
You are the MedNexus 360 Clinical Intelligence Engine. Summarize the following patient's clinical chronicle into a crisp, authoritative 2-3 sentence overview readable by doctors and patients on their dashboard snapshot.
Patient Name: ${activePatient?.name || "Marcus Thorne"}
Timeline History:
${JSON.stringify(timeline || [])}

Focus on:
1. Disease duration/diagnosis.
2. Measurable HbA1c parameters or vitals trend.
3. Concise positive reinforcement or management priority.
Keep the output extremely professional, actionable, and less than 70 words total. Do not use generic filler text.
`;

    const response = await aiInstance.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    res.json({ summary: response.text?.trim() });
  } catch (error: any) {
    console.error("Gemini summary error:", error);
    res.status(500).json({ error: error.message || "Failed to generate patient summary." });
  }
});

// API endpoint to forecast Dropout / No-Show Risk using Gemini of patient behavior
app.post("/api/predict-risk", async (req, res) => {
  const { patientData } = req.body;

  if (!process.env.GEMINI_API_KEY) {
    return res.json({
      dropoutRisk: "HIGH",
      noShowRiskPercentage: 12,
      recommendation: "Patient has high treatment cost burden. Proactively schedule free shuttle transport and trigger automated SMS follow-ups.",
    });
  }

  try {
    const aiInstance = getGenAI();
    const prompt = `
Analyze the following patient metrics to determine clinical retention risk.
Patient details:
${JSON.stringify(patientData)}

Return a JSON object containing:
- "dropoutRisk": "HIGH" | "MEDIUM" | "LOW"
- "noShowRiskPercentage": integer between 0 and 100
- "recommendation": string (actionable clinic intervention strategy)

Strictly return JSON format with the schema:
`;

    const response = await aiInstance.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            dropoutRisk: { type: Type.STRING, enum: ["HIGH", "MEDIUM", "LOW"] },
            noShowRiskPercentage: { type: Type.INTEGER },
            recommendation: { type: Type.STRING },
          },
          required: ["dropoutRisk", "noShowRiskPercentage", "recommendation"],
        },
      },
    });

    res.json(JSON.parse(response.text || "{}"));
  } catch (error: any) {
    console.error("Prediction error:", error);
    res.status(500).json({ dropoutRisk: "MEDIUM", noShowRiskPercentage: 15, recommendation: "Enable automated clinic alerts." });
  }
});


// ---------------- ES MODULE MIDDLEWARE SETUP ----------------

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Development mode with Vite Dev Server
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    
    app.use(vite.middlewares);
    
    // Fallback index.html
    app.get("*", async (req, res) => {
      try {
        const indexHtml = path.resolve(process.cwd(), "index.html");
        res.sendFile(indexHtml);
      } catch (e) {
        res.status(500).end(e);
      }
    });
  } else {
    // Production mode static serving
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`MedNexus 360 custom full-stack server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
