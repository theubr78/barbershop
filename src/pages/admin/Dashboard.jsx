import { Link, useNavigate } from 'react-router-dom'
import { Home, CalendarDays, Users, Award, MessageCircle } from 'lucide-react'
import { useApp } from '../../contexts/AppContext'
import { useAuth } from '../../contexts/AuthContext'
import Badge from '../../components/ui/Badge'
import {
    formatReais,
    formatDuration,
    localDate,
    generateWhatsAppLink,
    openExternalLink,
} from '../../utils/helpers'

const cap = (s = '') => s.charAt(0).toUpperCase() + s.slice(1)
const nowHHMM = () => {
    const d = new Date()
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

const Dashboard = () => {
    const navigate = useNavigate()
    const { logout } = useAuth()
    const { appointments, getServiceById, getCustomerById } = useApp()

    const handleLogout = async () => {
        await logout()
        navigate('/admin/login')
    }

    const today = localDate()
    const now = nowHHMM()
    const priceOf = (a) => getServiceById(a.serviceId)?.price || 0

    const todayAppts = appointments
        .filter(a => a.date === today && a.status !== 'cancelled')
        .sort((a, b) => a.time.localeCompare(b.time))

    const agendados = todayAppts.length
    const concluidos = todayAppts.filter(a => a.status === 'completed').length
    const previsto = todayAppts.reduce((sum, a) => sum + priceOf(a), 0)

    const tiles = [
        { label: 'Agendados', value: agendados },
        { label: 'Concluídos', value: concluidos },
        { label: 'Previsto (R$)', value: formatReais(previsto).replace('R$ ', '') },
    ]

    // Próximo cliente: o primeiro de hoje ainda por atender, do horário atual em diante
    const featured = todayAppts.find(a => a.time >= now && a.status !== 'completed')
    const rest = todayAppts.filter(a => a !== featured)

    // "Atendendo" é derivado do relógio: agora está dentro do horário do serviço
    const isNow = (a) => {
        if (a.status === 'completed') return false
        const dur = a.duration || getServiceById(a.serviceId)?.duration || 30
        const [h, m] = a.time.split(':').map(Number)
        const start = h * 60 + m
        const [nh, nm] = now.split(':').map(Number)
        const cur = nh * 60 + nm
        return cur >= start && cur < start + dur
    }

    const statusBadge = (a) => {
        if (isNow(a)) return <Badge variant="dark">Atendendo</Badge>
        if (a.status === 'completed') return <Badge variant="success">Concluído</Badge>
        if (a.status === 'pending') return <Badge variant="gold">Pendente</Badge>
        return <Badge variant="primary">Confirmado</Badge>
    }

    const openWhatsApp = (a) => {
        const customer = getCustomerById(a.customerId)
        if (customer?.phone) openExternalLink(generateWhatsAppLink(customer.phone))
    }

    const todayLabel = (() => {
        const d = new Date()
        const wd = d.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '')
        const mo = d.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')
        return `${cap(wd)}, ${d.getDate()} ${mo}`
    })()

    return (
        <div className="min-h-screen bg-creme">
            {/* Cabeçalho vinho */}
            <header className="bg-vinho text-creme-claro">
                <div className="max-w-3xl mx-auto px-5 py-4 flex items-center justify-between">
                    <img src="/brand/doron-wordmark.png" alt="Doron Barber" className="h-6 w-auto" />
                    <div className="text-right">
                        <p className="text-sm text-creme-claro tabular-nums">{todayLabel}</p>
                        <button onClick={handleLogout} className="text-sm text-creme-claro/80 underline underline-offset-4">
                            Sair
                        </button>
                    </div>
                </div>
            </header>

            <div className="max-w-3xl mx-auto px-5 pb-nav pt-5">
                {/* Números do dia */}
                <div className="grid grid-cols-3 border-t border-l border-linha mb-8">
                    {tiles.map((t) => (
                        <div key={t.label} className="border-b border-r border-linha p-4">
                            <p className="text-3xl font-bold text-tinta tabular-nums">{t.value}</p>
                            <p className="text-xs text-secundario mt-1">{t.label}</p>
                        </div>
                    ))}
                </div>

                {/* Próximo cliente */}
                {featured && (
                    <section className="mb-8">
                        <h2 className="font-sans text-xs font-bold tracking-[0.14em] uppercase text-vinho border-b border-tinta pb-2 mb-4">
                            Próximo cliente
                        </h2>
                        <div className="flex items-baseline gap-4 mb-4">
                            <span className="font-display text-4xl text-tinta tabular-nums">{featured.time}</span>
                            <div>
                                <p className="font-bold text-tinta">{getCustomerById(featured.customerId)?.name}</p>
                                <p className="text-sm text-secundario">
                                    {getServiceById(featured.serviceId)?.name} · {formatDuration(getServiceById(featured.serviceId)?.duration)}
                                </p>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <button onClick={() => openWhatsApp(featured)} className="btn btn-secondary justify-center gap-2">
                                <MessageCircle size={18} />
                                WhatsApp
                            </button>
                            <Link to="/admin/agenda" className="btn btn-primary justify-center">
                                Iniciar atendimento
                            </Link>
                        </div>
                    </section>
                )}

                {/* Em seguida / resto do dia */}
                {rest.length > 0 && (
                    <section>
                        <h2 className="font-sans text-xs font-bold tracking-[0.14em] uppercase text-vinho border-b border-tinta pb-2 mb-3">
                            {featured ? 'Em seguida' : 'Hoje'}
                        </h2>
                        <div>
                            {rest.map((a) => (
                                <div key={a.id} className="flex items-center gap-4 py-3 border-b border-linha">
                                    <span className="font-bold text-tinta tabular-nums w-14 flex-shrink-0">{a.time}</span>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-tinta truncate">{getCustomerById(a.customerId)?.name}</p>
                                        <p className="text-sm text-secundario truncate">{getServiceById(a.serviceId)?.name}</p>
                                    </div>
                                    {statusBadge(a)}
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {todayAppts.length === 0 && (
                    <p className="text-secundario py-10 text-center">Nenhum agendamento para hoje.</p>
                )}
            </div>

            {/* Navegação inferior */}
            <nav className="fixed bottom-0 left-0 right-0 bg-creme border-t border-linha safe-bottom">
                <div className="max-w-3xl mx-auto flex items-center justify-around px-2 py-2">
                    {[
                        { icon: Home, label: 'Hoje', to: '/admin' },
                        { icon: CalendarDays, label: 'Agenda', to: '/admin/agenda' },
                        { icon: Users, label: 'Clientes', to: '/admin/clientes' },
                        { icon: Award, label: 'Fidelidade', to: '/admin/fidelidade' },
                    ].map((item) => {
                        const active = item.to === '/admin'
                        return (
                            <Link key={item.to} to={item.to} className="flex flex-col items-center gap-1 p-2 flex-1 min-h-[44px]">
                                <item.icon size={20} className={active ? 'text-vinho' : 'text-secundario'} />
                                <span className={`text-xs ${active ? 'text-vinho font-semibold' : 'text-secundario'}`}>{item.label}</span>
                            </Link>
                        )
                    })}
                </div>
            </nav>
        </div>
    )
}

export default Dashboard
