// Firebase: конфиг, App Check, анонимный auth, мост SDK.
window.FB_CFG = {
  apiKey: "AIzaSyBCE5B6Tr9Re9YNArWIpnA7fm2al5nlyhE",
  authDomain: "nepuschu-4609c.firebaseapp.com",
  projectId: "nepuschu-4609c",
  storageBucket: "nepuschu-4609c.firebasestorage.app",
  messagingSenderId: "236109657702",
  appId: "1:236109657702:web:c29201bf51313486cd5fa7"
};

// SITE-ключ reCAPTCHA v3 (шаг 5 ниже). Пока пусто — App Check выключен,
// остальное работает. Секретный ключ сюда НЕ класть — он только в консоли Firebase.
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
    uid: null, authReady: null
  };

  // Входим анонимно (uid сохраняется в браузере между сессиями).
  FB.authReady = new Promise((resolve, reject) => {
    onAuthStateChanged(auth, (user) => {
      if (user) {
        const first = !FB.uid;
        FB.uid = user.uid;
        resolve(user.uid);
        if (first) window.dispatchEvent(new Event('fb-auth'));
      } else {
        signInAnonymously(auth).catch(reject);
      }
    });
  });

  window.FB = FB;
  window.dispatchEvent(new Event('fb-ready'));
} catch (e) { /* офлайн — таблица уйдёт в локальный режим */ }
