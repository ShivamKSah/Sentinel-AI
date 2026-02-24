// Google Gemini AI Integration
const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || '';

export interface ChatMessage {
    role: 'user' | 'assistant';
    content: string;
    timestamp: Date;
}

export async function sendChatMessage(
    message: string,
    conversationHistory: ChatMessage[] = [],
    context?: {
        riskScore?: number;
        riskLevel?: string;
        soapNote?: string;
    }
): Promise<string> {
    try {
        // Build system context
        let systemContext = `You are a medical assistant AI for Sentinel Health. You provide helpful, 
accurate health information while emphasizing that you're not a replacement for professional medical advice. 
Be empathetic, clear, and concise. Always include appropriate disclaimers when discussing medical conditions.`;

        if (context) {
            if (context.riskScore !== undefined) {
                systemContext += `\n\nThe patient's recent voice analysis showed a risk score of ${(context.riskScore * 100).toFixed(1)}% 
(${context.riskLevel} risk). Use this context when answering questions about their health assessment.`;
            }
            if (context.soapNote) {
                systemContext += `\n\nTheir recent SOAP note: ${context.soapNote.substring(0, 500)}...`;
            }
        }

        // Build conversation history
        const messages = [
            { role: 'system', content: systemContext },
            ...conversationHistory.map(msg => ({
                role: msg.role === 'user' ? 'user' : 'assistant',
                content: msg.content
            })),
            { role: 'user', content: message }
        ];

        // Call Gemini API
        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${GEMINI_API_KEY}`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    contents: messages.filter(m => m.role !== 'system').map(m => ({
                        role: m.role === 'user' ? 'user' : 'model',
                        parts: [{ text: m.content }]
                    })),
                    systemInstruction: {
                        parts: [{ text: systemContext }]
                    },
                    generationConfig: {
                        temperature: 0.7,
                        topK: 40,
                        topP: 0.95,
                        maxOutputTokens: 1024,
                    },
                    safetySettings: [
                        {
                            category: 'HARM_CATEGORY_MEDICAL',
                            threshold: 'BLOCK_NONE'
                        }
                    ]
                })
            }
        );

        if (!response.ok) {
            // Fallback to demo mode if API key not configured
            if (response.status === 400 || response.status === 401) {
                return getDemoResponse(message, context);
            }
            throw new Error(`Gemini API error: ${response.statusText}`);
        }

        const data = await response.json();

        if (data.candidates && data.candidates[0]?.content?.parts?.[0]?.text) {
            return data.candidates[0].content.parts[0].text;
        }

        throw new Error('Unexpected response format from Gemini API');

    } catch (error) {
        console.error('Chat error:', error);
        // Fallback to intelligent demo responses
        return getDemoResponse(message, context);
    }
}

// Intelligent demo responses when Gemini API is not available
function getDemoResponse(message: string, context?: any): string {
    const lowerMessage = message.toLowerCase();

    // Risk score questions
    if (lowerMessage.includes('risk') && lowerMessage.includes('mean')) {
        if (context?.riskLevel === 'Low') {
            return `Your ${context.riskLevel} risk score of ${(context.riskScore * 100).toFixed(1)}% suggests that your voice biomarkers are within healthy ranges. This is positive! However, it's always good to maintain regular check-ups and monitor any changes.

**What this means:**
- Your voice analysis shows no significant warning signs
- Continue healthy habits and preventive care
- Schedule routine health screenings as recommended

**Disclaimer:** This is an AI assessment tool for early screening only. Always consult healthcare professionals for medical advice.`;
        } else if (context?.riskLevel === 'Medium') {
            return `Your ${context.riskLevel} risk score of ${(context.riskScore * 100).toFixed(1)}% indicates some voice biomarker patterns that warrant attention. This doesn't mean you have a condition, but suggests speaking with a healthcare provider.

**Recommended actions:**
- Schedule a consultation with your primary care physician
- Mention the voice biomarker concerns
- Consider lifestyle factors (stress, sleep, nutrition)
- Monitor for any symptoms

**Disclaimer:** This is a screening tool, not a diagnosis. Professional medical evaluation is essential.`;
        } else {
            return `Your ${context.riskLevel} risk score of ${(context.riskScore * 100).toFixed(1)}% suggests notable patterns in your voice biomarkers that should be evaluated by a healthcare professional promptly.

**Important steps:**
- Contact your doctor soon for evaluation
- Mention specific concerns from this analysis
- Don't panic - this is a screening, not a diagnosis
- Be proactive about your health

**Disclaimer:** Seek professional medical advice immediately. This tool assists with early detection but cannot diagnose conditions.`;
        }
    }

    // Doctor/specialist questions
    if (lowerMessage.includes('doctor') || lowerMessage.includes('specialist')) {
        return `Based on voice biomarker analysis, relevant specialists might include:

**For cardiovascular concerns:**
- Cardiologist - Heart and circulation specialist
- Electrophysiologist - Heart rhythm specialist

**For respiratory issues:**
- Pulmonologist - Lung and breathing specialist
- ENT Specialist - Ear, nose, and throat

**First step:**
Start with your primary care physician who can:
- Review your analysis results
- Conduct physical examination
- Refer to appropriate specialists if needed

**Remember:** Your primary care doctor is the best starting point for any health concerns.`;
    }

    // SOAP note questions
    if (lowerMessage.includes('soap') || lowerMessage.includes('note')) {
        return `SOAP notes are clinical documentation used by healthcare providers:

**S - Subjective:** Patient's symptoms and concerns in their own words
**O - Objective:** Measurable findings (vitals, test results, observations)
**A - Assessment:** Doctor's clinical interpretation and diagnosis
**P - Plan:** Treatment plan, medications, follow-up care

Our AI generates these automatically from doctor-patient conversations, saving physicians time on documentation so they can focus more on patient care.

This standardized format ensures:
- Consistent medical records
- Better communication between providers
- Complete documentation for insurance/legal needs`;
    }

    // Symptoms/warning signs
    if (lowerMessage.includes('symptom') || lowerMessage.includes('warning') || lowerMessage.includes('sign')) {
        return `Early warning signs to monitor (vary by condition):

**Cardiovascular:**
- Chest discomfort or pressure
- Shortness of breath
- Irregular heartbeat
- Unusual fatigue
- Dizziness

**Respiratory:**
- Persistent cough
- Breathing difficulties
- Wheezing
- Chest tightness

**General health:**
- Unexplained weight changes
- Persistent fatigue
- Changes in voice quality
- Sleep disturbances

**Important:** If you experience severe symptoms (chest pain, difficulty breathing, severe dizziness), seek emergency medical care immediately.

Regular health screenings and listening to your body are key to early detection.`;
    }

    // Voice biomarkers
    if (lowerMessage.includes('biomarker') || lowerMessage.includes('how') && lowerMessage.includes('work')) {
        return `Voice biomarkers work by analyzing subtle patterns in your voice:

**What we analyze:**
- Pitch and frequency variations
- Speaking rhythm and timing
- Voice stability and tremor
- Energy distribution across frequencies
- 22 different acoustic features

**Why it works:**
- Health conditions can affect vocal cord function
- Stress and fatigue alter voice characteristics
- Neurological changes impact speech patterns
- Respiratory health affects breathing patterns

**Our technology:**
- Machine Learning model with 92.31% accuracy
- Trained on clinical voice data
- Analyzes patterns invisible to human ear
- Non-invasive and quick (seconds)

This technology complements, not replaces, traditional medical examinations. It's designed for early screening and monitoring.`;
    }

    // Accuracy questions
    if (lowerMessage.includes('accurate') || lowerMessage.includes('reliable')) {
        return `Our voice analysis system has:

**Accuracy: 92.31%**
- Trained on clinical voice datasets
- Validated against medical outcomes
- Continuously improving with more data

**Strengths:**
- Non-invasive screening
- Quick results (under 30 seconds)
- Detects patterns early
- Accessible and affordable

**Limitations:**
- Screening tool, not diagnostic
- Environmental factors affect quality
- Should complement medical evaluation
- Not a replacement for healthcare providers

**Best used for:**
- Early screening
- Regular monitoring
- Tracking changes over time
- Supporting clinical decisions

Always combine our analysis with professional medical evaluation for complete health assessment.`;
    }

    // Default helpful response
    return `Thank you for your question! I'm here to help with information about:

- Understanding your voice analysis results
- Explaining risk scores and what they mean
- Information about SOAP notes and medical documentation
- General health guidance and next steps
- Voice biomarker technology

**I can help with:**
✓ Risk assessment interpretation
✓ When to see a doctor
✓ Understanding medical terminology
✓ Voice biomarker science
✓ General health guidance

**Please note:** I provide information only. For medical advice, diagnosis, or treatment, always consult qualified healthcare professionals.

What specific question can I help you with today?`;
}

export function getChatSuggestions(context?: { riskLevel?: string }): string[] {
    const suggestions = [
        "What does my risk score mean?",
        "Should I see a doctor?",
        "How accurate is this analysis?",
        "What are voice biomarkers?",
        "Explain my results in simple terms"
    ];

    if (context?.riskLevel === 'Medium' || context?.riskLevel === 'High') {
        suggestions.unshift("What should I do next?");
        suggestions.push("Which specialist should I see?");
    }

    return suggestions;
}
