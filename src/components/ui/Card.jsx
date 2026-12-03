import { forwardRef } from 'react'

const Card = forwardRef(({
    children,
    variant = 'default',
    hover = false,
    className = '',
    ...props
}, ref) => {
    // 'glass' era um estilo do tema antigo; agora tudo usa o cartão padrão
    const baseClasses = 'card'
    const hoverClasses = hover ? 'card-hover' : ''
    const classes = `${baseClasses} ${hoverClasses} ${className}`

    return (
        <div ref={ref} className={classes} {...props}>
            {children}
        </div>
    )
})

Card.displayName = 'Card'

export default Card
