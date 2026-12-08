import {defineConfig} from '@playwright/test';
export default defineConfig({
 testDir:'./tests', retries:0, use:{launchOptions:process.env.CHROMIUM_PATH ? {executablePath:process.env.CHROMIUM_PATH} : {},baseURL:process.env.BASE_URL || 'http://127.0.0.1:4173'},
 webServer:process.env.BASE_URL ? undefined : {command:'node tests/server.mjs',url:'http://127.0.0.1:4173',reuseExistingServer:false},
 reporter:'list'
});
