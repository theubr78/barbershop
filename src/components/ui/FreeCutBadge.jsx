import { Gift } from 'lucide-react'

const FreeCutBadge = ({ count = 1, size = 'md' }) => {
    if (count <= 0) return null

    const sizes = {
        sm: 'text-xs px-2 py-1',
        md: 'text-sm px-3 py-1.5',
        lg: 'text-base px-4 py-2',
    }

    return (
        <div className={`inline-flex items-center gap-2 font-bold bg-dourado text-vinho-escuro ${sizes[size]}`}>
            <Gift size={size === 'sm' ? 14 : size === 'lg' ? 20 : 16} />
            <span>{count} Corte{count > 1 ? 's' : ''} Grátis!</span>
        </div>
    )
}

export default FreeCutBadge
