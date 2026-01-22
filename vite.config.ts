import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';

export default defineConfig(({ mode }) => {
    // Safely load env variables, handling permission errors
    let env = {};
    try {
        // Only try to load env if .env file exists
        if (fs.existsSync('.env')) {
            env = loadEnv(mode, '.', '');
        }
    } catch (error) {
        console.warn('Could not load .env file:', error);
        env = {};
    }
    
    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      build: {
        rollupOptions: {
          input: {
            main: './index.html',
            review: './review-standalone.html',
            'voice-assistant-test': './voice-assistant-test.html',
          },
        },
      },
      plugins: [react()],
      define: {
        'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY || ''),
        'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY || '')
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        },
        extensions: ['.mjs', '.js', '.mts', '.ts', '.jsx', '.tsx', '.json']
      },
      json: {
        namedExports: true,
        stringify: false
      }
    };
});
