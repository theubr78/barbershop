import { defineConfig } from 'vite'
import { configDefaults } from 'vitest/config'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
    plugins: [react()],
    test: {
        globals: true,
        environment: 'jsdom',
        setupFiles: './src/test/setup.js',
        // Apaga clientes e agendamentos do banco: nunca roda com os testes
        exclude: [...configDefaults.exclude, 'src/test/wipe_data.test.js'],
        // Chaves falsas: os testes nunca usam o Firebase real do .env.local
        env: {
            VITE_FIREBASE_API_KEY: 'test-api-key',
            VITE_FIREBASE_AUTH_DOMAIN: 'localhost',
            VITE_FIREBASE_PROJECT_ID: 'demo-test',
            VITE_FIREBASE_STORAGE_BUCKET: 'demo-test',
            VITE_FIREBASE_MESSAGING_SENDER_ID: '0',
            VITE_FIREBASE_APP_ID: 'demo-test',
            VITE_EMAILJS_SERVICE_ID: '',
            VITE_EMAILJS_TEMPLATE_ID: '',
            VITE_EMAILJS_PUBLIC_KEY: '',
            VITE_CALLMEBOT_API_KEY: '',
        },
    },
})
