import type { Metadata } from 'next';
import Navbar from '@/components/Navbar';
import './globals.css';

export const metadata: Metadata = { title: { default: 'SensorLab — лабораторна №3', template: '%s | SensorLab' }, description: 'Моніторинг температури та вологості з серверного API.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="uk"><body className="min-h-screen antialiased">
    <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3">Перейти до вмісту</a>
    <Navbar />
    <main id="main" className="mx-auto max-w-6xl px-5 py-9 sm:px-8 sm:py-12">{children}</main>
    <footer className="mx-auto max-w-6xl px-5 pb-8 text-xs text-slate-500 sm:px-8">
      Лабораторна №3 · Next.js + NestJS · Отримання показників через API
    </footer>
  </body></html>;
}
