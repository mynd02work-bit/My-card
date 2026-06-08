const fs = require('fs');
const path = require('path');
const { initializeApp } = require('firebase/app');
const { getFirestore, doc, updateDoc } = require('firebase/firestore');

// 1. Firebase Config
const firebaseConfig = {
  apiKey: "AIzaSyBoMuabtXq72s3n0HkvwLuLUxIDXpbk3r0",
  authDomain: "flashcardx-3ff01.firebaseapp.com",
  projectId: "flashcardx-3ff01",
  storageBucket: "flashcardx-3ff01.firebasestorage.app",
  messagingSenderId: "273107052831",
  appId: "1:273107052831:web:478dd8bc54068159f9282a"
};

// 2. Read package.json version
const pkgPath = path.join(__dirname, 'package.json');
if (!fs.existsSync(pkgPath)) {
  console.error('[ERROR] package.json khong ton tai!');
  process.exit(1);
}
const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
const version = pkg.version;

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function syncToFirestore() {
  console.log(`[INFO] Dang tu dong cap nhat phien ban v${version} len Firebase Firestore...`);
  try {
    const docRef = doc(db, 'system_config', 'app_version');
    await updateDoc(docRef, {
      version: version,
      download_url: `https://flashcardx.freely.id.vn/app/FlashCard_v${version}.apk`,
      updatedAt: new Date().toISOString()
    });
    console.log(`[SUCCESS] Da tu dong cap nhat phien ban v${version} tren Firebase Firestore thanh cong!`);
    process.exit(0);
  } catch (err) {
    console.error('[ERROR] Khong the tu dong cap nhat Firestore:', err.message);
    process.exit(1);
  }
}

syncToFirestore();
