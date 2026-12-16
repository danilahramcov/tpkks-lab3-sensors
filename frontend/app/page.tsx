import Link from 'next/link';
export default function HomePage() {
  return <div>
    <div className="mb-8 flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-widest text-teal-700">
      <span className="size-2 rounded-full bg-teal-500" /> Система моніторингу через API
    </div>
    <section className="grid items-center gap-8 rounded-3xl border border-slate-200 bg-white p-7 sm:p-10 lg:grid-cols-[1.5fr_1fr]">
      <div><p className="mb-3 text-sm text-slate-500">Лабораторна робота №3</p>
        <h1 className="max-w-xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl">Дані давачів.<br /><span className="text-teal-700">Зрозумілий інтерфейс.</span></h1>
        <p className="mt-5 max-w-xl text-base leading-7 text-slate-600">Спостерігайте за температурою та вологістю на динамічних графіках. Два давачі, останні 12 показників сервера й оновлення кожні 10 секунд.</p>
        <Link href="/dashboard-temp" className="mt-7 inline-flex rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800">Переглянути температуру →</Link>
      </div>
      <aside aria-label="Можливості системи" className="rounded-2xl bg-slate-950 p-7 text-white">
        <p className="text-sm text-slate-400">У цьому застосунку</p>
        <div className="mt-6 grid grid-cols-2 gap-6">
          <div><p className="text-4xl font-bold text-teal-300">02</p><p className="mt-2 text-sm text-slate-300">типи давачів</p></div>
          <div><p className="text-4xl font-bold">12</p><p className="mt-2 text-sm text-slate-300">точок на графіку</p></div>
        </div>
        <p className="mt-7 border-t border-slate-700 pt-5 text-sm leading-6 text-slate-300">Дані надходять із NestJS API. Додайте показники через Postman і спостерігайте за оновленням графіків.</p>
      </aside>
    </section>
    <section aria-label="Давачі" className="mt-7 grid gap-5 sm:grid-cols-2">
      {[{href:'/dashboard-temp',title:'Температура',unit:'°C',desc:'Показники температурного давача, графік та історія вимірювань.',color:'bg-orange-50 text-orange-700'},
        {href:'/dashboard-humidity',title:'Вологість',unit:'%',desc:'Додатковий давач із лабораторної №1. Відносна вологість від 0 до 100%.',color:'bg-sky-50 text-sky-700'}].map(s=><Link key={s.href} href={s.href} className="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-teal-400 hover:shadow-sm">
          <span className={`mb-5 inline-flex size-11 items-center justify-center rounded-xl text-lg font-bold ${s.color}`}>{s.unit}</span>
          <h2 className="text-xl font-bold">{s.title} <span className="float-right text-slate-400 group-hover:text-teal-700">↗</span></h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">{s.desc}</p>
      </Link>)}
    </section>
  </div>;
}
