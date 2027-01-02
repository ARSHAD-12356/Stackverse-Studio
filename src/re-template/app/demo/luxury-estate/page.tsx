import '@fontsource-variable/cormorant-garamond';
import '@fontsource-variable/cormorant-garamond/wght-italic.css';
import '@fontsource-variable/inter';
import './luxury.css';
import { company, heights } from '@/config/client';
import { ProfessionalPlatform } from './ProfessionalPlatform';

export const metadata = {
  title: `${company.short} — Professional Estate | ${heights.name} & Plotted Townships`,
};

export default function Estate() {
  return <ProfessionalPlatform />;
}
