import axios from 'axios';

// API Configuration
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 60000, // 60 seconds for ML models
});

// ============================================
// Health Check
// ============================================

export const checkHealth = async () => {
    const response = await api.get('/health');
    return response.data;
};

export const checkModelsStatus = async () => {
    const response = await api.get('/models/status');
    return response.data;
};

// ============================================
// MODULE 1: Voice Risk Prediction
// ============================================

export const predictVoiceRisk = async (audioFile: File) => {
    const formData = new FormData();
    formData.append('file', audioFile);

    const response = await api.post('/predict-risk', formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });

    return response.data;
};

// ============================================
// MODULE 2: Clinical Copilot
// ============================================

export const transcribeAudio = async (audioFile: File) => {
    const formData = new FormData();
    formData.append('file', audioFile);

    const response = await api.post('/transcribe-audio', formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });

    return response.data;
};

export const generateSOAPNote = async (transcript: string) => {
    const response = await api.post('/generate-soap', {
        transcript: transcript,
    });

    return response.data;
};

// ============================================
// Error Handling Helper
// ============================================

export const handleAPIError = (error: any) => {
    if (error.response) {
        // Server responded with error
        return error.response.data?.detail || 'Server error occurred';
    } else if (error.request) {
        // Request made but no response
        return 'Cannot connect to server. Make sure backend is running.';
    } else {
        return error.message;
    }
};

export default api;
