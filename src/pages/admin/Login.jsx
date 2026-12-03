import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { ArrowRight } from 'lucide-react'

export default function Login() {
    const navigate = useNavigate()
    const { login, resetPassword, error: authError } = useAuth()
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [info, setInfo] = useState('')

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        setInfo('')

        if (!email || !password) {
            setError('Preencha e-mail e senha')
            return
        }

        try {
            setLoading(true)
            await login(email, password)
            navigate('/admin')
        } catch (err) {
            console.error('Login error:', err)
            setError(err.accessDenied ? err.message : 'E-mail ou senha incorretos')
        } finally {
            setLoading(false)
        }
    }

    const handleReset = async () => {
        setError('')
        setInfo('')
        if (!email) {
            setError('Digite seu e-mail para receber o link')
            return
        }
        try {
            await resetPassword(email)
            setInfo('Enviamos um link de redefinição para o seu e-mail.')
        } catch (err) {
            console.error('Reset error:', err)
            setError('Não foi possível enviar o link. Confira o e-mail.')
        }
    }

    return (
        <div className="min-h-screen bg-creme flex flex-col">
            {/* Cabeçalho vinho com o lockup */}
            <div className="bg-vinho">
                <div className="screen px-5 py-12 flex justify-center">
                    <img src="/brand/doron-lockup.png" alt="Doron Barber" className="h-28 w-auto" />
                </div>
            </div>

            <div className="screen px-5 py-8 flex-1">
                <h1 className="font-display text-3xl text-tinta mb-6">Área da equipe</h1>

                {(error || authError) && (
                    <p role="alert" className="mb-5 border border-red-700 bg-red-700/5 text-red-700 text-sm px-4 py-3">
                        {error || authError}
                    </p>
                )}
                {info && (
                    <p className="mb-5 border border-vinho bg-vinho/5 text-vinho text-sm px-4 py-3">
                        {info}
                    </p>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label htmlFor="email" className="block text-sm font-medium text-secundario mb-2">E-mail</label>
                        <input
                            id="email"
                            type="email"
                            className="input"
                            aria-label="E-mail"
                            autoComplete="username"
                            autoCapitalize="none"
                            autoCorrect="off"
                            spellCheck={false}
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="seu-email@exemplo.com"
                            disabled={loading}
                        />
                    </div>

                    <div>
                        <label htmlFor="senha" className="block text-sm font-medium text-secundario mb-2">Senha</label>
                        <div className="relative">
                            <input
                                id="senha"
                                type={showPassword ? 'text' : 'password'}
                                className="input pr-20"
                                aria-label="Senha"
                                autoComplete="current-password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                disabled={loading}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(v => !v)}
                                className="absolute inset-y-0 right-0 px-4 text-sm font-semibold text-vinho"
                            >
                                {showPassword ? 'Ocultar' : 'Mostrar'}
                            </button>
                        </div>
                    </div>

                    <button type="submit" disabled={loading} className="btn btn-primary w-full justify-between disabled:opacity-60">
                        {loading ? 'Entrando...' : 'Entrar'}
                        <ArrowRight size={20} />
                    </button>
                </form>

                <button
                    type="button"
                    onClick={handleReset}
                    className="mt-6 min-h-[44px] font-semibold text-vinho underline underline-offset-4"
                >
                    Esqueci a senha
                </button>
            </div>
        </div>
    )
}
