import re

# ===================================================
# ICD-10 Code Mapping (Common Conditions)
# ===================================================

ICD_MAP = {
    "chest pain": ("R07.9", "Chest pain, unspecified"),
    "cough": ("R05", "Cough"),
    "fever": ("R50.9", "Fever, unspecified"),
    "headache": ("R51", "Headache"),
    "fatigue": ("R53.83", "Fatigue"),
    "diabetes": ("E11.9", "Type 2 diabetes mellitus without complications"),
    "hypertension": ("I10", "Essential (primary) hypertension"),
    "bronchitis": ("J20.9", "Acute bronchitis, unspecified"),
    "asthma": ("J45.909", "Unspecified asthma, uncomplicated"),
    "anxiety": ("F41.9", "Anxiety disorder, unspecified"),
    "depression": ("F32.9", "Major depressive disorder, single episode, unspecified"),
    "back pain": ("M54.5", "Low back pain"),
    "nausea": ("R11.0", "Nausea"),
    "vomiting": ("R11.10", "Vomiting, unspecified"),
    "dizziness": ("R42", "Dizziness and giddiness"),
    "shortness of breath": ("R06.02", "Shortness of breath"),
    "abdominal pain": ("R10.9", "Unspecified abdominal pain"),
}

# ===================================================
# Follow-up Action Keywords
# ===================================================

FOLLOWUP_ACTIONS = {
    "x-ray": "Chest X-ray recommended",
    "blood test": "Blood test ordered",
    "follow-up": "Re-evaluation in 3 days",
    "follow up": "Schedule follow-up appointment",
    "monitoring": "Continue monitoring symptoms",
    "rest": "Advise rest and hydration",
    "scan": "Diagnostic imaging scheduled",
    "ecg": "ECG recommended",
    "ultrasound": "Ultrasound examination",
    "specialist": "Referral to specialist",
    "prescription": "Medication prescribed (doctor confirmed)",
}

# ===================================================
# Symptom Keywords for Subjective Section
# ===================================================

SYMPTOM_KEYWORDS = [
    "chest pain", "cough", "fever", "headache", "fatigue",
    "nausea", "vomiting", "dizziness", "shortness of breath",
    "abdominal pain", "back pain", "sore throat", "runny nose",
    "congestion", "chills", "sweating", "weakness",
    "trouble breathing", "tired", "tightness", "heaviness"
]

# ... (Start of function remains the same)

# ===================================================
# Rx Mapping (Condition -> Meds)
# ===================================================

RX_MAP = {
    "hypertension": [
        {"name": "Amlodipine", "dose": "5mg", "freq": "Once daily", "duration": "30 days"},
        {"name": "Lisinopril", "dose": "10mg", "freq": "Once daily", "duration": "30 days"}
    ],
    "chest pain": [
        {"name": "Aspirin", "dose": "81mg", "freq": "Once daily", "duration": "Ongoing"},
        {"name": "Nitroglycerin", "dose": "0.4mg", "freq": "As needed", "duration": "PRN"}
    ],
    "infection": [
        {"name": "Amoxicillin", "dose": "500mg", "freq": "Twice daily", "duration": "7 days"}
    ],
    "fever": [
        {"name": "Acetaminophen", "dose": "500mg", "freq": "Every 6 hours", "duration": "PRN"}
    ],
    "asthma": [
        {"name": "Albuterol Inhaler", "dose": "90mcg", "freq": "Every 4 hours", "duration": "PRN"}
    ]
}

# ===================================================
# SOAP Note Generator Function
# ===================================================

def generate_soap_note(transcript: str):
    """
    Converts consultation transcript into structured SOAP note.
    """
    
    transcript_lower = transcript.lower()
    
    # Pre-process for medical terms (improve detection)
    if "high blood pressure" in transcript_lower:
        transcript_lower += " hypertension"
    if "tightness" in transcript_lower or "heaviness" in transcript_lower:
        transcript_lower += " chest pain"
    if "trouble breathing" in transcript_lower:
        transcript_lower += " shortness of breath"

    # ====================================
    # S - Subjective (Patient Symptoms)
    # ====================================
    
    subjective = []
    
    # Map synonyms to clinical terms
    symptom_map = {
        "trouble breathing": "Shortness Of Breath",
        "hard to breathe": "Shortness Of Breath",
        "tired": "Fatigue",
        "exhausted": "Fatigue",
        "tightness": "Chest Tightness",
        "heaviness": "Chest Heaviness",
        "pain in chest": "Chest Pain"
    }
    
    for word, clinical_term in symptom_map.items():
        if word in transcript_lower:
            if clinical_term not in subjective:
                subjective.append(clinical_term)

    for symptom in SYMPTOM_KEYWORDS:
        if symptom in transcript_lower and symptom not in symptom_map:
            subjective.append(symptom.title())
            
    # Remove duplicates
    subjective = list(set(subjective))
    
    if subjective:
        subjective_text = "Patient reports: " + ", ".join(subjective)
    else:
        subjective_text = "Patient presents with symptoms as discussed during consultation."
    
    # Check for duration mentions
    duration_patterns = [
        r"(\d+)\s+(day|days|week|weeks|month|months)",
        r"for\s+(\d+)\s+(day|days)",
        r"since\s+(yesterday|last week|last month)"
    ]
    
    for pattern in duration_patterns:
        match = re.search(pattern, transcript_lower)
        if match:
            subjective_text += f" (Duration: {match.group(0)})"
            break
    
    # ====================================
    # O - Objective (Clinical Findings)
    # ====================================
    
    objective = []
    
    # Check for vital signs mentions
    if "blood pressure" in transcript_lower or "bp" in transcript_lower:
        objective.append("Blood pressure measured")
    if "temperature" in transcript_lower or "temp" in transcript_lower:
        objective.append("Temperature recorded")
    if "heart rate" in transcript_lower or "pulse" in transcript_lower:
        objective.append("Heart rate assessed")
    if "tachycardia" in transcript_lower:
        objective.append("Mild tachycardia noted")
    if "elevated" in transcript_lower:
        objective.append("Elevated vital signs observed")
    
    # Physical examination findings
    if "check your lungs" in transcript_lower or "examination" in transcript_lower:
        objective.append("Physical examination performed")
    
    if objective:
        objective_text = "; ".join(objective) + "."
    else:
        objective_text = "Vital signs within observable range. Physical examination findings documented."
    
    # ====================================
    # A - Assessment (Clinical Impression)
    # ====================================
    
    assessment_parts = []
    detected_conditions = []
    
    # Check for specific conditions mentioned
    for condition in ["bronchitis", "asthma", "hypertension", "diabetes", "anxiety", "depression", "chest pain"]:
        if condition in transcript_lower:
            assessment_parts.append(f"History/Signs of {condition} noted.")
            detected_conditions.append(condition)
    
    # Medication Compliance
    if "missed" in transcript_lower and ("dose" in transcript_lower or "meds" in transcript_lower):
        assessment_parts.append("Patient indicates non-compliance with current medication regimen.")
    elif "ran out" in transcript_lower:
        assessment_parts.append("Medication adherence issue identified (refill gap).")

    # General assessment based on symptoms
    if "shortness of breath" in transcript_lower or "trouble breathing" in transcript_lower:
         assessment_parts.append("Respiratory distress observed.")
    
    if assessment_parts:
        assessment = " ".join(assessment_parts)
    else:
        assessment = "Clinical assessment pending further evaluation."
    
    # ====================================
    # P - Plan (Treatment & Follow-up)
    # ====================================
    
    plan_actions = []
    suggested_rx = []
    
    # Logic for Rx
    for condition in detected_conditions:
        if condition in RX_MAP:
            suggested_rx.extend(RX_MAP[condition])

    for keyword, action in FOLLOWUP_ACTIONS.items():
        if keyword in transcript_lower:
            plan_actions.append(action)
    
    # Add default plan items if none found
    if not plan_actions:
        plan_actions.append("Continue monitoring symptoms")
        plan_actions.append("Return if symptoms worsen")
    
    plan_text = "\n".join([f"  • {action}" for action in plan_actions])
    
    # ====================================
    # ICD-10 Code Suggestions
    # ====================================
    
    icd_suggestions = []
    
    for keyword, (code, description) in ICD_MAP.items():
        if keyword in transcript_lower:
            icd_suggestions.append({
                "code": code,
                "description": description
            })
    
    # Smart Fallback for Demo
    if not icd_suggestions and "chest pain" in detected_conditions:
         icd_suggestions.append({"code": "R07.9", "description": "Chest pain, unspecified"})
    
    # Limit to top 5 most relevant
    icd_suggestions = icd_suggestions[:5]
    
    # ====================================
    # Format Final SOAP Note
    # ====================================
    
    soap_note = f"""
S (Subjective):
  {subjective_text}

O (Objective):
  {objective_text}

A (Assessment):
  {assessment}

P (Plan):
{plan_text}
"""
    
    return {
        "soap_note": soap_note.strip(),
        "icd_suggestions": icd_suggestions,
        "follow_up_actions": plan_actions,
        "suggested_rx": suggested_rx[:2]
    }


# ====================================
# Test Function (for development)
# ====================================

if __name__ == "__main__":
    # Test with sample transcript
    sample = """
    Patient reports chest pain and mild fever for 3 days.
    Blood pressure is slightly elevated at 140/90.
    Heart rate normal. Physical examination shows no acute distress.
    Doctor recommends chest X-ray and follow-up in 3 days.
    Advised rest and hydration. Patient to monitor symptoms.
    """
    
    result = generate_soap_note(sample)
    
    print(result["soap_note"])
    print("\nICD Suggestions:")
    for icd in result["icd_suggestions"]:
        print(f"  {icd['code']}: {icd['description']}")
