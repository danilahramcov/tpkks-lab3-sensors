'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [
  { href: '/', label: 'Головна' },
  { href: '/dashboard-temp', label: 'Температура' },
  { href: '/dashboard-humidity', label: 'Вологість' },
  { href: '/login', label: 'Вхід' },
];
export default function Navbar() {
  const pathname = usePathname();
  return <header className="border-b border-slate-800 bg-slate-950 text-white">
    <nav aria-label="Основна навігація" className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-8">
      <Link href="/" className="flex items-center gap-3 font-bold tracking-tight">
        <span aria-hidden="true" className="flex size-9 items-center justify-center rounded-lg bg-teal-400 text-slate-950">S</span>
        <span className="text-xl">SensorLab<span className="ml-2 text-xs font-normal text-slate-400">03</span></span>
      </Link>
      <ul className="flex flex-wrap items-center gap-1 text-sm sm:gap-2">
        {links.map(link => <li key={link.href}><Link href={link.href} aria-current={pathname === link.href ? 'page' : undefined}
          className={`block rounded-lg px-3 py-2 transition-colors ${pathname === link.href ? 'bg-slate-800 font-semibold text-teal-300' : 'text-slate-300 hover:bg-slate-900 hover:text-white'}`}>
          {link.label}</Link></li>)}
      </ul>
    </nav>
  </header>;
}
