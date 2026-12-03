import { useState, useRef, useEffect, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { ChevronDown, Clock, CheckCircle, PlayCircle, XCircle, Check } from 'lucide-react'

const StatusDropdown = ({ currentStatus, onStatusChange, disabled = false }) => {
    const [isOpen, setIsOpen] = useState(false)
    const [menuStyle, setMenuStyle] = useState({})
    const buttonRef = useRef(null)
    const menuRef = useRef(null)

    const statuses = [
        { value: 'pending', label: 'Pendente', icon: Clock, cls: 'text-[#8a5a10] bg-dourado/20' },
        { value: 'confirmed', label: 'Confirmado', icon: CheckCircle, cls: 'text-vinho bg-vinho/10' },
        { value: 'in-progress', label: 'Atendendo', icon: PlayCircle, cls: 'text-creme-claro bg-tinta' },
        { value: 'completed', label: 'Concluído', icon: Check, cls: 'text-[#1c6733] bg-[#1c6733]/12' },
        { value: 'cancelled', label: 'Cancelado', icon: XCircle, cls: 'text-red-700 bg-red-700/10' },
    ]

    const currentStatusObj = statuses.find(s => s.value === currentStatus) || statuses[0]
    const CurrentIcon = currentStatusObj.icon

    const calculatePosition = useCallback(() => {
        if (!buttonRef.current) return
        const rect = buttonRef.current.getBoundingClientRect()
        const menuHeight = statuses.length * 48 + 8
        const spaceBelow = window.innerHeight - rect.bottom - 8
        const openUpward = spaceBelow < menuHeight

        const style = {
            position: 'fixed',
            right: Math.max(8, window.innerWidth - rect.right),
            width: 192,
            zIndex: 9999,
        }

        if (openUpward) {
            style.bottom = window.innerHeight - rect.top + 4
        } else {
            style.top = rect.bottom + 4
        }

        setMenuStyle(style)
    }, [])

    useEffect(() => {
        if (!isOpen) return

        const handleClickOutside = (event) => {
            if (
                buttonRef.current && !buttonRef.current.contains(event.target) &&
                menuRef.current && !menuRef.current.contains(event.target)
            ) {
                setIsOpen(false)
            }
        }

        const handleScroll = () => setIsOpen(false)

        document.addEventListener('mousedown', handleClickOutside)
        document.addEventListener('touchstart', handleClickOutside)
        window.addEventListener('scroll', handleScroll, true)
        return () => {
            document.removeEventListener('mousedown', handleClickOutside)
            document.removeEventListener('touchstart', handleClickOutside)
            window.removeEventListener('scroll', handleScroll, true)
        }
    }, [isOpen])

    const handleToggle = () => {
        if (disabled) return
        if (!isOpen) calculatePosition()
        setIsOpen(!isOpen)
    }

    const handleSelect = (status) => {
        onStatusChange(status)
        setIsOpen(false)
    }

    const menu = isOpen && !disabled && createPortal(
        <div
            ref={menuRef}
            style={menuStyle}
            className="bg-white border border-linha overflow-hidden"
        >
            {statuses.map((status) => {
                const Icon = status.icon
                const isSelected = status.value === currentStatus

                return (
                    <button
                        key={status.value}
                        onClick={() => handleSelect(status.value)}
                        className={`flex items-center gap-3 w-full px-4 py-3 text-sm transition-colors ${isSelected ? status.cls : 'text-tinta hover:bg-creme'}`}
                    >
                        <Icon size={18} />
                        <span className="flex-1 text-left">{status.label}</span>
                        {isSelected && <Check size={16} />}
                    </button>
                )
            })}
        </div>,
        document.body
    )

    return (
        <>
            <button
                ref={buttonRef}
                onClick={handleToggle}
                disabled={disabled}
                className={`flex items-center gap-2 px-3 py-2 min-h-[40px] border transition-colors text-sm font-semibold ${currentStatusObj.cls} border-current ${disabled ? 'opacity-70 cursor-not-allowed' : 'cursor-pointer'}`}
            >
                <CurrentIcon size={16} />
                <span>{currentStatusObj.label}</span>
                {!disabled && <ChevronDown size={16} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />}
            </button>
            {menu}
        </>
    )
}

export default StatusDropdown
