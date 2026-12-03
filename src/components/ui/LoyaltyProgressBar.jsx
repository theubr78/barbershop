const LoyaltyProgressBar = ({ cuts = 0, size = 'md', className = '' }) => {
    const progress = (cuts / 10) * 100
    const isNearReward = cuts >= 8

    const sizes = {
        sm: 'h-1.5',
        md: 'h-2',
        lg: 'h-3',
    }

    return (
        <div className={`w-full ${className}`}>
            <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-secundario">Fidelidade</span>
                <span className={`text-xs font-bold ${isNearReward ? 'text-[#8a5a10]' : 'text-tinta'}`}>
                    {cuts}/10 Cortes
                </span>
            </div>

            <div className={`w-full ${sizes[size]} bg-linha overflow-hidden`}>
                <div
                    className="h-full bg-dourado transition-all duration-500"
                    style={{ width: `${progress}%` }}
                />
            </div>

            {isNearReward && (
                <p className="text-xs text-[#8a5a10] mt-1">
                    Quase lá! Faltam {10 - cuts} corte{10 - cuts > 1 ? 's' : ''}.
                </p>
            )}
        </div>
    )
}

export default LoyaltyProgressBar
