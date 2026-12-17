export const en = {
  app: { name: "Specified Nihon-go Skills", short: "SNS", tagline: "A private, mastery-based path to JLPT N4, JFT-Basic A2 and SSW Food Manufacturing." },
  nav: { dashboard: "Dashboard", learn: "Learn", curriculum: "Curriculum", review: "Review", exams: "Exam Center", ssw: "SSW Center", progress: "Progress", settings: "Settings", more: "More", main: "Main navigation" },
  welcome: { cta: "Sign in to continue" },
  signIn: {
    title: "Sign in", note: "This is a private application. Only its owner can sign in.", google: "Continue with Google",
    errors: {
      not_configured: "Sign-in is not set up yet. Add the environment variables listed in the README, then redeploy.",
      wrong_email: "This Google account is not allowed to use SNS.",
      unverified: "This account's email is not verified.",
      wrong_provider: "Sign in with Google. Password accounts are not accepted.",
      sign_in_failed: "Google sign-in could not start. Try again.",
    },
    signOutFirst: "Sign out and use another account",
  },
  common: { signOut: "Sign out", loading: "Loading…", errorTitle: "Something went wrong", errorBody: "The page could not be loaded. Your data is unchanged.", retry: "Try again", notFound: "This page does not exist.", home: "Go to dashboard", skip: "Skip to content" },
  dashboard: {
    title: "Dashboard", greeting: "Welcome", target: "Daily study target", minutes: "minutes",
    mastery: "Mastery rule", masteryRule: "Score at least {score}% and answer every critical question correctly.",
    goals: "Learning goals", noGoals: "No goal selected yet.", chooseGoals: "Choose your goals",
    curriculum: "Published lessons", noLessons: "No lessons are published yet. Curriculum tools arrive in Phase 2.",
    targetDate: "Target date", noDate: "No date set",
  },
  soon: {
    heading: "Not built yet", phase: "Arrives in Phase {n}.",
    learn: "Lessons and the lesson workspace.", curriculum: "Courses, modules, lessons and their prerequisites.",
    review: "Spaced reviews and your mistake notebook.", exams: "JLPT N4 and JFT-Basic A2 practice and mock exams.",
    ssw: "The Food and Beverage Manufacturing track.", progress: "Study history and performance analysis.",
  },
  settings: {
    title: "Settings", language: "Language and display", uiLocale: "Interface language", explanationLocale: "Explanation language",
    furigana: "Show furigana", romaji: "Show romaji", study: "Study policy", minScore: "Minimum mastery score (%)",
    minScoreHint: "85 or higher. Critical questions always require 100%.", dailyMin: "Daily minimum (minutes)", dailyMax: "Daily maximum (minutes)",
    timezone: "Time zone", goals: "Learning goals", targetDate: "Target date (optional)", save: "Save settings", saving: "Saving…",
    saved: "Settings saved.", invalid: "Check the highlighted values.", failed: "Settings could not be saved. Try again.",
    range: "Outside the allowed range.", order: "The maximum must not be lower than the minimum.",
  },
  tracks: { jlpt_n4: "JLPT N4", jft_a2: "JFT-Basic A2", ssw_food: "SSW Food Manufacturing" },
};
export type Messages = typeof en;
