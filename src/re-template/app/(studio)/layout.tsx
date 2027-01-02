import localFont from 'next/font/local';
import { studio } from '@/config/templates';
import './studio.css';
import { Header, Footer } from '@/components/studio/Chrome';

const sans = localFont({
  src: '../../../public/stackverse/studio-sans.woff2',
  weight: '200 800',
  variable: '--studio-sans',
});
const serif = localFont({
  src: '../../../public/stackverse/studio-serif.woff2',
  weight: '400',
  style: 'italic',
  variable: '--studio-serif',
});

export const metadata = { icons: { icon: studio.icon } };

export default function StudioLayout({children}:{children:React.ReactNode}) {
  return <div className={['studio', sans.variable, serif.variable].join(' ')} id="home">
    <a className="skip" href="#content">Skip to content</a>
    <Header/>
    <main id="content">{children}</main>
    <Footer/>
  </div>
}
