// Só os dígitos, sem o 55 do Brasil: "+55 (71) 99999-9999" -> "71999999999"
export const phoneKey = (phone) => {
    const digits = String(phone || '').replace(/\D/g, '')
    return digits.length >= 12 && digits.startsWith('55') ? digits.slice(2) : digits
}

const HISTORY_FIELDS = ['visits', 'totalSpent', 'loyaltyPoints', 'loyaltyCuts', 'freeCutsAvailable', 'totalCutsCompleted']
const hasHistory = (customer) => HISTORY_FIELDS.some(field => Number(customer[field]) > 0)

// Junta cadastros com o mesmo telefone. Só esconde cadastros SEM histórico;
// quem tem visitas, gasto ou pontos continua aparecendo. Não altera o banco.
export const mergeCustomersByPhone = (customers) => {
    const groups = new Map()
    customers.forEach(customer => {
        const key = phoneKey(customer.phone)
        if (key.length < 10) return
        groups.set(key, [...(groups.get(key) || []), customer])
    })

    const aliases = new Map()
    groups.forEach(group => {
        if (group.length < 2) return
        const [main, ...others] = [...group].sort((a, b) =>
            Number(hasHistory(b)) - Number(hasHistory(a)) ||
            (Number(b.visits) || 0) - (Number(a.visits) || 0) ||
            String(a.registeredAt || '').localeCompare(String(b.registeredAt || '')) ||
            String(a.id).localeCompare(String(b.id))
        )
        others.filter(c => !hasHistory(c)).forEach(c => aliases.set(c.id, main.id))
    })

    return { customers: customers.filter(c => !aliases.has(c.id)), aliases }
}
