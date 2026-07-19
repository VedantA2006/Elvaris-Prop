const fs = require('fs');
const path = require('path');

const files = [
  path.join(__dirname, '..', 'src', 'app', 'login', 'page.tsx'),
  path.join(__dirname, '..', 'src', 'app', 'register', 'page.tsx')
];

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  
  if (content.includes('export default function') && !content.includes('<Suspense')) {
    // Basic substitution
    content = content.replace("export default function LoginPage() {", "import { Suspense } from 'react'\n\nfunction LoginContent() {");
    content = content.replace("export default function RegisterPage() {", "import { Suspense } from 'react'\n\nfunction RegisterContent() {");
    
    if (file.includes('login')) {
      content += `\nexport default function LoginPage() {
  return (
    <Suspense fallback={<div style={{minHeight:'100vh',background:'#0A0A0A'}} />}>
      <LoginContent />
    </Suspense>
  )
}\n`;
    } else {
      content += `\nexport default function RegisterPage() {
  return (
    <Suspense fallback={<div style={{minHeight:'100vh',background:'#0A0A0A'}} />}>
      <RegisterContent />
    </Suspense>
  )
}\n`;
    }
    
    fs.writeFileSync(file, content);
    console.log(`Wrapped ${file} in Suspense`);
  }
});
