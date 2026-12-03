import { useState, useEffect, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, ChevronLeft, ChevronRight } from 'lucide-react'
import { useApp } from '../../contexts/AppContext'
import Input from '../../components/ui/Input'
import {
    formatReais,
    formatServicePrice,
    formatDuration,
    getFirstName,
    getServicesByBarber,
    groupServicesByCategory,
    validatePhone,
    validateName,
    generateTimeSlots,
    isSlotAvailable,
    formatDate,
    localDate,
    generateWhatsAppLink,
    BARBERSHOP_WHATSAPP,
    openExternalLink,
    safeStorage,
    cleanPhoneInput,
} from '../../utils/helpers'

const WEEKDAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
const cap = (s = '') => s.charAt(0).toUpperCase() + s.slice(1)

const dayLabel = (date) => {
    const d = new Date(date + 'T12:00:00')
    const wd = d.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '')
    const mo = d.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')
    return `${cap(wd)}, ${d.getDate()} ${mo}`
}

const BookingFlow = () => {
    const navigate = useNavigate()
    const [searchParams] = useSearchParams()
    const { services, barbers, busySlots, addAppointment, addCustomer, customers } = useApp()

    const [step, setStep] = useState(1)
    const [selectedService, setSelectedService] = useState(null)
    const [selectedBarber, setSelectedBarber] = useState(null)
    const [selectedDate, setSelectedDate] = useState('')
    const [selectedTime, setSelectedTime] = useState('')
    const [weekOffset, setWeekOffset] = useState(0)
    const [customerData, setCustomerData] = useState({ name: '', phone: '' })
    const [remember, setRemember] = useState(true)
    const [errors, setErrors] = useState({})
    const [isSubmitting, setIsSubmitting] = useState(false)

    // Trava síncrona: barra toques duplos antes do React re-renderizar
    const submittingRef = useRef(false)
    // ID estável do agendamento: garante gravação idempotente no Firestore
    const bookingIdRef = useRef(null)

    useEffect(() => {
        const saved = safeStorage.get('barber_user_data')
        if (saved) {
            try {
                setCustomerData(prev => ({ ...prev, ...JSON.parse(saved) }))
            } catch (e) {
                console.error('Error loading saved data', e)
            }
        }
    }, [])

    const activeBarbers = barbers.filter(b => b.active)
    const barberServices = selectedBarber
        ? getServicesByBarber(services, selectedBarber.id).filter(s => s.active)
        : []
    const groupedServices = groupServicesByCategory(barberServices)

    // /agendar?barbeiro=<id>: já escolhe o barbeiro e abre nos serviços dele
    const barberParam = searchParams.get('barbeiro')
    const barberParamUsed = useRef(false)
    useEffect(() => {
        if (!barberParam || barberParamUsed.current || barbers.length === 0) return
        barberParamUsed.current = true

        const barber = barbers.find(b => b.id === barberParam && b.active)
        if (barber) {
            setSelectedBarber(barber)
            setStep(2)
        }
    }, [barberParam, barbers])

    const handleSelectBarber = (barber) => {
        if (barber.id !== selectedBarber?.id) {
            // Serviços e horários são de cada barbeiro
            setSelectedService(null)
            setSelectedDate('')
            setSelectedTime('')
        }
        setSelectedBarber(barber)
    }

    const handleSelectService = (service) => {
        // A duração muda os horários livres
        if (service.id !== selectedService?.id) setSelectedTime('')
        setSelectedService(service)
    }

    // ----- Datas: uma semana por vez (segunda a domingo) -----
    const today = localDate()
    const weekStart = (offset) => {
        const t = new Date()
        t.setHours(12, 0, 0, 0)
        const dow = t.getDay()
        t.setDate(t.getDate() - ((dow + 6) % 7) + offset * 7)
        return t
    }
    const weekDays = [...Array(7)].map((_, i) => {
        const d = weekStart(weekOffset)
        d.setDate(d.getDate() + i)
        return localDate(d)
    })
    const midWeek = new Date(weekDays[3] + 'T12:00:00')
    const monthLabel = cap(midWeek.toLocaleDateString('pt-BR', { month: 'long' })) + ' ' + midWeek.getFullYear()

    const daySchedule = () => {
        if (!selectedBarber || !selectedDate) return null
        const s = selectedBarber.schedule?.[WEEKDAYS[new Date(selectedDate + 'T12:00:00').getDay()]]
        return s && s.start && s.end ? s : null
    }
    const duration = selectedService?.duration || 30
    const daySlots = () => {
        const s = daySchedule()
        if (!s) return []
        return generateTimeSlots(s.start, s.end, 30).map(time => ({
            time,
            busy: !isSlotAvailable(time, busySlots, selectedBarber.id, selectedDate, duration, services),
        }))
    }
    const slots = step === 3 ? daySlots() : []
    const morning = slots.filter(s => parseInt(s.time) < 12)
    const afternoon = slots.filter(s => parseInt(s.time) >= 12)

    const handlePhoneBlur = () => {
        if (!customerData.phone || customerData.phone.length < 10) return
        const cleanPhone = customerData.phone.replace(/\D/g, '')
        const found = customers.find(c => c.phone.replace(/\D/g, '') === cleanPhone)
        if (found) setCustomerData(prev => ({ ...prev, name: found.name }))
    }

    const handleNext = async () => {
        if (step < 4) {
            setStep(step + 1)
            return
        }

        // Trava síncrona antes do re-render
        if (submittingRef.current) return
        submittingRef.current = true
        setIsSubmitting(true)

        const newErrors = {}
        if (!validateName(customerData.name)) newErrors.name = 'Nome deve ter pelo menos 3 caracteres'
        if (!validatePhone(customerData.phone)) newErrors.phone = 'Telefone inválido'

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors)
            setIsSubmitting(false)
            submittingRef.current = false
            return
        }
        setErrors({})

        if (!bookingIdRef.current) {
            bookingIdRef.current = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
        }

        try {
            if (remember) {
                safeStorage.set('barber_user_data', JSON.stringify({
                    name: customerData.name,
                    phone: customerData.phone,
                }))
            }

            const customer = await addCustomer(customerData)
            const appointment = await addAppointment({
                _clientId: bookingIdRef.current,
                customerId: customer.id,
                barberId: selectedBarber.id,
                serviceId: selectedService.id,
                date: selectedDate,
                time: selectedTime,
                status: 'pending',
            })

            navigate(`/confirmacao/${appointment.id}`, {
                state: {
                    appointment: { id: appointment.id, date: selectedDate, time: selectedTime, status: 'pending' },
                    service: { name: selectedService.name, price: selectedService.price, priceFrom: Boolean(selectedService.priceFrom), duration: selectedService.duration, description: selectedService.description },
                    barber: { name: selectedBarber.name, photo: selectedBarber.photo, whatsapp: selectedBarber.whatsapp || null, specialties: selectedBarber.specialties },
                    customer: { name: customerData.name, phone: customerData.phone },
                }
            })

            const whatsappMessage = `Olá! Acabei de agendar um horário:\n\n📅 Data: ${formatDate(selectedDate)}\n⏰ Horário: ${selectedTime}\n✂️ Serviço: ${selectedService.name}\n👤 Barbeiro: ${selectedBarber.name}\n💰 Valor: ${formatServicePrice(selectedService)}\n\nNome: ${customerData.name}\nTelefone: ${customerData.phone}\n\nAguardo confirmação!`
            const whatsappUrl = generateWhatsAppLink(selectedBarber.whatsapp || BARBERSHOP_WHATSAPP, whatsappMessage)
            setTimeout(() => openExternalLink(whatsappUrl), 300)
        } catch (error) {
            console.error('Error creating booking:', error)
            setErrors({ general: 'Erro ao criar agendamento. Tente novamente.' })
            // Mantém bookingIdRef para a retentativa gravar no mesmo documento
        } finally {
            setIsSubmitting(false)
            submittingRef.current = false
        }
    }

    const canProceed = () => {
        switch (step) {
            case 1: return selectedBarber !== null
            case 2: return selectedService !== null
            case 3: return Boolean(selectedDate && selectedTime)
            case 4: return true
            default: return false
        }
    }

    const titles = { 1: 'Com quem?', 2: 'Escolha o serviço', 3: 'Quando?', 4: 'Seus dados' }

    // Resumo da barra inferior, por passo
    const barTop = {
        1: selectedBarber ? selectedBarber.name : 'Escolha o barbeiro',
        2: selectedService ? selectedService.name : 'Escolha o serviço',
        3: selectedDate && selectedTime ? `${dayLabel(selectedDate)} · ${selectedTime}` : 'Escolha data e horário',
    }[step]
    const barSub = {
        1: 'Serviço no próximo passo',
        2: selectedService ? `${getFirstName(selectedBarber.name)} · ${formatDuration(selectedService.duration)} · ${formatServicePrice(selectedService, true)}` : '',
        3: selectedService ? `${selectedService.name} · ${formatServicePrice(selectedService, true)}` : '',
    }[step]

    return (
        <div className="min-h-screen bg-creme">
            <div className="screen pb-bar">
                {/* Cabeçalho: voltar + passo + barra de progresso fina */}
                <div className="sticky top-0 z-20 bg-creme px-5 pt-4 pb-3">
                    <div className="flex items-center justify-between mb-3">
                        <button
                            onClick={() => (step === 1 ? navigate('/') : setStep(step - 1))}
                            aria-label="Voltar"
                            className="flex items-center justify-center w-10 h-10 -ml-2 text-tinta"
                        >
                            <ArrowLeft size={22} />
                        </button>
                        <span className="text-sm text-secundario">Passo {step} de 4</span>
                    </div>
                    <div className="grid grid-cols-4 gap-1">
                        {[1, 2, 3, 4].map(n => (
                            <span key={n} className={`h-[3px] ${n <= step ? 'bg-vinho' : 'bg-linha'}`} />
                        ))}
                    </div>
                </div>

                <div className="px-5 pt-4">
                    <h1 className="font-display text-3xl text-tinta mb-1">{titles[step]}</h1>
                    {step === 2 && selectedBarber && (
                        <p className="text-sm text-secundario mb-5">Preços do {selectedBarber.name}</p>
                    )}
                    {step !== 2 && <div className="mb-5" />}

                    {/* ---- Passo 1: barbeiro ---- */}
                    {step === 1 && (
                        <div className="space-y-3 animate-fade-in">
                            {activeBarbers.map((barber) => {
                                const selected = selectedBarber?.id === barber.id
                                return (
                                    <button
                                        key={barber.id}
                                        type="button"
                                        onClick={() => handleSelectBarber(barber)}
                                        className={`w-full flex items-center gap-4 p-3 border text-left transition-colors ${selected ? 'border-vinho border-2 bg-vinho/5' : 'border-linha'}`}
                                    >
                                        <img src={barber.photo} alt={barber.name} className="w-14 h-14 object-cover flex-shrink-0" />
                                        <div className="flex-1 min-w-0">
                                            <p className="font-bold text-tinta">{barber.name}</p>
                                            <p className="text-sm text-secundario truncate">
                                                {(barber.specialties || []).slice(0, 3).join(', ')}
                                            </p>
                                        </div>
                                        <span className={`flex items-center justify-center w-7 h-7 flex-shrink-0 ${selected ? 'bg-vinho text-creme-claro' : 'border border-linha'}`}>
                                            {selected && <Check size={16} />}
                                        </span>
                                    </button>
                                )
                            })}
                        </div>
                    )}

                    {/* ---- Passo 2: serviço ---- */}
                    {step === 2 && (
                        <div className="animate-fade-in">
                            {groupedServices.map(([category, items]) => (
                                <div key={category} className="mb-5">
                                    <h3 className="font-sans text-xs font-bold tracking-[0.14em] uppercase text-vinho border-b border-tinta pb-2 mb-1">
                                        {category}
                                    </h3>
                                    {items.map((service) => {
                                        const selected = selectedService?.id === service.id
                                        return (
                                            <button
                                                key={service.id}
                                                type="button"
                                                onClick={() => handleSelectService(service)}
                                                className={`w-full flex items-center gap-3 py-3 px-2 -mx-2 border-b border-linha text-left transition-colors ${selected ? 'bg-vinho text-creme-claro' : ''}`}
                                            >
                                                <span className={`flex items-center justify-center w-6 h-6 flex-shrink-0 ${selected ? 'bg-creme-claro text-vinho' : 'border border-linha'}`}>
                                                    {selected && <Check size={14} />}
                                                </span>
                                                <span className="flex-1 min-w-0">
                                                    <span className="block">{service.name}</span>
                                                    <span className={`block text-sm ${selected ? 'text-creme-claro/80' : 'text-secundario'}`}>
                                                        {formatDuration(service.duration)}
                                                    </span>
                                                </span>
                                                <span className="font-semibold text-right whitespace-nowrap">
                                                    {service.priceFrom && <span className="block text-xs font-normal">a partir de</span>}
                                                    {formatReais(service.price)}
                                                </span>
                                            </button>
                                        )
                                    })}
                                </div>
                            ))}
                            {barberServices.length === 0 && (
                                <p className="text-secundario">Nenhum serviço disponível</p>
                            )}
                        </div>
                    )}

                    {/* ---- Passo 3: data e horário ---- */}
                    {step === 3 && (
                        <div className="animate-fade-in">
                            <div className="flex items-center justify-between mb-3">
                                <p className="font-sans font-semibold text-tinta">{monthLabel}</p>
                                <div className="flex">
                                    <button
                                        type="button"
                                        onClick={() => setWeekOffset(o => Math.max(0, o - 1))}
                                        disabled={weekOffset === 0}
                                        aria-label="Semana anterior"
                                        className="flex items-center justify-center w-10 h-10 border border-linha disabled:opacity-40"
                                    >
                                        <ChevronLeft size={18} />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setWeekOffset(o => Math.min(8, o + 1))}
                                        disabled={weekOffset === 8}
                                        aria-label="Próxima semana"
                                        className="flex items-center justify-center w-10 h-10 border border-l-0 border-linha disabled:opacity-40"
                                    >
                                        <ChevronRight size={18} />
                                    </button>
                                </div>
                            </div>

                            <div role="group" aria-label="Escolha o dia" data-testid="dias" className="grid grid-cols-7 gap-1 mb-6">
                                {weekDays.map((date) => {
                                    const d = new Date(date + 'T12:00:00')
                                    const past = date < today
                                    const selected = selectedDate === date
                                    const wd = d.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '').slice(0, 3)
                                    return (
                                        <button
                                            key={date}
                                            type="button"
                                            disabled={past}
                                            aria-label={dayLabel(date)}
                                            aria-pressed={selected}
                                            onClick={() => { setSelectedDate(date); setSelectedTime('') }}
                                            className={`py-2 border text-center transition-colors disabled:opacity-30 ${selected ? 'bg-vinho text-creme-claro border-vinho' : 'border-linha text-tinta'}`}
                                        >
                                            <span className="block text-[0.6rem] uppercase tracking-wide">{wd}</span>
                                            <span className="block text-lg font-bold leading-tight">{d.getDate()}</span>
                                        </button>
                                    )
                                })}
                            </div>

                            {selectedDate && slots.length === 0 && (
                                <p className="text-secundario py-4">Sem horários neste dia.</p>
                            )}

                            {[['Manhã', morning], ['Tarde', afternoon]].map(([label, list]) => (
                                list.length > 0 && (
                                    <div key={label} className="mb-5">
                                        <h3 className="font-sans text-xs font-bold tracking-[0.14em] uppercase text-vinho border-b border-tinta pb-2 mb-3">
                                            {label}
                                        </h3>
                                        <div className="grid grid-cols-4 gap-2">
                                            {list.map(({ time, busy }) => {
                                                const selected = selectedTime === time
                                                return (
                                                    <button
                                                        key={time}
                                                        type="button"
                                                        disabled={busy}
                                                        onClick={() => setSelectedTime(time)}
                                                        className={`py-3 border text-center tabular-nums transition-colors ${busy
                                                            ? 'border-linha text-secundario line-through opacity-50'
                                                            : selected
                                                                ? 'bg-vinho text-creme-claro border-vinho'
                                                                : 'border-linha text-tinta'}`}
                                                    >
                                                        {time}
                                                    </button>
                                                )
                                            })}
                                        </div>
                                    </div>
                                )
                            ))}
                        </div>
                    )}

                    {/* ---- Passo 4: dados ---- */}
                    {step === 4 && (
                        <div className="animate-fade-in">
                            <div className="space-y-4">
                                <Input
                                    label="Nome"
                                    type="text"
                                    autoComplete="name"
                                    autoCapitalize="words"
                                    enterKeyHint="next"
                                    value={customerData.name}
                                    onChange={(e) => setCustomerData({ ...customerData, name: e.target.value })}
                                    error={errors.name}
                                    id="name"
                                    placeholder="Lucas Almeida"
                                />
                                <div>
                                    <Input
                                        label="WhatsApp"
                                        type="tel"
                                        inputMode="tel"
                                        autoComplete="tel"
                                        enterKeyHint="done"
                                        value={customerData.phone}
                                        onChange={(e) => setCustomerData({ ...customerData, phone: cleanPhoneInput(e.target.value) })}
                                        onBlur={handlePhoneBlur}
                                        error={errors.phone}
                                        id="phone"
                                        placeholder="(71) 98765-4321"
                                    />
                                    <p className="mt-1 text-sm text-secundario">A confirmação chega por aqui.</p>
                                </div>

                                <label className="flex items-center gap-3 min-h-[44px] cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={remember}
                                        onChange={(e) => setRemember(e.target.checked)}
                                        className="w-5 h-5 accent-[#470103]"
                                    />
                                    <span className="text-tinta">Lembrar meus dados neste aparelho</span>
                                </label>
                            </div>

                            <div className="mt-6 pt-5 border-t border-linha">
                                <h4 className="font-sans text-xs font-bold tracking-[0.14em] uppercase text-vinho mb-3">Resumo</h4>
                                <dl className="text-sm">
                                    <div className="flex justify-between py-2 border-b border-linha">
                                        <dt className="text-secundario">Serviço</dt>
                                        <dd className="text-tinta font-medium">{selectedService?.name}</dd>
                                    </div>
                                    <div className="flex justify-between py-2 border-b border-linha">
                                        <dt className="text-secundario">Barbeiro</dt>
                                        <dd className="text-tinta font-medium">{selectedBarber?.name}</dd>
                                    </div>
                                    <div className="flex justify-between py-2 border-b border-linha">
                                        <dt className="text-secundario">Data</dt>
                                        <dd className="text-tinta font-medium">{selectedDate && dayLabel(selectedDate)}</dd>
                                    </div>
                                    <div className="flex justify-between py-2 border-b border-linha">
                                        <dt className="text-secundario">Horário</dt>
                                        <dd className="text-tinta font-medium tabular-nums">{selectedTime}</dd>
                                    </div>
                                    <div className="flex justify-between pt-3">
                                        <dt className="font-bold text-tinta">Total</dt>
                                        <dd className="font-bold text-tinta">{formatServicePrice(selectedService, true)}</dd>
                                    </div>
                                </dl>
                            </div>

                            {errors.general && (
                                <p role="alert" className="mt-4 text-red-700">{errors.general}</p>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* ===== Barra inferior fixa ===== */}
            <div className="fixed bottom-0 inset-x-0 bg-creme border-t border-linha safe-bottom z-30">
                <div className="screen px-5 py-3">
                    {step < 4 ? (
                        <div className="flex items-center gap-3">
                            <div className="flex-1 min-w-0">
                                <p className="font-semibold text-tinta truncate">{barTop}</p>
                                {barSub && <p className="text-sm text-secundario truncate">{barSub}</p>}
                            </div>
                            <button
                                onClick={handleNext}
                                disabled={!canProceed()}
                                className="btn btn-primary disabled:opacity-40"
                            >
                                Continuar
                                <ArrowRight size={18} />
                            </button>
                        </div>
                    ) : (
                        <div>
                            <button
                                onClick={handleNext}
                                disabled={isSubmitting}
                                className="btn btn-primary w-full justify-between disabled:opacity-60"
                            >
                                {isSubmitting ? 'Agendando...' : 'Confirmar agendamento'}
                                <Check size={20} />
                            </button>
                            <p className="text-sm text-secundario text-center mt-2">Pagamento na barbearia.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default BookingFlow
