import { Link } from 'react-router-dom'
import { Home, CalendarDays, Users, Award } from 'lucide-react'

const items = [
    { icon: Home, label: 'Hoje', to: '/admin' },
    { icon: CalendarDays, label: 'Agenda', to: '/admin/agenda' },
    { icon: Users, label: 'Clientes', to: '/admin/clientes' },
    { icon: Award, label: 'Fidelidade', to: '/admin/fidelidade' },
]

// Navegação inferior fixa do painel (igual em todas as telas da equipe)
const AdminNav = ({ active }) => (
    <nav className="fixed bottom-0 left-0 right-0 bg-creme border-t border-linha safe-bottom z-20">
        <div className="max-w-3xl mx-auto flex items-center justify-around px-2 py-2">
            {items.map((item) => {
                const on = item.to === active
                return (
                    <Link key={item.to} to={item.to} className="flex flex-col items-center gap-1 p-2 flex-1 min-h-[44px]">
                        <item.icon size={20} className={on ? 'text-vinho' : 'text-secundario'} />
                        <span className={`text-xs ${on ? 'text-vinho font-semibold' : 'text-secundario'}`}>{item.label}</span>
                    </Link>
                )
            })}
        </div>
    </nav>
)

export default AdminNav
