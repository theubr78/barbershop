import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useApp } from '../../contexts/AppContext'
import HeroCarousel from '../../components/HeroCarousel'
import {
    formatReais,
    formatServicePrice,
    formatDuration,
    getFirstName,
    getServicesByBarber,
    groupServicesByCategory,
    BARBERSHOP_WHATSAPP,
    generateWhatsAppLink,
} from '../../utils/helpers'

const PHONE_DISPLAY = '(71) 99213-9485'

const Landing = () => {
    const { services, barbers } = useApp()
    const [tabBarberId, setTabBarberId] = useState(null)

    const activeBarbers = barbers.filter(b => b.active)
    const tabBarber = activeBarbers.find(b => b.id === tabBarberId) || activeBarbers[0]
    const tabServices = tabBarber
        ? getServicesByBarber(services, tabBarber.id).filter(s => s.active)
        : []
    const grouped = groupServicesByCategory(tabServices)

    return (
        <div className="min-h-screen bg-creme">
            {/* ===== Topo vinho: cabeçalho + carrossel + chamada ===== */}
            <div className="bg-vinho text-creme-claro">
                <header className="container-custom flex items-center justify-between py-4">
                    <img src="/brand/doron-wordmark.png" alt="Doron Barber" className="h-7 w-auto" />
                    <a href={`tel:+55${BARBERSHOP_WHATSAPP}`} className="text-sm font-medium tabular-nums">
                        {PHONE_DISPLAY}
                    </a>
                </header>

                <div className="screen">
                    <HeroCarousel />
                </div>

                <div className="container-custom pt-8 pb-10">
                    <div className="screen">
                        <span className="eyebrow text-dourado">
                            <span className="inline-block w-6 h-px bg-dourado" />
                            Barbearia
                        </span>
                        <h1 className="font-display text-4xl md:text-5xl mt-4 mb-4 text-creme-claro">
                            Corte bem feito, com horário marcado.
                        </h1>
                        <p className="text-creme-claro/75 mb-7 max-w-md">
                            Escolha o serviço, o barbeiro e o horário. Leva menos de um minuto.
                        </p>
                        <Link to="/agendar" className="block">
                            <span className="btn btn-gold w-full justify-between text-base">
                                Agendar horário
                                <ArrowRight size={20} />
                            </span>
                        </Link>
                    </div>
                </div>
            </div>

            {/* ===== Serviços: preços por barbeiro ===== */}
            <section className="container-custom py-12">
                <div className="screen">
                    <div className="flex items-end justify-between border-b-2 border-tinta pb-3 mb-5">
                        <h2 className="font-display text-3xl text-tinta">Serviços</h2>
                        <span className="text-sm text-secundario">Preços por barbeiro</span>
                    </div>

                    {activeBarbers.length > 1 && (
                        <div role="tablist" aria-label="Serviços por barbeiro" className="grid grid-cols-2 border border-tinta mb-6">
                            {activeBarbers.map((barber) => {
                                const selected = barber.id === tabBarber.id
                                return (
                                    <button
                                        key={barber.id}
                                        type="button"
                                        role="tab"
                                        id={`tab-${barber.id}`}
                                        aria-selected={selected}
                                        aria-controls="servicos-do-barbeiro"
                                        onClick={() => setTabBarberId(barber.id)}
                                        className={`min-h-[48px] font-semibold transition-colors ${selected ? 'bg-tinta text-creme-claro' : 'bg-transparent text-tinta'}`}
                                    >
                                        {getFirstName(barber.name)}
                                    </button>
                                )
                            })}
                        </div>
                    )}

                    <div
                        id="servicos-do-barbeiro"
                        role={activeBarbers.length > 1 ? 'tabpanel' : undefined}
                        aria-labelledby={activeBarbers.length > 1 ? `tab-${tabBarber.id}` : undefined}
                    >
                        {grouped.map(([category, items]) => (
                            <div key={category} className="mb-6">
                                <h3 className="font-sans text-xs font-bold tracking-[0.14em] uppercase text-vinho border-b border-tinta pb-2 mb-1">
                                    {category}
                                </h3>
                                {items.map((service) => (
                                    <div key={service.id} className="flex items-baseline justify-between gap-4 py-3 border-b border-linha">
                                        <div>
                                            <p className="text-tinta">{service.name}</p>
                                            <p className="text-sm text-secundario">{formatDuration(service.duration)}</p>
                                        </div>
                                        <p className="font-semibold text-tinta whitespace-nowrap text-right">
                                            {service.priceFrom
                                                ? formatServicePrice(service, true)
                                                : formatReais(service.price)}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        ))}
                    </div>

                    {tabBarber && (
                        <Link
                            to={`/agendar?barbeiro=${tabBarber.id}`}
                            className="inline-flex items-center gap-2 font-semibold text-vinho underline underline-offset-4 min-h-[44px]"
                        >
                            Agendar com {getFirstName(tabBarber.name)}
                            <ArrowRight size={18} />
                        </Link>
                    )}
                </div>
            </section>

            {/* ===== Barbeiros ===== */}
            <section className="container-custom pb-12">
                <div className="screen">
                    <h2 className="font-display text-3xl text-tinta border-b-2 border-tinta pb-3 mb-5">Barbeiros</h2>
                    <div className="grid grid-cols-2 border-t border-l border-linha">
                        {activeBarbers.map((barber) => (
                            <div key={barber.id} className="border-b border-r border-linha p-4">
                                <img
                                    src={barber.photo}
                                    alt={barber.name}
                                    className="w-full aspect-square object-cover mb-3"
                                />
                                <h3 className="font-sans text-lg font-bold text-tinta leading-tight">{barber.name}</h3>
                                <p className="text-sm text-secundario mb-3">
                                    {(barber.specialties || []).slice(0, 3).join(', ') || barber.bio}
                                </p>
                                <Link
                                    to={`/agendar?barbeiro=${barber.id}`}
                                    className="inline-block font-semibold text-vinho underline underline-offset-4 min-h-[44px]"
                                >
                                    Agendar com {getFirstName(barber.name)}
                                </Link>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ===== Rodapé vinho ===== */}
            <footer className="bg-vinho text-creme-claro">
                <div className="container-custom py-10">
                    <div className="screen">
                        <img
                            src="/brand/doron-lockup.png"
                            alt="Doron Barber"
                            className="h-28 w-auto mx-auto mb-8"
                        />
                        <Link to="/agendar" className="block mb-8">
                            <span className="btn btn-gold w-full justify-between text-base">
                                Agendar horário
                                <ArrowRight size={20} />
                            </span>
                        </Link>

                        <div className="border-t border-creme-claro/20 pt-6 grid grid-cols-2 gap-6">
                            <div>
                                <p className="eyebrow text-dourado mb-2">WhatsApp</p>
                                <a
                                    href={generateWhatsAppLink(BARBERSHOP_WHATSAPP)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-sm text-creme-claro tabular-nums whitespace-nowrap"
                                >
                                    {PHONE_DISPLAY}
                                </a>
                            </div>
                            <div>
                                <p className="eyebrow text-dourado mb-2">Equipe</p>
                                <Link to="/admin/login" className="text-sm text-creme-claro underline underline-offset-4">
                                    Área do barbeiro
                                </Link>
                            </div>
                        </div>

                        <p className="text-sm text-creme-claro/60 mt-8">© 2026 Doron Barber</p>
                    </div>
                </div>
            </footer>
        </div>
    )
}

export default Landing
