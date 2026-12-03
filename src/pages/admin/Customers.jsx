import { useState } from 'react'
import { Search, MessageCircle } from 'lucide-react'
import { useApp } from '../../contexts/AppContext'
import Badge from '../../components/ui/Badge'
import AdminNav from '../../components/admin/AdminNav'
import { generateWhatsAppLink, openExternalLink, formatCurrency } from '../../utils/helpers'

const Customers = () => {
    const { customers } = useApp()
    const [searchTerm, setSearchTerm] = useState('')

    const term = searchTerm.trim().toLowerCase()
    const filtered = customers.filter(c =>
        !term ||
        (c.name || '').toLowerCase().includes(term) ||
        (c.phone || '').includes(searchTerm.trim())
    )

    const tierVariant = (tier) => (tier === 'Ouro' ? 'gold' : 'primary')

    const contact = (c) => {
        if (c.phone) openExternalLink(generateWhatsAppLink(c.phone, `Olá ${c.name || ''}! 👋`))
    }

    return (
        <div className="min-h-screen bg-creme">
            <header className="bg-vinho text-creme-claro">
                <div className="max-w-3xl mx-auto px-5 py-4">
                    <h1 className="font-display text-2xl text-creme-claro">Clientes</h1>
                </div>
            </header>

            <div className="max-w-3xl mx-auto px-5 pb-nav pt-5">
                <div className="relative mb-5">
                    <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-secundario" />
                    <input
                        className="input pl-10"
                        placeholder="Buscar por nome ou telefone"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        aria-label="Buscar clientes"
                    />
                </div>

                {filtered.length > 0 ? (
                    <div>
                        {filtered.map((c) => {
                            const cuts = c.loyaltyCuts || 0
                            const freeCuts = c.freeCutsAvailable || 0
                            return (
                                <div key={c.id} className="py-4 border-b border-linha">
                                    <div className="flex items-start justify-between gap-3 mb-2">
                                        <div className="min-w-0">
                                            <h3 className="font-bold text-tinta truncate">{c.name}</h3>
                                            <p className="text-sm text-secundario">{c.phone}</p>
                                        </div>
                                        {c.tier && <Badge variant={tierVariant(c.tier)}>{c.tier}</Badge>}
                                    </div>

                                    <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-secundario mb-3">
                                        <span>Visitas: <span className="text-tinta font-medium">{c.visits ?? 0}</span></span>
                                        <span>Total: <span className="text-tinta font-medium">{formatCurrency(c.totalSpent || 0)}</span></span>
                                        <span>Fidelidade: <span className="text-tinta font-medium">{cuts}/10</span></span>
                                        {freeCuts > 0 && <span className="text-[#8a5a10] font-semibold">{freeCuts} corte{freeCuts > 1 ? 's' : ''} grátis</span>}
                                    </div>

                                    <button onClick={() => contact(c)} className="btn btn-secondary px-4 min-h-[40px] text-sm gap-2">
                                        <MessageCircle size={16} />
                                        WhatsApp
                                    </button>
                                </div>
                            )
                        })}
                    </div>
                ) : (
                    <p className="text-secundario text-center py-12">Nenhum cliente encontrado.</p>
                )}
            </div>

            <AdminNav active="/admin/clientes" />
        </div>
    )
}

export default Customers
