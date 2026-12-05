import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, ShieldCheck, User } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { Button, Logo } from '../components/ui'
import { DemoSwitcher } from '../components/AppShell'

export default function Login() {
  const { academy, login } = useApp()
  const navigate = useNavigate()

  const enter = (role: 'admin' | 'student') => {
    login(role)
    navigate(role === 'admin' ? '/panel' : '/mi')
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-bg px-4">
      <div className="anim-fade-up w-full max-w-sm">
        <Link to="/" className="mb-8 inline-flex items-center gap-1 text-sm text-muted transition-colors hover:text-text">
          <ArrowLeft size={15} /> Volver a la web
        </Link>

        <div className="border border-border bg-surface p-8" style={{ borderRadius: 'var(--a-radius)' }}>
          <div className="mb-8 flex justify-center">
            <Logo size="lg" />
          </div>

          <h1 className="text-center font-display text-2xl font-extrabold text-text uppercase">
            Acceso {academy.terminology.students}
          </h1>
          <p className="mt-2 mb-8 text-center text-sm text-muted">
            Plataforma de gestión de {academy.name}
          </p>

          {/* Demo: sin autenticación real */}
          <div className="space-y-3">
            <Button className="w-full py-3.5 font-bold" onClick={() => enter('admin')}>
              <ShieldCheck size={17} /> ENTRAR COMO ADMIN
            </Button>
            <Button variant="outline" className="w-full py-3.5 font-bold" onClick={() => enter('student')}>
              <User size={17} /> ENTRAR COMO {academy.terminology.student.toUpperCase()}
            </Button>
          </div>

          <p className="mt-6 text-center text-[11px] leading-relaxed text-muted">
            Demo sin autenticación real. Los datos mostrados son ficticios.
          </p>
        </div>
      </div>
      <DemoSwitcher />
    </div>
  )
}
