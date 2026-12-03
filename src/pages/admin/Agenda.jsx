import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Home, CalendarDays, Users, Award } from 'lucide-react'
import { useApp } from '../../contexts/AppContext'
import { useAuth } from '../../contexts/AuthContext'
import { useToast } from '../../contexts/ToastContext'
import StatusDropdown from '../../components/admin/StatusDropdown'
import LoyaltyProgressBar from '../../components/ui/LoyaltyProgressBar'
import FreeCutBadge from '../../components/ui/FreeCutBadge'
import ServiceCompletionModal from '../../components/admin/ServiceCompletionModal'
import { getFirstName, localDate } from '../../utils/helpers'

const cap = (s = '') => s.charAt(0).toUpperCase() + s.slice(1)

const Agenda = () => {
    const { appointments, getServiceById, getBarberById, getCustomerById, updateAppointment, completeService, redeemFreeCut } = useApp()
    const { barberId } = useAuth()
    const { showSuccess, showReward, showInfo } = useToast()
    const myName = getFirstName(getBarberById(barberId)?.name)

    const [selectedDate, setSelectedDate] = useState(localDate())
    const [completionModal, setCompletionModal] = useState({ isOpen: false, appointmentId: null })

    const dayAppointments = appointments
        .filter(a => a.date === selectedDate && a.status !== 'cancelled')
        .sort((a, b) => a.time.localeCompare(b.time))

    const navigateDate = (direction) => {
        const date = new Date(selectedDate + 'T12:00:00')
        date.setDate(date.getDate() + direction)
        setSelectedDate(localDate(date))
    }

    const bigLabel = (() => {
        const today = localDate()
        const tomorrow = localDate(new Date(Date.now() + 86400000))
        if (selectedDate === today) return 'Hoje'
        if (selectedDate === tomorrow) return 'Amanhã'
        return cap(new Date(selectedDate + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'long' }))
    })()
    const fullDate = cap(new Date(selectedDate + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }))

    const handleStatusChange = (appointmentId, newStatus) => {
        if (newStatus === 'completed') {
            setCompletionModal({ isOpen: true, appointmentId })
        } else {
            updateAppointment(appointmentId, { status: newStatus })
            showInfo('Status atualizado')
        }
    }

    const handleConfirmCompletion = () => {
        const result = completeService(completionModal.appointmentId)
        if (result.reward) {
            showReward(`🎉 Parabéns! ${result.customer.name} ganhou um CORTE GRÁTIS!`)
        } else {
            showSuccess(`✅ Serviço finalizado! Fidelidade: ${result.progress}/10`)
        }
        setCompletionModal({ isOpen: false, appointmentId: null })
    }

    const handleRedeemFreeCut = () => {
        const apt = appointments.find(a => a.id === completionModal.appointmentId)
        if (apt) {
            const success = redeemFreeCut(apt.customerId, apt.appointmentId)
            if (success) showSuccess('🎁 Corte grátis resgatado com sucesso!')
        }
    }

    return (
        <div className="min-h-screen bg-creme">
            {/* Cabeçalho vinho: navegação de dia */}
            <header className="bg-vinho text-creme-claro">
                <div className="max-w-3xl mx-auto px-3 py-4 flex items-center justify-between gap-2">
                    <button onClick={() => navigateDate(-1)} aria-label="Dia anterior" className="flex items-center justify-center w-11 h-11 text-creme-claro">
                        <ChevronLeft size={22} />
                    </button>
                    <div className="text-center">
                        <p className="font-display text-2xl text-creme-claro leading-tight">{bigLabel}</p>
                        <p className="text-sm text-creme-claro/70">{fullDate}</p>
                    </div>
                    <button onClick={() => navigateDate(1)} aria-label="Próximo dia" className="flex items-center justify-center w-11 h-11 text-creme-claro">
                        <ChevronRight size={22} />
                    </button>
                </div>
            </header>

            <div className="max-w-3xl mx-auto px-5 pb-nav pt-5">
                <div className="flex items-end justify-between border-b-2 border-tinta pb-2 mb-4">
                    <h1 className="font-sans text-lg font-bold text-tinta">
                        {myName ? `Agenda de ${myName}` : 'Agenda'}
                    </h1>
                    <span className="text-sm text-secundario">Só a sua</span>
                </div>

                {dayAppointments.length > 0 ? (
                    <div>
                        {dayAppointments.map((apt) => {
                            const service = getServiceById(apt.serviceId)
                            const customer = getCustomerById(apt.customerId)
                            const hasFreeCut = customer?.freeCutsAvailable > 0
                            const cuts = customer?.loyaltyCuts || 0

                            return (
                                <div key={apt.id} className={`py-4 border-b border-linha ${hasFreeCut ? 'border-l-2 border-l-dourado pl-3' : ''}`}>
                                    {hasFreeCut && (
                                        <div className="mb-3"><FreeCutBadge count={customer.freeCutsAvailable} size="sm" /></div>
                                    )}
                                    <div className="flex items-start gap-4">
                                        <span className="font-bold text-tinta tabular-nums text-lg w-14 flex-shrink-0">{apt.time}</span>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-bold text-tinta truncate">{customer?.name}</p>
                                            <p className="text-sm text-secundario truncate">{service?.name}</p>
                                            {customer?.phone && <p className="text-sm text-secundario">{customer.phone}</p>}
                                            {cuts > 0 && (
                                                <div className="mt-2 max-w-[220px]"><LoyaltyProgressBar cuts={cuts} size="sm" /></div>
                                            )}
                                        </div>
                                        <StatusDropdown
                                            currentStatus={apt.status}
                                            onStatusChange={(newStatus) => handleStatusChange(apt.id, newStatus)}
                                            disabled={apt.status === 'completed'}
                                        />
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                ) : (
                    <p className="text-secundario text-center py-12">Nenhum agendamento para este dia.</p>
                )}
            </div>

            <ServiceCompletionModal
                isOpen={completionModal.isOpen}
                onClose={() => setCompletionModal({ isOpen: false, appointmentId: null })}
                appointment={appointments.find(a => a.id === completionModal.appointmentId)}
                customer={getCustomerById(appointments.find(a => a.id === completionModal.appointmentId)?.customerId)}
                service={getServiceById(appointments.find(a => a.id === completionModal.appointmentId)?.serviceId)}
                barber={getBarberById(appointments.find(a => a.id === completionModal.appointmentId)?.barberId)}
                onConfirm={handleConfirmCompletion}
                onRedeemFreeCut={handleRedeemFreeCut}
            />

            {/* Navegação inferior */}
            <nav className="fixed bottom-0 left-0 right-0 bg-creme border-t border-linha safe-bottom">
                <div className="max-w-3xl mx-auto flex items-center justify-around px-2 py-2">
                    {[
                        { icon: Home, label: 'Hoje', to: '/admin' },
                        { icon: CalendarDays, label: 'Agenda', to: '/admin/agenda' },
                        { icon: Users, label: 'Clientes', to: '/admin/clientes' },
                        { icon: Award, label: 'Fidelidade', to: '/admin/fidelidade' },
                    ].map((item) => {
                        const active = item.to === '/admin/agenda'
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

export default Agenda
