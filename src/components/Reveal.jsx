import { useEffect, useRef, useState } from 'react'

// Revela o conteúdo com um leve fade-up quando entra na tela (uma vez só).
// Respeita "reduzir movimento" via CSS (.reveal fica visível na hora).
const Reveal = ({ as: Tag = 'div', className = '', delay = 0, children, ...rest }) => {
    const ref = useRef(null)
    const [visible, setVisible] = useState(false)

    useEffect(() => {
        const el = ref.current
        if (!el) return
        if (typeof IntersectionObserver === 'undefined') {
            setVisible(true)
            return
        }
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        setVisible(true)
                        observer.disconnect()
                    }
                })
            },
            { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
        )
        observer.observe(el)
        return () => observer.disconnect()
    }, [])

    return (
        <Tag
            ref={ref}
            className={`reveal ${visible ? 'is-visible' : ''} ${className}`}
            style={{ transitionDelay: visible ? `${delay}ms` : '0ms' }}
            {...rest}
        >
            {children}
        </Tag>
    )
}

export default Reveal
