// Firebase: конфиг + мост SDK. Правила Firestore задай в консоли (см. README/заметку).
window.FB_CFG = {
  apiKey: "AIzaSyBCE5B6Tr9Re9YNArWIpnA7fm2al5nlyhE",
  authDomain: "nepuschu-4609c.firebaseapp.com",
  projectId: "nepuschu-4609c",
  storageBucket: "nepuschu-4609c.firebasestorage.app",
  messagingSenderId: "236109657702",
  appId: "1:236109657702:web:c29201bf51313486cd5fa7"
};

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getFirestore, collection, query, orderBy, limit, getDocs, getDoc, setDoc, doc }
  from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

try {
  const app = initializeApp(window.FB_CFG);
  window.FB = {
    db: getFirestore(app),
    collection, query, orderBy, limit, getDocs, getDoc, setDoc, doc
  };
  window.dispatchEvent(new Event('fb-ready'));
} catch (e) { /* офлайн — таблица упадёт в локальный режим */ }
