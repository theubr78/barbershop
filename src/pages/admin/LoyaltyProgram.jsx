import { Trophy } from 'lucide-react'
import { useApp } from '../../contexts/AppContext'
import Badge from '../../components/ui/Badge'
import AdminNav from '../../components/admin/AdminNav'
import { formatCurrency, getTierByPoints } from '../../utils/helpers'

const SectionTitle = ({ children }) => (
    <h2 className="font-sans text-xs font-bold tracking-[0.14em] uppercase text-vinho border-b border-tinta pb-2 mb-4 mt-8 first:mt-0">
        {children}
    </h2>
)

const LoyaltyProgram = () => {
    const { customers, loyaltyConfig } = useApp()

    const topCustomers = [...customers]
        .sort((a, b) => (b.loyaltyPoints || 0) - (a.loyaltyPoints || 0))
        .slice(0, 10)

    return (
        <div className="min-h-screen bg-creme">
            <header className="bg-vinho text-creme-claro">
                <div className="max-w-3xl mx-auto px-5 py-4">
                    <h1 className="font-display text-2xl text-creme-claro">Fidelidade</h1>
                </div>
            </header>

            <div className="max-w-3xl mx-auto px-5 pb-nav pt-5">
                {/* Níveis */}
                <SectionTitle>Níveis</SectionTitle>
                <div className="grid grid-cols-1 sm:grid-cols-3 border-t border-l border-linha">
                    {loyaltyConfig.tiers.map((tier) => (
                        <div key={tier.name} className="border-b border-r border-linha p-4">
                            <div className="flex items-center justify-between mb-2">
                                <h3 className="font-bold text-tinta">{tier.name}</h3>
                                <span className="text-xs text-secundario">
                                    {tier.minPoints}–{tier.maxPoints === 9999 ? '∞' : tier.maxPoints} pts
                                </span>
                            </div>
                            <ul className="space-y-1">
                                {tier.benefits.map((b, i) => (
                                    <li key={i} className="text-sm text-secundario">• {b}</li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>

                {/* Recompensas */}
                <SectionTitle>Recompensas</SectionTitle>
                <div>
                    {loyaltyConfig.rewards.map((reward) => (
                        <div key={reward.id} className="flex items-start justify-between gap-4 py-3 border-b border-linha">
                            <div>
                                <p className="font-medium text-tinta">{reward.name}</p>
                                <p className="text-sm text-secundario">{reward.description}</p>
                            </div>
                            <Badge variant="gold">{reward.pointsCost} pts</Badge>
                        </div>
                    ))}
                </div>

                {/* Ranking */}
                <SectionTitle>Top 10 clientes</SectionTitle>
                {topCustomers.length > 0 ? (
                    <div>
                        {topCustomers.map((c, index) => {
                            const tier = getTierByPoints(c.loyaltyPoints || 0, loyaltyConfig.tiers)
                            return (
                                <div key={c.id} className="flex items-center gap-4 py-3 border-b border-linha">
                                    <span className="w-8 flex-shrink-0 text-center">
                                        {index < 3
                                            ? <Trophy size={20} className="mx-auto text-dourado" />
                                            : <span className="text-secundario font-bold">#{index + 1}</span>}
                                    </span>
                                    <div className="flex-1 min-w-0">
                                        <p className="font-semibold text-tinta truncate">{c.name}</p>
                                        <p className="text-sm text-secundario">
                                            {c.visits || 0} visitas · {formatCurrency(c.totalSpent || 0)}
                                        </p>
                                    </div>
                                    <div className="text-right flex-shrink-0">
                                        <p className="font-bold text-tinta tabular-nums">{c.loyaltyPoints || 0}</p>
                                        <p className="text-xs text-secundario">{tier.name}</p>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                ) : (
                    <p className="text-secundario text-center py-8">Ainda não há clientes.</p>
                )}
            </div>

            <AdminNav active="/admin/fidelidade" />
        </div>
    )
}

export default LoyaltyProgram
