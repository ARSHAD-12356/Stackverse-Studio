import '@fontsource-variable/space-grotesk';
import './modern.css';
import { company } from '@/config/client';
import { PremiumPlatform } from './PremiumPlatform';

export const metadata = {
  title: `${company.short} — Premium Smart Real Estate Platform`,
};

export default function Modern() {
  return <PremiumPlatform />;
}
