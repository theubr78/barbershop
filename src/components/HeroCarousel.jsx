import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { gallery } from '../data/gallery'

const AUTOPLAY_MS = 5000
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

const prefersReducedMotion = () => Boolean(window.matchMedia?.(REDUCED_MOTION)?.matches)

const HeroCarousel = ({ photos = gallery, className = '', height = 'h-[320px] md:h-[440px]' }) => {
    const trackRef = useRef(null)
    const [current, setCurrent] = useState(0)
    const [hovered, setHovered] = useState(false)
    const [touching, setTouching] = useState(false)
    const [focused, setFocused] = useState(false)
    const [reducedMotion, setReducedMotion] = useState(prefersReducedMotion)

    const total = photos.length
    const paused = hovered || touching || focused

    useEffect(() => {
        const media = window.matchMedia?.(REDUCED_MOTION)
        if (!media?.addEventListener) return

        const handleChange = () => setReducedMotion(media.matches)
        media.addEventListener('change', handleChange)
        return () => media.removeEventListener('change', handleChange)
    }, [])

    const goTo = (index) => {
        const track = trackRef.current
        if (!track) return
        track.scrollTo({
            left: index * track.clientWidth,
            behavior: reducedMotion ? 'auto' : 'smooth',
        })
    }

    const handleScroll = () => {
        const track = trackRef.current
        if (!track?.clientWidth) return
        const index = Math.round(track.scrollLeft / track.clientWidth)
        setCurrent(Math.min(Math.max(index, 0), total - 1))
    }

    // Recomeça a contagem a cada troca de foto, inclusive as feitas pelo usuário
    useEffect(() => {
        if (paused || reducedMotion || total < 2) return

        const timer = setTimeout(() => goTo((current + 1) % total), AUTOPLAY_MS)
        return () => clearTimeout(timer)
    }, [current, paused, reducedMotion, total])

    if (total === 0) return null

    return (
        <section
            aria-roledescription="carrossel"
            aria-label="Cortes feitos na barbearia"
            className={`relative w-full group ${className}`}
            // No toque o "mouse" não sai de cima: só o ponteiro de mouse conta
            onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(true)}
            onPointerLeave={() => setHovered(false)}
            onTouchStart={() => setTouching(true)}
            onTouchEnd={() => setTouching(false)}
            onTouchCancel={() => setTouching(false)}
            onKeyUp={() => setFocused(true)}
            onBlur={() => setFocused(false)}
        >
            <div
                ref={trackRef}
                onScroll={handleScroll}
                tabIndex={0}
                aria-label="Fotos dos cortes"
                className={`carousel-track ${height}`}
            >
                {photos.map((photo, index) => (
                    <div key={photo.src} className="carousel-slide">
                        <img
                            src={photo.src}
                            alt={photo.alt}
                            width="1086"
                            height="1448"
                            loading={index === 0 ? 'eager' : 'lazy'}
                            decoding="async"
                            draggable="false"
                            className="carousel-img kenburns"
                            style={{ objectPosition: photo.position || 'center' }}
                        />
                    </div>
                ))}
            </div>

            {/* Progresso do autoplay */}
            {total > 1 && !reducedMotion && (
                <div className="carousel-progress">
                    <span
                        key={current}
                        className="carousel-progress-fill run"
                        style={{ animationPlayState: paused ? 'paused' : 'running' }}
                    />
                </div>
            )}

            {/* Setas (desktop) */}
            {total > 1 && (
                <>
                    <button
                        type="button"
                        onClick={() => goTo((current - 1 + total) % total)}
                        aria-label="Foto anterior"
                        className="carousel-arrow left-3 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                        <ChevronLeft size={22} />
                    </button>
                    <button
                        type="button"
                        onClick={() => goTo((current + 1) % total)}
                        aria-label="Próxima foto"
                        className="carousel-arrow right-3 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                        <ChevronRight size={22} />
                    </button>
                </>
            )}

            {/* Indicadores sobre a foto: filetes dourado/claro + contador */}
            <div
                className="absolute inset-x-0 bottom-0 flex items-end justify-between px-3 pb-3 z-[2]"
                style={{ background: 'linear-gradient(to top, rgba(31,26,24,0.5), transparent)' }}
            >
                <div className="flex">
                    {photos.map((photo, index) => (
                        <button
                            key={photo.src}
                            type="button"
                            onClick={() => goTo(index)}
                            aria-label={`Foto ${index + 1} de ${total}`}
                            aria-current={index === current ? 'true' : undefined}
                            className="flex items-center justify-center w-9 h-11"
                        >
                            <span
                                className="block h-[3px] transition-all duration-300"
                                style={{
                                    width: index === current ? '28px' : '18px',
                                    backgroundColor: index === current ? '#dba442' : 'rgba(246,239,230,0.55)',
                                }}
                            />
                        </button>
                    ))}
                </div>
                <p className="text-sm text-creme-claro/90 tabular-nums font-medium pb-2">{current + 1} / {total}</p>
            </div>
        </section>
    )
}

export default HeroCarousel
