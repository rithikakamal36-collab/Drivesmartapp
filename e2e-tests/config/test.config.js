import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
export const ROOT_DIR = path.resolve(__dirname, '..')
export const PROJECT_ROOT = path.resolve(ROOT_DIR, '..')
export const REPORTS_DIR = path.join(ROOT_DIR, 'reports')
export const SCREENSHOTS_DIR = path.join(REPORTS_DIR, 'screenshots')

export const CONFIG = {
  webBaseUrl: process.env.WEB_BASE_URL || 'http://127.0.0.1:5173',
  apiBaseUrl: process.env.API_BASE_URL || 'http://127.0.0.1/drivesmart',
  phpDir: process.env.PHP_BACKEND_DIR || 'C:\\xampp\\htdocs\\drivesmart',
  webAppDir: process.env.WEB_APP_DIR || path.join(PROJECT_ROOT, 'web-app'),
  androidDir: process.env.ANDROID_APP_DIR || path.join(PROJECT_ROOT, 'app'),
  appiumUrl: process.env.APPIUM_URL || 'http://127.0.0.1:4723',
  androidApkPath:
    process.env.ANDROID_APK_PATH ||
    path.join(PROJECT_ROOT, 'app', 'build', 'outputs', 'apk', 'release', 'app-release-unsigned.apk'),
  androidPackage: 'com.example.drivesmart',
  androidMainActivity: '.MainActivity',
  headless: process.env.HEADLESS !== 'false',
  seleniumTimeoutMs: Number(process.env.SELENIUM_TIMEOUT_MS || 12000),
  loadConcurrency: Number(process.env.LOAD_CONCURRENCY || 20),
  loadDurationMs: Number(process.env.LOAD_DURATION_MS || 4000),
  testUser: {
    name: process.env.TEST_USER_NAME || 'E2E Test Driver',
    email: process.env.TEST_USER_EMAIL || 'e2e.driver@drivesmart.test',
    password: process.env.TEST_USER_PASSWORD || 'DriveSmart@2026!',
  },
  testAdmin: {
    email: process.env.TEST_ADMIN_EMAIL || 'admin@drivesmart.test',
    password: process.env.TEST_ADMIN_PASSWORD || 'Admin@2026!',
  },
}

export function getAppiumCapabilities() {
  return {
    platformName: 'Android',
    'appium:automationName': 'UiAutomator2',
    'appium:deviceName': process.env.ANDROID_DEVICE_NAME || 'Android Emulator',
    'appium:platformVersion': process.env.ANDROID_PLATFORM_VERSION || '14',
    'appium:app': CONFIG.androidApkPath,
    'appium:appPackage': CONFIG.androidPackage,
    'appium:appActivity': CONFIG.androidMainActivity,
    'appium:autoGrantPermissions': true,
    'appium:newCommandTimeout': 120,
    'appium:noReset': false,
    'appium:fullReset': false,
  }
}
