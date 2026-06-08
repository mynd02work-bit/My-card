const fs = require('fs');
const path = require('path');

// 1. Doc phien ban tu package.json
const pkgPath = path.join(__dirname, 'package.json');
if (!fs.existsSync(pkgPath)) {
  console.error('[ERROR] package.json khong ton tai!');
  process.exit(1);
}
const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
const version = pkg.version;

// 2. Tinh toan versionCode tu version (Major * 10000 + Minor * 100 + Patch)
const parts = version.split('.').map(Number);
const code = parts[0] * 10000 + parts[1] * 100 + (parts[2] || 0);

// 3. Dong bo vao android/app/build.gradle
const gradlePath = path.join(__dirname, 'android', 'app', 'build.gradle');
if (fs.existsSync(gradlePath)) {
  let content = fs.readFileSync(gradlePath, 'utf8');
  
  // Thay the versionCode va versionName
  content = content
    .replace(/versionCode \d+/, `versionCode ${code}`)
    .replace(/versionName \".*\"/, `versionName "${version}"`);
    
  fs.writeFileSync(gradlePath, content, 'utf8');
  console.log(`[INFO] Dong bo thanh cong vao build.gradle (versionCode: ${code}, versionName: "${version}")`);
} else {
  console.log('[WARN] Khong tim thay android/app/build.gradle de dong bo.');
}
