import { format, parseISO, differenceInDays } from 'date-fns'
import { ptBR } from 'date-fns/locale'

// Date formatting
export const formatDate = (date, formatStr = 'dd/MM/yyyy') => {
    if (!date) return ''
    const dateObj = typeof date === 'string' ? parseISO(date) : date
    return format(dateObj, formatStr, { locale: ptBR })
}

export const formatTime = (time) => {
    if (!time) return ''
    return time
}

export const formatDateTime = (date, time) => {
    return `${formatDate(date)} às ${time}`
}

// Currency formatting
export const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL',
    }).format(value)
}

// Preço em reais, sem centavos quando o valor é inteiro: 35 -> "R$ 35"
export const formatReais = (value) => {
    const n = Number(value) || 0
    return Number.isInteger(n) ? `R$ ${n}` : formatCurrency(n)
}

// Preço do serviço, com "a partir de" quando o valor final é combinado na hora
export const formatServicePrice = (service, compact = false) => {
    const price = compact ? formatReais(service?.price) : formatCurrency(service?.price)
    return service?.priceFrom ? `a partir de ${price}` : price
}

// Cada serviço pertence a um barbeiro. Serviço antigo, ainda sem barberId,
// aparece para todos até a migração rodar.
export const getServicesByBarber = (services, barberId) => {
    return services.filter(s => !s.barberId || s.barberId === barberId)
}

export const getFirstName = (name = '') => name.trim().split(' ')[0]

// Duração em texto curto: 30 -> "30 min", 60 -> "1h", 150 -> "2h30"
export const formatDuration = (minutes) => {
    const total = Number(minutes) || 0
    if (total < 60) return `${total} min`
    const hours = Math.floor(total / 60)
    const rest = total % 60
    return rest ? `${hours}h${String(rest).padStart(2, '0')}` : `${hours}h`
}

// Ordem das categorias de serviço na tabela de preços
export const CATEGORY_ORDER = ['Cabelo', 'Barba', 'Combo', 'Acabamento', 'Química']

// Agrupa os serviços por categoria, na ordem acima
export const groupServicesByCategory = (services = []) => {
    const groups = {}
    for (const service of services) {
        const key = service.category || 'Outros'
        if (!groups[key]) groups[key] = []
        groups[key].push(service)
    }
    const ordered = []
    for (const name of CATEGORY_ORDER) {
        if (groups[name]) { ordered.push([name, groups[name]]); delete groups[name] }
    }
    for (const name of Object.keys(groups)) ordered.push([name, groups[name]])
    return ordered
}

// Data de hoje no fuso do aparelho (AAAA-MM-DD)
export const localDate = (date = new Date()) => {
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${date.getFullYear()}-${month}-${day}`
}

// Days calculation
export const getDaysSinceLastVisit = (lastVisit) => {
    if (!lastVisit) return null
    const lastVisitDate = typeof lastVisit === 'string' ? parseISO(lastVisit) : lastVisit
    return differenceInDays(new Date(), lastVisitDate)
}

// WhatsApp helpers
// Usado quando o barbeiro não tem número próprio
export const BARBERSHOP_WHATSAPP = '71992139485'

export const generateWhatsAppLink = (phone, message = '') => {
    // Remove all non-numeric characters
    const cleanPhone = phone.replace(/\D/g, '')
    // Add country code if not present (55 for Brazil)
    const phoneWithCode = cleanPhone.startsWith('55') ? cleanPhone : `55${cleanPhone}`
    // Encode message
    const encodedMessage = encodeURIComponent(message)
    return `https://wa.me/${phoneWithCode}${message ? `?text=${encodedMessage}` : ''}`
}

export const generateReEngagementMessage = (customerName, daysAbsent) => {
    return `Olá ${customerName}! 👋\n\nPercebemos que você não nos visita há ${daysAbsent} dias e sentimos sua falta! 😊\n\nQue tal agendar um horário? Temos uma promoção especial esperando por você! 🎉\n\nClique aqui para escolher seu horário: [link do agendamento]`
}

// Loyalty program helpers
export const calculateLoyaltyPoints = (totalSpent, pointsPerReal = 0.5) => {
    return Math.floor(totalSpent * pointsPerReal)
}

export const getTierByPoints = (points, tiers) => {
    for (const tier of tiers) {
        if (points >= tier.minPoints && points <= tier.maxPoints) {
            return tier
        }
    }
    return tiers[0] // Return Bronze as default
}

export const getNextTier = (currentPoints, tiers) => {
    const currentTier = getTierByPoints(currentPoints, tiers)
    const currentIndex = tiers.findIndex(t => t.name === currentTier.name)

    if (currentIndex < tiers.length - 1) {
        const nextTier = tiers[currentIndex + 1]
        const pointsNeeded = nextTier.minPoints - currentPoints
        return { tier: nextTier, pointsNeeded }
    }

    return null // Already at max tier
}

// Abre um link externo (ex.: WhatsApp) fora de um clique direto.
// Safari e Chrome do celular bloqueiam window.open depois de um await,
// então no celular navegamos na própria aba.
export const openExternalLink = (url) => {
    const isTouch = window.matchMedia?.('(pointer: coarse)').matches
    const opened = isTouch ? null : window.open(url, '_blank')
    if (!opened) window.location.href = url
}

// localStorage pode lançar erro no Safari (cookies bloqueados / modo privado)
export const safeStorage = {
    get(key) {
        try {
            return window.localStorage.getItem(key)
        } catch {
            return null
        }
    },
    set(key, value) {
        try {
            window.localStorage.setItem(key, value)
        } catch {
            // Sem armazenamento: segue sem salvar
        }
    },
}

// O preenchimento automático do iPhone traz +55, espaços especiais e
// caracteres invisíveis. Deixa só o número no formato brasileiro.
export const cleanPhoneInput = (phone) => {
    return phone
        .replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/g, '')
        .replace(/\u00A0|\u202F/g, ' ')
        .replace(/[\u2010-\u2015]/g, '-')
        .replace(/^\s*\+\s*55\s*/, '')
}

// Form validation
export const validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return re.test(email)
}

export const validatePhone = (phone) => {
    const re = /^[\d\s\-\(\)]+$/
    return re.test(phone) && phone.replace(/\D/g, '').length >= 10
}

export const validateName = (name) => {
    return name.trim().length >= 3
}

// Availability helpers
const LUNCH_START = '12:00'
const LUNCH_END = '14:00'

export const generateTimeSlots = (startTime, endTime, duration = 30) => {
    const slots = []
    let current = parseTime(startTime)
    const end = parseTime(endTime)
    const lunchStart = parseTime(LUNCH_START)
    const lunchEnd = parseTime(LUNCH_END)

    while (current < end) {
        if (current < lunchStart || current >= lunchEnd) {
            slots.push(formatTimeSlot(current))
        }
        current += duration * 60 * 1000
    }

    return slots
}

const parseTime = (timeStr) => {
    const [hours, minutes] = timeStr.split(':').map(Number)
    const date = new Date()
    date.setHours(hours, minutes, 0, 0)
    return date.getTime()
}

const formatTimeSlot = (timestamp) => {
    const date = new Date(timestamp)
    return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

export const isSlotAvailable = (timeSlot, appointments, barberId, date, serviceDuration = 30, services = []) => {
    const slotStart = parseTime(timeSlot)
    const slotEnd = slotStart + serviceDuration * 60 * 1000

    return !appointments.some(apt => {
        if (apt.barberId !== barberId || apt.date !== date || apt.status === 'cancelled') return false

        const existingService = services.find(s => s.id === apt.serviceId)
        const existingDuration = apt.duration || existingService?.duration || 30

        const aptStart = parseTime(apt.time)
        const aptEnd = aptStart + existingDuration * 60 * 1000

        return slotStart < aptEnd && aptStart < slotEnd
    })
}

// Status helpers
export const getStatusColor = (status) => {
    const colors = {
        confirmed: 'text-green-500 bg-green-500/20',
        pending: 'text-yellow-500 bg-yellow-500/20',
        completed: 'text-blue-500 bg-blue-500/20',
        cancelled: 'text-red-500 bg-red-500/20',
    }
    return colors[status] || colors.pending
}

export const getStatusLabel = (status) => {
    const labels = {
        confirmed: 'Confirmado',
        pending: 'Pendente',
        completed: 'Concluído',
        cancelled: 'Cancelado',
    }
    return labels[status] || status
}

// Sorting helpers
export const sortByDate = (items, key = 'date', descending = false) => {
    return [...items].sort((a, b) => {
        const dateA = new Date(a[key])
        const dateB = new Date(b[key])
        return descending ? dateB - dateA : dateA - dateB
    })
}

export const sortByName = (items, key = 'name') => {
    return [...items].sort((a, b) => a[key].localeCompare(b[key]))
}

// Filter helpers
export const filterAbsentCustomers = (customers, minDays = 30) => {
    return customers.filter(customer => {
        const days = getDaysSinceLastVisit(customer.lastVisit)
        return days !== null && days >= minDays
    })
}
