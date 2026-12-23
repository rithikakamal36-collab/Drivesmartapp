/**
 * Appium Page Object selectors mapped to REAL resource IDs in app/src/main/res/layout/*.xml
 */
const PKG = 'com.example.drivesmart'
const rid = (id) => `id=${PKG}:id/${id}`

export const AndroidSelectors = {
  main: {
    layout: 'activity_main.xml',
    carImage: rid('carImage'),
    appName: rid('appName'),
    appQuote: rid('appQuote'),
    getStartedBtn: rid('getStartedBtn'),
  },
  roleSelection: {
    layout: 'activity_role_selection.xml',
    cardAdmin: rid('cardAdmin'),
    cardUser: rid('cardUser'),
  },
  userLogin: {
    layout: 'activity_userlogin.xml',
    tvTitle: rid('tvTitle'),
    tvSubtitle: rid('tvSubtitle'),
    etEmail: rid('etEmail'),
    etPassword: rid('etPassword'),
    tvShowPassword: rid('tvShowPassword'),
    tvForgotPassword: rid('tvForgotPassword'),
    btnLogin: rid('btnlogin'),
    tvSignUp: rid('tvSignUp'),
  },
  userSignup: {
    layout: 'activity_user_signup.xml',
    etName: rid('etName'),
    etEmail: rid('etEmail'),
    etPassword: rid('etPassword'),
    etConfirmPassword: rid('etConfirmPassword'),
    btnSignUp: rid('btnSignUp'),
    tvSignIn: rid('tvSignIn'),
  },
  adminLogin: {
    layout: 'activity_admin_login.xml',
    tvAdminLogin: rid('tvAdminLogin'),
    etAdminEmail: rid('etAdminEmail'),
    etAdminPassword: rid('etAdminPassword'),
    tvShowPassword: rid('tvShowPassword'),
    tvAdminForgotPassword: rid('tvAdminForgotPassword'),
    btnAdminLogin: rid('btnAdminLogin'),
  },
  bookSlot: {
    layout: 'fragment_book_slot.xml',
    calendarView: rid('calendarView'),
    spInstructor: rid('spInstructor'),
    spVehicle: rid('spVehicle'),
    btnTime1: rid('btnTime1'),
    btnTime2: rid('btnTime2'),
    btnTime3: rid('btnTime3'),
    btnTime4: rid('btnTime4'),
    btnTime5: rid('btnTime5'),
    btnTime6: rid('btnTime6'),
    btnTime7: rid('btnTime7'),
    btnTime8: rid('btnTime8'),
    // Note: actual XML ID in fragment_book_slot.xml is btnResetPassword (real defect documented!)
    btnConfirmBooking: rid('btnResetPassword'),
  },
}
