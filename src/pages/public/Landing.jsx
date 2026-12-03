import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useApp } from '../../contexts/AppContext'
import HeroCarousel from '../../components/HeroCarousel'
import Reveal from '../../components/Reveal'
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

const Kicker = ({ children, tone = 'vinho' }) => (
    <span className={`eyebrow ${tone === 'gold' ? 'text-dourado' : 'text-vinho'}`}>
        <span className={`inline-block w-6 h-px ${tone === 'gold' ? 'bg-dourado' : 'bg-vinho'}`} />
        {children}
    </span>
)

const Landing = () => {
    const { services, barbers } = useApp()
    const [tabBarberId, setTabBarberId] = useState(null)
    const [scrolled, setScrolled] = useState(false)

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 8)
        onScroll()
        window.addEventListener('scroll', onScroll, { passive: true })
        return () => window.removeEventListener('scroll', onScroll)
    }, [])

    const activeBarbers = barbers.filter(b => b.active)
    const tabBarber = activeBarbers.find(b => b.id === tabBarberId) || activeBarbers[0]
    const tabServices = tabBarber
        ? getServicesByBarber(services, tabBarber.id).filter(s => s.active)
        : []
    const grouped = groupServicesByCategory(tabServices)

    return (
        <div className="min-h-screen bg-creme">
            {/* ===== Cabeçalho fixo ===== */}
            <header className={`site-header bg-vinho text-creme-claro ${scrolled ? 'scrolled' : ''}`}>
                <div className="container-custom flex items-center justify-between py-4 md:py-5">
                    <img src="/brand/doron-wordmark.png" alt="Doron Barber" className="h-7 md:h-8 w-auto" />
                    <div className="flex items-center gap-5">
                        <a href={`tel:+55${BARBERSHOP_WHATSAPP}`} className="hidden sm:block text-sm font-medium tabular-nums text-creme-claro/90">
                            {PHONE_DISPLAY}
                        </a>
                        <Link to="/agendar" className="link-arrow inline-flex items-center gap-1.5 text-dourado font-semibold text-sm">
                            Agendar
                            <ArrowRight size={16} />
                        </Link>
                    </div>
                </div>
            </header>

            {/* ===== Hero vinho ===== */}
            <div className="bg-vinho text-creme-claro">
                <div className="container-custom pb-12 md:py-12 lg:py-16">
                    <div className="grid lg:grid-cols-2 lg:gap-14 lg:items-center">
                        <Reveal className="mb-8 lg:mb-0">
                            <HeroCarousel height="h-[320px] md:h-[420px] lg:h-[520px]" />
                        </Reveal>
                        <Reveal delay={120} className="max-w-md">
                            <Kicker tone="gold">Barbearia</Kicker>
                            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl mt-4 mb-4 text-creme-claro">
                                Corte bem feito, com horário marcado.
                            </h1>
                            <p className="text-creme-claro/75 mb-7 max-w-md">
                                Escolha o serviço, o barbeiro e o horário. Leva menos de um minuto.
                            </p>
                            <Link to="/agendar" className="block max-w-sm">
                                <span className="btn btn-gold w-full justify-between text-base">
                                    Agendar horário
                                    <ArrowRight size={20} />
                                </span>
                            </Link>
                        </Reveal>
                    </div>
                </div>
            </div>

            {/* ===== Serviços ===== */}
            <section className="container-custom py-16 md:py-24">
                <Reveal className="max-w-5xl mx-auto">
                    <Kicker>O cardápio</Kicker>
                    <div className="flex items-end justify-between border-b-2 border-tinta pb-3 mb-6 mt-3">
                        <h2 className="font-display text-3xl md:text-4xl lg:text-5xl text-tinta">Serviços</h2>
                        <span className="text-sm text-secundario">Preços por barbeiro</span>
                    </div>

                    {activeBarbers.length > 1 && (
                        <div role="tablist" aria-label="Serviços por barbeiro" className="grid grid-cols-2 border border-tinta mb-8 max-w-sm">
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
                                        className={`min-h-[48px] font-semibold transition-colors ${selected ? 'bg-tinta text-creme-claro' : 'bg-transparent text-tinta hover:bg-tinta/5'}`}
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
                        className="md:columns-2 md:gap-x-14"
                    >
                        {grouped.map(([category, items]) => (
                            <div key={category} className="mb-8 break-inside-avoid">
                                <h3 className="font-sans text-xs font-bold tracking-[0.14em] uppercase text-vinho border-b border-tinta pb-2 mb-1">
                                    {category}
                                </h3>
                                {items.map((service) => (
                                    <div key={service.id} className="flex items-baseline justify-between gap-4 py-3 border-b border-linha transition-colors hover:bg-[rgba(71,1,3,0.03)]">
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
                </Reveal>
            </section>

            {/* ===== Barbeiros ===== */}
            <section className="bg-creme-claro border-t border-linha">
                <div className="container-custom py-16 md:py-24">
                    <Reveal className="max-w-4xl mx-auto">
                        <Kicker>A equipe</Kicker>
                        <h2 className="font-display text-3xl md:text-4xl lg:text-5xl text-tinta border-b-2 border-tinta pb-3 mb-6 mt-3">Barbeiros</h2>
                        <div className="grid grid-cols-2 border-t border-l border-linha">
                            {activeBarbers.map((barber) => (
                                <div
                                    key={barber.id}
                                    className="barber-card border-b border-r border-linha p-4 md:p-6 bg-creme"
                                >
                                    <div className="barber-photo w-full aspect-square mb-3">
                                        <img
                                            src={barber.photo}
                                            alt={barber.name}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                    <h3 className="font-sans text-lg font-bold text-tinta leading-tight">{barber.name}</h3>
                                    <p className="text-sm text-secundario mb-3">
                                        {(barber.specialties || []).slice(0, 3).join(', ') || barber.bio}
                                    </p>
                                    <Link
                                        to={`/agendar?barbeiro=${barber.id}`}
                                        className="link-arrow inline-flex items-center gap-1.5 font-semibold text-vinho underline underline-offset-4 min-h-[44px]"
                                    >
                                        Agendar com {getFirstName(barber.name)}
                                        <ArrowRight size={16} />
                                    </Link>
                                </div>
                            ))}
                        </div>
                    </Reveal>
                </div>
            </section>

            {/* ===== Rodapé vinho ===== */}
            <footer className="bg-vinho text-creme-claro">
                <div className="container-custom py-14 md:py-20">
                    <Reveal className="max-w-2xl mx-auto text-center">
                        <img
                            src="/brand/doron-lockup.png"
                            alt="Doron Barber"
                            className="h-28 w-auto mx-auto mb-8"
                        />
                        <Link to="/agendar" className="block max-w-md mx-auto mb-8">
                            <span className="btn btn-gold w-full justify-between text-base">
                                Agendar horário
                                <ArrowRight size={20} />
                            </span>
                        </Link>

                        <div className="border-t border-creme-claro/20 pt-6">
                            <p className="eyebrow text-dourado mb-2 justify-center">WhatsApp</p>
                            <a
                                href={generateWhatsAppLink(BARBERSHOP_WHATSAPP)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm text-creme-claro tabular-nums whitespace-nowrap"
                            >
                                {PHONE_DISPLAY}
                            </a>
                        </div>

                        <p className="text-sm text-creme-claro/60 mt-8">© 2026 Doron Barber</p>
                    </Reveal>
                </div>
            </footer>
        </div>
    )
}

export default Landing
