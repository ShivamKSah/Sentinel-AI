/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./components/**/*.{js,ts,jsx,tsx}",
        "./*.{js,ts,jsx,tsx}",
    ],
    darkMode: 'class',
    theme: {
        extend: {
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
                mono: ['JetBrains Mono', 'monospace'],
            },
            colors: {
                sentinel: {
                    dark: '#0B1220', // Deep Navy / Medical Dark
                    surface: '#0F1C2E', // Slightly lighter navy
                    cyan: '#2EE6A6', // New Primary Accent (Teal-Green -> Trust)
                    green: '#4ADE80', // Low Risk / Safe
                    yellow: '#FACC15', // Medium Risk
                    red: '#EF4444', // High Risk
                    text: '#F1F5F9',
                    muted: '#94A3B8',
                }
            },
            backgroundImage: {
                'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
                'gradient-medical': 'linear-gradient(180deg, #0B1220 0%, #0F1C2E 100%)',
            }
        }
    },
    plugins: [],
}
