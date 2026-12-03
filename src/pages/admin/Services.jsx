import { useApp } from '../../contexts/AppContext'
import { useAuth } from '../../contexts/AuthContext'
import AdminNav from '../../components/admin/AdminNav'
import { formatCurrency, formatDuration, getServicesByBarber, groupServicesByCategory } from '../../utils/helpers'

const Services = () => {
    const { services: allServices } = useApp()
    const { barberId } = useAuth()
    const services = getServicesByBarber(allServices, barberId)
    const grouped = groupServicesByCategory(services)

    const prices = services.map((s) => s.price).filter((p) => typeof p === 'number')
    const min = prices.length ? Math.min(...prices) : 0
    const max = prices.length ? Math.max(...prices) : 0

    const tiles = [
        { label: 'Serviços', value: services.length },
        { label: 'Menor preço', value: formatCurrency(min) },
        { label: 'Maior preço', value: formatCurrency(max) },
    ]

    return (
        <div className="min-h-screen bg-creme">
            <header className="bg-vinho text-creme-claro">
                <div className="max-w-3xl mx-auto px-5 py-4">
                    <h1 className="font-display text-2xl text-creme-claro">Serviços</h1>
                </div>
            </header>

            <div className="max-w-3xl mx-auto px-5 pb-nav pt-5">
                <div className="grid grid-cols-3 border-t border-l border-linha mb-8">
                    {tiles.map((t) => (
                        <div key={t.label} className="border-b border-r border-linha p-4">
                            <p className="text-2xl font-bold text-tinta tabular-nums">{t.value}</p>
                            <p className="text-xs text-secundario mt-1">{t.label}</p>
                        </div>
                    ))}
                </div>

                {services.length > 0 ? (
                    grouped.map(([category, list]) => (
                        <section key={category} className="mb-8">
                            <h2 className="font-sans text-xs font-bold tracking-[0.14em] uppercase text-vinho border-b border-tinta pb-2 mb-3">
                                {category}
                            </h2>
                            <div>
                                {list.map((service) => (
                                    <div key={service.id} className="flex items-start justify-between gap-4 py-3 border-b border-linha">
                                        <div className="min-w-0">
                                            <p className="font-semibold text-tinta">{service.name}</p>
                                            {service.description && (
                                                <p className="text-sm text-secundario">{service.description}</p>
                                            )}
                                            <p className="text-sm text-secundario mt-0.5">{formatDuration(service.duration)}</p>
                                        </div>
                                        <div className="text-right flex-shrink-0">
                                            {service.priceFrom && <span className="block text-xs text-secundario">a partir de</span>}
                                            <span className="font-bold text-tinta tabular-nums">{formatCurrency(service.price)}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    ))
                ) : (
                    <p className="text-secundario text-center py-12">Nenhum serviço cadastrado.</p>
                )}
            </div>

            <AdminNav active="/admin/servicos" />
        </div>
    )
}

export default Services
