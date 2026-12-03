import { useParams, Link, useLocation } from 'react-router-dom'
import { Check, MessageCircle, CalendarPlus } from 'lucide-react'
import { useApp } from '../../contexts/AppContext'
import {
    formatServicePrice,
    formatDuration,
    formatDate,
    generateWhatsAppLink,
    BARBERSHOP_WHATSAPP,
} from '../../utils/helpers'

const WEEKDAYS_FULL = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado']
const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']

// Arquivo .ics para "Adicionar à agenda do celular"
const buildCalendarLink = (appointment, service, barber) => {
    const [y, m, d] = appointment.date.split('-').map(Number)
    const [hh, mm] = appointment.time.split(':').map(Number)
    const start = new Date(y, m - 1, d, hh, mm)
    const end = new Date(start.getTime() + (service.duration || 30) * 60000)
    const fmt = (dt) =>
        `${dt.getFullYear()}${String(dt.getMonth() + 1).padStart(2, '0')}${String(dt.getDate()).padStart(2, '0')}T` +
        `${String(dt.getHours()).padStart(2, '0')}${String(dt.getMinutes()).padStart(2, '0')}00`
    const ics = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'BEGIN:VEVENT',
        `DTSTART:${fmt(start)}`,
        `DTEND:${fmt(end)}`,
        `SUMMARY:${service.name} - Doron Barber`,
        `DESCRIPTION:Barbeiro: ${barber.name}`,
        'LOCATION:Doron Barber',
        'END:VEVENT',
        'END:VCALENDAR',
    ].join('\r\n')
    return `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`
}

const BookingConfirmation = () => {
    const { id } = useParams()
    const location = useLocation()
    const { getAppointmentById, getServiceById, getBarberById } = useApp()

    // Primário: dados vindos pela navegação (funciona para o cliente)
    // Reserva: busca no AppContext (funciona no painel)
    const bookingData = location.state
    const appointment = bookingData?.appointment || getAppointmentById(id)
    const service = bookingData?.service || (appointment ? getServiceById(appointment.serviceId) : null)
    const barber = bookingData?.barber || (appointment ? getBarberById(appointment.barberId) : null)

    if (!appointment || !service || !barber) {
        return (
            <div className="min-h-screen bg-creme flex items-center justify-center p-6">
                <div className="screen text-center">
                    <p className="text-secundario mb-4">Agendamento não encontrado.</p>
                    <Link to="/" className="btn btn-primary">Voltar ao início</Link>
                </div>
            </div>
        )
    }

    const d = new Date(appointment.date + 'T12:00:00')
    const dateLong = `${WEEKDAYS_FULL[d.getDay()]}, ${d.getDate()} de ${MONTHS[d.getMonth()]}`

    const whatsappMessage = `Olá! Acabei de agendar um horário:\n\n📅 Data: ${formatDate(appointment.date)}\n⏰ Horário: ${appointment.time}\n✂️ Serviço: ${service.name}\n👤 Barbeiro: ${barber.name}\n\nAguardo confirmação!`
    const whatsappLink = generateWhatsAppLink(barber.whatsapp || BARBERSHOP_WHATSAPP, whatsappMessage)
    const calendarLink = buildCalendarLink(appointment, service, barber)

    return (
        <div className="min-h-screen bg-creme flex flex-col">
            {/* Cabeçalho vinho: confirmação em destaque */}
            <div className="bg-vinho text-creme-claro">
                <div className="screen px-5 pt-10 pb-8">
                    <span className="flex items-center justify-center w-12 h-12 bg-dourado text-vinho-escuro mb-5">
                        <Check size={28} />
                    </span>
                    <h1 className="font-display text-4xl mb-5 text-creme-claro">Horário reservado.</h1>
                    <p className="eyebrow text-dourado mb-1">{dateLong.toUpperCase()}</p>
                    <p className="font-sans text-5xl font-extrabold tabular-nums text-creme-claro">{appointment.time}</p>
                </div>
            </div>

            {/* Resumo */}
            <div className="screen px-5 py-6 flex-1">
                <dl className="text-sm">
                    <div className="flex justify-between gap-4 py-3 border-b border-linha">
                        <dt className="text-secundario">Serviço</dt>
                        <dd className="text-tinta font-medium text-right">{service.name} · {formatDuration(service.duration)}</dd>
                    </div>
                    <div className="flex justify-between gap-4 py-3 border-b border-linha">
                        <dt className="text-secundario">Barbeiro</dt>
                        <dd className="text-tinta font-medium text-right">{barber.name}</dd>
                    </div>
                    <div className="flex justify-between gap-4 py-3 border-b border-linha">
                        <dt className="text-secundario">Valor</dt>
                        <dd className="text-tinta font-medium text-right">{formatServicePrice(service, true)}</dd>
                    </div>
                </dl>

                <p className="text-sm text-secundario mt-5">
                    Chegue 5 minutos antes. Para remarcar ou cancelar, fale com a barbearia pelo WhatsApp.
                </p>
            </div>

            {/* Ações */}
            <div className="screen px-5 pb-8 safe-bottom space-y-3">
                <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="btn btn-primary w-full justify-between">
                    Enviar no WhatsApp
                    <MessageCircle size={20} />
                </a>
                <a href={calendarLink} download="doron-barber.ics" className="btn btn-secondary w-full justify-between">
                    Adicionar à agenda do celular
                    <CalendarPlus size={20} />
                </a>
            </div>
        </div>
    )
}

export default BookingConfirmation
