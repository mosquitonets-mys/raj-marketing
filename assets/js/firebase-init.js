// Firebase modular SDK bootstrap. Include firebase-config.js before this file.
// Firebase config values identify the web app; security must be enforced by Rules.
(async () => {
  const config = window.RM_FIREBASE_CONFIG;
  if (!config || !config.projectId || config.apiKey?.startsWith("YOUR_")) {
    console.info("Firebase not configured yet. Static website mode is active.");
    window.RM_FIREBASE_READY = false;
    return;
  }
  try {
    const appSdk = await import(
      "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js"
    );
    const authSdk = await import(
      "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js"
    );
    const dbSdk = await import(
      "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js"
    );
    const app = appSdk.initializeApp(config);
    window.RM_APP = app;
    window.RM_AUTH = authSdk.getAuth(app);
    window.RM_DB = dbSdk.getFirestore(app);
    window.RM_FIREBASE_SDK = { ...authSdk, ...dbSdk };
    window.RM_FIREBASE_READY = true;
    document.dispatchEvent(new Event("rm:firebase-ready"));
  } catch (error) {
    console.error("Firebase initialization failed", error);
    window.RM_FIREBASE_READY = false;
  }
})();
