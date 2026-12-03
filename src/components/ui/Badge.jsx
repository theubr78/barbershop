const Badge = ({ children, variant = 'primary', className = '' }) => {
    const baseClasses = 'badge'

    const variantClasses = {
        primary: 'badge-primary',
        gold: 'badge-gold',
        success: 'badge-success',
        dark: 'badge-dark',
    }

    const classes = `${baseClasses} ${variantClasses[variant] || variantClasses.primary} ${className}`

    return (
        <span className={classes}>
            {children}
        </span>
    )
}

export default Badge
