import { X, Check, Gift } from 'lucide-react'
import { formatServicePrice, formatTime } from '../../utils/helpers'
import Button from '../ui/Button'

const ServiceCompletionModal = ({
    isOpen,
    onClose,
    appointment,
    customer,
    service,
    barber,
    onConfirm,
    onRedeemFreeCut
}) => {
    if (!isOpen || !appointment || !customer || !service || !barber) return null

    const hasFreeCut = customer.freeCutsAvailable > 0
    const cutsProgress = customer.loyaltyCuts || 0
    const willEarnReward = cutsProgress === 9

    return (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fade-in">
            <div className="absolute inset-0 bg-vinho-escuro/60" onClick={onClose} />

            <div className="relative bg-creme border-t sm:border border-linha modal-scroll w-full max-w-md animate-slide-up">
                {/* Cabeçalho */}
                <div className="flex items-center justify-between p-5 border-b border-linha">
                    <h2 className="font-display text-2xl text-tinta">Finalizar Serviço</h2>
                    <button onClick={onClose} aria-label="Fechar" className="p-2 -mr-2 text-tinta">
                        <X size={20} />
                    </button>
                </div>

                <div className="p-5 space-y-4">
                    {/* Corte grátis disponível */}
                    {hasFreeCut && (
                        <div className="p-4 bg-dourado/15 border border-dourado">
                            <div className="flex items-center gap-2 mb-2">
                                <Gift className="text-[#8a5a10]" size={20} />
                                <h3 className="font-bold text-[#8a5a10]">CLIENTE TEM CORTE GRÁTIS!</h3>
                            </div>
                            <p className="text-sm text-tinta mb-3">
                                Este cliente possui {customer.freeCutsAvailable} corte{customer.freeCutsAvailable > 1 ? 's' : ''} grátis disponível{customer.freeCutsAvailable > 1 ? 'eis' : ''}. Deseja aplicar agora?
                            </p>
                            <Button
                                onClick={() => { onRedeemFreeCut(); onClose() }}
                                variant="gold"
                                className="w-full"
                            >
                                Resgatar Corte Grátis
                            </Button>
                        </div>
                    )}

                    {/* Vai ganhar recompensa */}
                    {willEarnReward && !hasFreeCut && (
                        <div className="p-4 bg-vinho/5 border border-vinho">
                            <p className="text-sm font-bold text-vinho">
                                🎉 Este cliente vai GANHAR um corte grátis após este serviço!
                            </p>
                        </div>
                    )}

                    {/* Resumo */}
                    <dl className="text-sm">
                        <div className="py-1">
                            <dt className="text-xs text-secundario">Cliente</dt>
                            <dd className="text-tinta font-medium">{customer.name}</dd>
                        </div>
                        <div className="py-1">
                            <dt className="text-xs text-secundario">Serviço</dt>
                            <dd className="text-tinta font-medium">{service.name}</dd>
                        </div>
                        <div className="grid grid-cols-2 gap-3 py-1">
                            <div>
                                <dt className="text-xs text-secundario">Barbeiro</dt>
                                <dd className="text-tinta font-medium">{barber.name}</dd>
                            </div>
                            <div>
                                <dt className="text-xs text-secundario">Horário</dt>
                                <dd className="text-tinta font-medium tabular-nums">{formatTime(appointment.time)}</dd>
                            </div>
                        </div>
                        <div className="flex justify-between items-center pt-3 mt-2 border-t border-linha">
                            <dt className="text-secundario">Valor</dt>
                            <dd className="text-2xl font-bold text-tinta">{formatServicePrice(service, true)}</dd>
                        </div>
                    </dl>

                    {/* Progresso fidelidade */}
                    <div className="pt-3 border-t border-linha">
                        <span className="text-xs text-secundario mb-2 block">Progresso Fidelidade</span>
                        <div className="flex items-center gap-2">
                            <div className="flex-1 h-2 bg-linha overflow-hidden">
                                <div className="h-full bg-dourado" style={{ width: `${(cutsProgress / 10) * 100}%` }} />
                            </div>
                            <span className="text-sm font-bold text-[#8a5a10]">{cutsProgress}/10</span>
                        </div>
                        <p className="text-xs text-secundario mt-1">
                            Após este serviço: {cutsProgress + 1}/10 cortes
                        </p>
                    </div>
                </div>

                {/* Ações */}
                <div className="flex gap-3 p-5 border-t border-linha">
                    <Button onClick={onClose} variant="secondary" className="flex-1">Cancelar</Button>
                    <Button
                        onClick={() => { onConfirm(); onClose() }}
                        icon={<Check size={20} />}
                        className="flex-1"
                    >
                        Confirmar
                    </Button>
                </div>
            </div>
        </div>
    )
}

export default ServiceCompletionModal
