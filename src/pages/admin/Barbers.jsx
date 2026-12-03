import { useApp } from '../../contexts/AppContext'
import { useAuth } from '../../contexts/AuthContext'
import Badge from '../../components/ui/Badge'
import AdminNav from '../../components/admin/AdminNav'

const getInitials = (name = '') =>
    name.trim().split(/\s+/).slice(0, 2).map((p) => p[0] || '').join('').toUpperCase() || '?'

const DAY_NAMES = {
    monday: 'Seg', tuesday: 'Ter', wednesday: 'Qua', thursday: 'Qui',
    friday: 'Sex', saturday: 'Sáb', sunday: 'Dom',
}
const DAY_ORDER = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']

const getWorkingDays = (schedule = {}) =>
    DAY_ORDER
        .filter((d) => schedule[d] && schedule[d].start && schedule[d].end)
        .map((d) => DAY_NAMES[d])
        .join(', ')

const Barbers = () => {
    const { barbers: allBarbers, appointments } = useApp()
    const { barberId, isOwner } = useAuth()

    const barbers = isOwner ? allBarbers : allBarbers.filter((b) => b.id === barberId)

    return (
        <div className="min-h-screen bg-creme">
            <header className="bg-vinho text-creme-claro">
                <div className="max-w-3xl mx-auto px-5 py-4">
                    <h1 className="font-display text-2xl text-creme-claro">{isOwner ? 'Equipe' : 'Meu perfil'}</h1>
                </div>
            </header>

            <div className="max-w-3xl mx-auto px-5 pb-nav pt-5">
                {barbers.map((barber) => {
                    const isMe = barber.id === barberId
                    const mine = isMe ? appointments.filter((a) => a.barberId === barber.id) : []
                    const done = mine.filter((a) => a.status === 'completed').length
                    const days = getWorkingDays(barber.schedule)

                    return (
                        <article key={barber.id} className="py-5 border-b border-linha">
                            <div className="flex items-start gap-4">
                                {barber.photo ? (
                                    <img src={barber.photo} alt={barber.name} className="w-16 h-16 object-cover flex-shrink-0" />
                                ) : (
                                    <div className="w-16 h-16 flex-shrink-0 bg-vinho text-creme-claro flex items-center justify-center font-display text-xl">
                                        {getInitials(barber.name)}
                                    </div>
                                )}
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <h2 className="font-bold text-tinta">{barber.name}</h2>
                                        {barber.active && <Badge variant="success">Ativo</Badge>}
                                    </div>
                                    {barber.bio && <p className="text-sm text-secundario mt-1">{barber.bio}</p>}
                                </div>
                            </div>

                            {(barber.specialties || []).length > 0 && (
                                <div className="mt-4">
                                    <p className="text-xs text-secundario mb-2">Especialidades</p>
                                    <div className="flex flex-wrap gap-2">
                                        {barber.specialties.map((s, i) => (
                                            <span key={i} className="border border-linha px-3 py-1 text-xs text-tinta">{s}</span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {days && (
                                <p className="text-sm text-secundario mt-4">
                                    <span className="text-tinta font-medium">Atende:</span> {days}
                                </p>
                            )}

                            {isMe && (
                                <div className="grid grid-cols-2 border-t border-l border-linha mt-4">
                                    <div className="border-b border-r border-linha p-3">
                                        <p className="text-xl font-bold text-tinta tabular-nums">{mine.length}</p>
                                        <p className="text-xs text-secundario">Agendamentos</p>
                                    </div>
                                    <div className="border-b border-r border-linha p-3">
                                        <p className="text-xl font-bold text-tinta tabular-nums">{done}</p>
                                        <p className="text-xs text-secundario">Concluídos</p>
                                    </div>
                                </div>
                            )}
                        </article>
                    )
                })}
            </div>

            <AdminNav active="/admin/barbeiros" />
        </div>
    )
}

export default Barbers
