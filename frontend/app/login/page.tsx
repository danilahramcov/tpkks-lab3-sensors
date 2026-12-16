import Link from 'next/link';
export const metadata = { title: 'Вхід у систему' };
export default function LoginPage() {
  return <section className="mx-auto my-7 max-w-md rounded-3xl border border-slate-200 bg-white p-7 sm:my-12 sm:p-9">
    <span aria-hidden="true" className="mb-6 inline-flex size-11 items-center justify-center rounded-xl bg-slate-100 text-lg text-slate-600">↪</span>
    <h1 className="text-3xl font-bold tracking-tight">Вхід у систему</h1>
    <p id="login-note" className="mt-3 text-sm leading-6 text-slate-600">Авторизація буде доступна у наступних лабораторних роботах. Наразі всі елементи форми заблоковано.</p>
    <form aria-describedby="login-note" className="mt-7 space-y-5">
      <div><label htmlFor="email" className="mb-2 block text-sm font-semibold">Електронна пошта</label>
        <input id="email" name="email" type="email" autoComplete="username" placeholder="name@example.com" disabled className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500 disabled:opacity-70"/></div>
      <div><label htmlFor="password" className="mb-2 block text-sm font-semibold">Пароль</label>
        <input id="password" name="password" type="password" autoComplete="current-password" placeholder="Введіть пароль" disabled className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500 disabled:opacity-70"/></div>
      <button type="button" disabled className="w-full cursor-not-allowed rounded-xl bg-teal-700 px-3 py-3 text-sm font-semibold text-white opacity-50">Авторизація тимчасово недоступна</button>
    </form>
    <Link href="/" className="mt-7 block text-center text-sm font-semibold text-teal-700 hover:underline">← Повернутись на головну</Link>
  </section>;
}
