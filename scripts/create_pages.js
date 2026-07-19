const fs = require('fs');
const path = require('path');

const pages = [
  { dir: 'leaderboard', title: 'Leaderboard', category: 'Platform' },
  { dir: 'certificates', title: 'Certificates', category: 'Platform' },
  { dir: 'about', title: 'About Us', category: 'Company' },
  { dir: 'blog', title: 'Blog', category: 'Company' },
  { dir: 'affiliate', title: 'Affiliate Program', category: 'Company' },
  { dir: 'careers', title: 'Careers', category: 'Company' },
  { dir: 'contact', title: 'Contact Us', category: 'Company' },
  { dir: 'help', title: 'Help Center', category: 'Support' },
  { dir: 'status', title: 'Platform Status', category: 'Support' }
];

const basePath = path.join(__dirname, '..', 'src', 'app');

pages.forEach(p => {
  const dirPath = path.join(basePath, p.dir);
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }

  const content = `import type { Metadata } from 'next'
import Navbar from '@/components/shared/Navbar'
import Footer from '@/components/shared/Footer'

export const metadata: Metadata = {
  title: '${p.title} | Elvaris',
}

export default function Page() {
  return (
    <>
      <Navbar />
      <main style={{ minHeight: '100vh', paddingTop: '120px', paddingBottom: '80px', background: '#050505', color: '#e5e2e1' }}>
        <div className="container" style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 24px' }}>
          <div className="badge badge-gold" style={{ width: 'fit-content', marginBottom: '16px' }}>
            ${p.category}
          </div>
          <h1 style={{ fontSize: '3rem', fontWeight: 800, marginBottom: '24px', color: '#fff' }}>
            ${p.title}
          </h1>
          <div style={{ background: '#111', border: '1px solid #1a1a1a', borderRadius: '12px', padding: '32px' }}>
             <p style={{ color: '#9CA3AF', fontSize: '1.1rem', lineHeight: 1.7 }}>
                This page is currently under construction. Please check back later.
             </p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
`;

  fs.writeFileSync(path.join(dirPath, 'page.tsx'), content);
  console.log(`Created ${p.dir}/page.tsx`);
});
