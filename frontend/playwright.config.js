import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir:"./e2e", timeout:90000, workers:1,
  use:{baseURL:"http://127.0.0.1:5174",headless:true,actionTimeout:15000,trace:"retain-on-failure",screenshot:"only-on-failure"},
  webServer:[
    {command:"node ../backend/test/e2e-server.js",url:"http://127.0.0.1:3100/health",timeout:180000,reuseExistingServer:false},
    {command:"npm run dev -- --host 127.0.0.1 --port 5174 --strictPort",url:"http://127.0.0.1:5174",env:{VITE_API_BASE_URL:"http://127.0.0.1:3100"},timeout:30000,reuseExistingServer:false},
  ],
});
