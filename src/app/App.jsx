import { Link } from 'react-router-dom'

function App() {
    return (
        <main className="min-h-screen bg-slate-50 text-slate-900">
        <section className="mx-auto flex min-h-screen max-w-5xl flex-col justify-center px-6 py-12">
        <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
            Hackathon Nicaragua 2026
        </p>

        <h1 className="text-4xl font-bold text-indigo-700 bg-yellow-200 p-8">ADA</h1>

        <h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
            ADA
        </h1>

        <p className="mt-4 max-w-2xl text-lg text-slate-700">
            Plataforma educativa gamificada para aprender sobre Derechos y Dignidad de la Mujer.
        </p>

        <div className="mt-8 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-xl font-semibold">
                Estado del MVP
            </h2>
            <Link to="/prueba" className="text-indigo-600 underline">
                Ir a la página de prueba
            </Link>
            <p className="mt-2 text-slate-700">
                El MVP se encuentra en un estado inicial, con las siguientes características:
            </p>
            <ul className="mt-4 space-y-2 text-slate-700">
                <li>Base React + Vite creada.</li>
                <li>Tailwind CSS configurado.</li>
                <li>React Router preparado.</li>
                <li>Compatibilidad legacy configurada para build.</li>
            </ul>
        </div>
        </section>
    </main>
    )
}

export default App