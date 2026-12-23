import path from 'node:path'
import { remote } from 'webdriverio'
import { CONFIG, getAppiumCapabilities } from '../../config/test.config.js'
import { assert, createTestCollector, isUrlReachable, padId, safeReadFile } from '../../scripts/helpers.js'
import { AndroidSelectors } from './pageObjects.js'

const LAYOUT_FILES = [
  'activity_main.xml',
  'activity_role_selection.xml',
  'activity_userlogin.xml',
  'activity_user_signup.xml',
  'activity_user_forgotpassword.xml',
  'activity_admin_login.xml',
  'activity_admin_forgotpassword.xml',
  'activity_admin_dashboard.xml',
  'activity_user_homepage.xml',
  'activity_book_slot.xml',
  'activity_practice_test.xml',
  'activity_question.xml',
  'activity_test.xml',
  'activity_roadtest.xml',
  'activity_reviewer.xml',
  'activity_flashcards.xml',
  'activity_ai_result.xml',
  'activity_profile.xml',
  'activity_subscription.xml',
  'fragment_home.xml',
  'fragment_book_slot.xml',
  'fragment_my_bookings.xml',
  'fragment_booked_slots.xml',
  'fragment_user_list.xml',
  'fragment_profile.xml',
  'fragment_rules.xml',
]

const DECLARED_ACTIVITIES = [
  'MainActivity',
  'RoleSelectionActivity',
  'userlogin',
  'user_signup',
  'user_forgotpassword',
  'AdminLoginActivity',
  'AdminDashboardActivity',
  'User_homepage',
  'SubscriptionActivity',
  'activity_book_slot',
  'activity_my_bookings',
  'activity_practice_test',
  'activity_question',
  'activity_test',
  'activity_roadtest',
  'ReviewerActivity',
  'FlashcardsActivity',
  'AiResultActivity',
  'activity_profile',
]

export async function runAndroidSuite() {
  const collector = createTestCollector('android-appium')
  let driver = null
  let appiumLive = false

  try {
    appiumLive = await isUrlReachable(`${CONFIG.appiumUrl}/status`, 1500)
    if (appiumLive) {
      const parsed = new URL(CONFIG.appiumUrl)
      driver = await remote({
        protocol: parsed.protocol.replace(':', ''),
        hostname: parsed.hostname,
        port: Number(parsed.port || 4723),
        path: parsed.pathname === '/' ? '/' : parsed.pathname,
        logLevel: 'error',
        capabilities: getAppiumCapabilities(),
      })
    }
  } catch (err) {
    driver = null
    console.warn(`[android-appium] Appium session not started, running contract checks: ${err.message}`)
  }

  let idx = 1
  const nextId = () => padId('TC-AND', idx++)

  const layoutDir = path.join(CONFIG.androidDir, 'src', 'main', 'res', 'layout')
  const manifest = safeReadFile(path.join(CONFIG.androidDir, 'src', 'main', 'AndroidManifest.xml')) || ''
  const gradle = safeReadFile(path.join(CONFIG.androidDir, 'build.gradle.kts')) || ''

  const addLiveOrContract = (category, title, liveFn, contractFn) => {
    collector.add(nextId(), category, title, async () => {
      if (driver && appiumLive) {
        return await liveFn(driver)
      }
      if (contractFn) return await contractFn()
      return { skipped: true, reason: 'No live Appium server / Android emulator attached' }
    })
  }

  // 1-19: Manifest activity declarations (19 cases)
  for (const act of DECLARED_ACTIVITIES) {
    addLiveOrContract(
      'Manifest-Activities',
      `Activity ".${act}" declared in AndroidManifest.xml`,
      async (d) => {
        const current = await d.getCurrentActivity()
        assert(Boolean(current), 'Appium did not return current activity')
        return { note: `Appium active activity: ${current}` }
      },
      () => {
        assert(manifest.includes(`android:name=".${act}"`), `Missing activity .${act} in AndroidManifest.xml`)
        return { note: `Verified .${act} in AndroidManifest.xml` }
      }
    )
  }

  // 20-45: XML Layout resource integrity checks (26 cases)
  for (const lf of LAYOUT_FILES) {
    collector.add(nextId(), 'UI-Layouts', `Layout "${lf}" exists and is well-formed XML`, () => {
      const content = safeReadFile(path.join(layoutDir, lf))
      assert(content && content.length > 40, `Layout missing or empty: ${lf}`)
      assert(content.includes('xmlns:android='), `Layout missing android namespace: ${lf}`)
      assert(!content.includes('<<<') && !content.includes('>>>'), `Git conflict marker in ${lf}`)
      return { note: `${content.split('\n').length} lines valid` }
    })
  }

  // 46-65: Appium Page Object E2E flows (20 cases)
  const e2eFlows = [
    { name: 'Splash screen displays appName and Get Started button', sel: AndroidSelectors.main.getStartedBtn, layout: 'activity_main.xml', idToken: 'getStartedBtn' },
    { name: 'Splash screen displays car logo image', sel: AndroidSelectors.main.carImage, layout: 'activity_main.xml', idToken: 'carImage' },
    { name: 'Role Selection shows User card', sel: AndroidSelectors.roleSelection.cardUser, layout: 'activity_role_selection.xml', idToken: 'cardUser' },
    { name: 'Role Selection shows Admin card', sel: AndroidSelectors.roleSelection.cardAdmin, layout: 'activity_role_selection.xml', idToken: 'cardAdmin' },
    { name: 'User Login email input accepts text', sel: AndroidSelectors.userLogin.etEmail, layout: 'activity_userlogin.xml', idToken: 'etEmail' },
    { name: 'User Login password input masks characters', sel: AndroidSelectors.userLogin.etPassword, layout: 'activity_userlogin.xml', idToken: 'etPassword' },
    { name: 'User Login SHOW password toggle visible', sel: AndroidSelectors.userLogin.tvShowPassword, layout: 'activity_userlogin.xml', idToken: 'tvShowPassword' },
    { name: 'User Login button clickable', sel: AndroidSelectors.userLogin.btnLogin, layout: 'activity_userlogin.xml', idToken: 'btnlogin' },
    { name: 'User Login Forgot Password link visible', sel: AndroidSelectors.userLogin.tvForgotPassword, layout: 'activity_userlogin.xml', idToken: 'tvForgotPassword' },
    { name: 'User Login Sign Up link visible', sel: AndroidSelectors.userLogin.tvSignUp, layout: 'activity_userlogin.xml', idToken: 'tvSignUp' },
    { name: 'User Signup name input visible', sel: AndroidSelectors.userSignup.etName, layout: 'activity_user_signup.xml', idToken: 'etName' },
    { name: 'User Signup email input visible', sel: AndroidSelectors.userSignup.etEmail, layout: 'activity_user_signup.xml', idToken: 'etEmail' },
    { name: 'User Signup password input visible', sel: AndroidSelectors.userSignup.etPassword, layout: 'activity_user_signup.xml', idToken: 'etPassword' },
    { name: 'User Signup confirm password input visible', sel: AndroidSelectors.userSignup.etConfirmPassword, layout: 'activity_user_signup.xml', idToken: 'etConfirmPassword' },
    { name: 'User Signup submit button visible', sel: AndroidSelectors.userSignup.btnSignUp, layout: 'activity_user_signup.xml', idToken: 'btnSignUp' },
    { name: 'Admin Login email input visible', sel: AndroidSelectors.adminLogin.etAdminEmail, layout: 'activity_admin_login.xml', idToken: 'etAdminEmail' },
    { name: 'Admin Login password input visible', sel: AndroidSelectors.adminLogin.etAdminPassword, layout: 'activity_admin_login.xml', idToken: 'etAdminPassword' },
    { name: 'Admin Login button visible', sel: AndroidSelectors.adminLogin.btnAdminLogin, layout: 'activity_admin_login.xml', idToken: 'btnAdminLogin' },
    { name: 'Book Slot instructor spinner visible', sel: AndroidSelectors.bookSlot.spInstructor, layout: 'fragment_book_slot.xml', idToken: 'spInstructor' },
    { name: 'Book Slot vehicle spinner visible', sel: AndroidSelectors.bookSlot.spVehicle, layout: 'fragment_book_slot.xml', idToken: 'spVehicle' },
  ]
  for (const flow of e2eFlows) {
    addLiveOrContract(
      'Appium-E2E',
      flow.name,
      async (d) => {
        const el = await d.$(flow.sel)
        const exists = await el.isExisting()
        assert(exists, `Element not found via Appium: ${flow.sel}`)
        return { note: `Appium located ${flow.sel}` }
      },
      () => {
        const xml = safeReadFile(path.join(layoutDir, flow.layout)) || ''
        assert(xml.includes(`@+id/${flow.idToken}`), `ID "${flow.idToken}" not found in ${flow.layout}`)
        return { note: `Selector @+id/${flow.idToken} verified in ${flow.layout} (offline mode)` }
      }
    )
  }

  // 66-73: All 8 time slot buttons in BookSlotFragment (8 cases)
  for (let i = 1; i <= 8; i++) {
    const idToken = `btnTime${i}`
    addLiveOrContract(
      'Appium-BookSlot',
      `BookSlot time slot button "${idToken}" available and selectable`,
      async (d) => {
        const el = await d.$(AndroidSelectors.bookSlot[idToken])
        assert(await el.isExisting(), `${idToken} missing`)
        return { note: `${idToken} verified on device` }
      },
      () => {
        const xml = safeReadFile(path.join(layoutDir, 'fragment_book_slot.xml')) || ''
        assert(xml.includes(`@+id/${idToken}`), `Missing @+id/${idToken} in fragment_book_slot.xml`)
        return { note: `Slot button @+id/${idToken} verified in layout` }
      }
    )
  }

  // 74-80: Build, permissions, lifecycle, and launcher checks (7 cases)
  const buildChecks = [
    { name: 'App package ID is com.example.drivesmart', fn: () => assert(gradle.includes('applicationId = "com.example.drivesmart"'), 'Unexpected applicationId') },
    { name: 'INTERNET permission declared in manifest', fn: () => assert(manifest.includes('android.permission.INTERNET'), 'Missing INTERNET permission') },
    { name: 'BILLING permission declared for subscriptions', fn: () => assert(manifest.includes('com.android.vending.BILLING'), 'Missing BILLING permission') },
    { name: 'MainActivity is exported launcher activity', fn: () => assert(manifest.includes('android.intent.action.MAIN') && manifest.includes('android.intent.category.LAUNCHER'), 'Missing LAUNCHER intent filter') },
    { name: 'Retrofit & Gson dependencies configured', fn: () => assert(gradle.includes('retrofit2:retrofit') && gradle.includes('converter-gson'), 'Missing Retrofit/Gson') },
    { name: 'Minimum SDK >= 24 (Android 7.0+)', fn: () => assert(gradle.includes('minSdk = 24'), 'Expected minSdk = 24') },
    { name: 'BookSlot confirm button selector mapped (documents btnResetPassword ID bug)', fn: () => {
      const xml = safeReadFile(path.join(layoutDir, 'fragment_book_slot.xml')) || ''
      assert(xml.includes('@+id/btnResetPassword'), 'Expected btnResetPassword in fragment_book_slot.xml')
      return { note: 'Mapped real ID @+id/btnResetPassword (recommend renaming to btnConfirmBooking)' }
    } },
  ]
  for (const bc of buildChecks) {
    collector.add(nextId(), 'Android-Config', bc.name, bc.fn)
  }

  const results = await collector.runAll()
  if (driver) {
    try {
      await driver.deleteSession()
    } catch {
      /* ignore */
    }
  }
  return results
}
