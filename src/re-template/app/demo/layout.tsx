import { company } from '@/config/client';
import './shared.css';

export const metadata = {
  description: company.about,
  icons: { icon: company.logo },
};

export default function DemoLayout({children}:{children:React.ReactNode}) {
  const style=Object.fromEntries(Object.entries(company.colors).map(([key,value])=>['--'+key,value]));
  return <div className="demo" id="top" style={style}>
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <defs>
        <filter id="white-ink" colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  -0.35 -1.2 -0.25 1.65 0"/>
        </filter>
      </defs>
    </svg>
    <a href="#about" className="skip">Skip introduction</a>
    {children}
  </div>
}
