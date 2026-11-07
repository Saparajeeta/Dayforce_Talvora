import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.ts',
  use: { baseURL: 'http://localhost:5173' },
  webServer: [
    {
      command:
        'TALVORA_LLM_API_KEY= PYTHONPATH=backend python -m uvicorn talvora.main:app --host 0.0.0.0 --port 8000',
      url: 'http://localhost:8000/health/live',
      reuseExistingServer: !process.env.CI,
    },
    {
      command: 'npm run dev -- --port 5173 --strictPort',
      url: 'http://localhost:5173',
      reuseExistingServer: !process.env.CI,
    },
  ],
  reporter: 'list',
});
