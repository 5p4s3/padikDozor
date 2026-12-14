// Firebase: конфиг, App Check (опционально), анонимный auth, мост SDK.
window.FB_CFG = {
  apiKey: "AIzaSyBCE5B6Tr9Re9YNArWIpnA7fm2al5nlyhE",
  authDomain: "nepuschu-4609c.firebaseapp.com",
  projectId: "nepuschu-4609c",
  storageBucket: "nepuschu-4609c.firebasestorage.app",
  messagingSenderId: "236109657702",
  appId: "1:236109657702:web:c29201bf51313486cd5fa7"
};

// SITE-ключ reCAPTCHA v3. Пока пусто — App Check НЕ инициализируется.
// Важно: не включай Enforce для Firestore, пока ключ не задеплоен.
const APP_CHECK_SITE_KEY = '';

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getFirestore, collection, query, orderBy, limit, getDocs, getDoc, setDoc, doc }
  from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { getAuth, signInAnonymously, onAuthStateChanged }
  from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { initializeAppCheck, ReCaptchaV3Provider }
  from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app-check.js";

try {
  const app = initializeApp(window.FB_CFG);

  if (APP_CHECK_SITE_KEY) {
    initializeAppCheck(app, {
      provider: new ReCaptchaV3Provider(APP_CHECK_SITE_KEY),
      isTokenAutoRefreshEnabled: true
    });
  }

  const auth = getAuth(app);
  const FB = {
    db: getFirestore(app),
    collection, query, orderBy, limit, getDocs, getDoc, setDoc, doc,
    uid: null, authReady: null, authError: null
  };

  FB.authReady = new Promise((resolve, reject) => {
    onAuthStateChanged(auth, (user) => {
      if (user) {
        const first = !FB.uid;
        FB.uid = user.uid;
        resolve(user.uid);
        if (first) window.dispatchEvent(new Event('fb-auth'));
      } else {
        signInAnonymously(auth).catch((e) => {
          FB.authError = e;
          console.warn('[board] anonymous sign-in failed:', e && e.code, e && e.message);
          reject(e);
        });
      }
    });
  });

  window.FB = FB;
  window.dispatchEvent(new Event('fb-ready'));
} catch (e) {
  console.warn('[board] firebase init failed:', e);
}
