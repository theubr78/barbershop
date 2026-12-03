/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    future: {
        // Sem hover "grudado" depois do toque no iPhone/Android
        hoverOnlyWhenSupported: true,
    },
    theme: {
        extend: {
            minHeight: {
                // 100dvh acompanha a barra do Safari/Chrome; 100vh é o plano B
                screen: ['100vh', '100dvh'],
            },
            colors: {
                // Identidade Doron Barber (dez/2026)
                vinho: '#470103',
                'vinho-escuro': '#2f0002',
                dourado: '#dba442',
                creme: '#f4f1ec',
                'creme-claro': '#f6efe6',
                tinta: '#1f1a18',
                secundario: '#6a605a',
                linha: '#d6cfc7',

                // Tema antigo (ainda usado em telas do painel não redesenhadas)
                dark: {
                    900: '#0a0a0a',
                    800: '#121212',
                    700: '#1a1a1a',
                    600: '#242424',
                    500: '#2e2e2e',
                },
                accent: {
                    purple: '#8b5cf6',
                    blue: '#3b82f6',
                    gold: '#f59e0b',
                }
            },
            fontFamily: {
                sans: ['Archivo', 'system-ui', 'sans-serif'],
                display: ['Gloock', 'Georgia', 'serif'],
            },
            animation: {
                'fade-in': 'fadeIn 0.3s ease-in-out',
                'slide-up': 'slideUp 0.4s ease-out',
            },
            keyframes: {
                fadeIn: {
                    '0%': { opacity: '0' },
                    '100%': { opacity: '1' },
                },
                slideUp: {
                    '0%': { transform: 'translateY(12px)', opacity: '0' },
                    '100%': { transform: 'translateY(0)', opacity: '1' },
                },
            },
        },
    },
    plugins: [],
}
