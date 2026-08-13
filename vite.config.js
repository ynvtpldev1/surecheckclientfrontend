import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import dotenv from 'dotenv'; // Import dotenv


// Load environment variables from .env files
dotenv.config();

export default defineConfig({
  plugins: [react()],
  define: {
    'process.env.REACT_APP_API_URL': JSON.stringify(process.env.REACT_APP_API_URL)
  },
  build: {
    chunkSizeWarningLimit: 3000 // Set this to a higher value
  }
});
