import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, act } from '@testing-library/react'
import HeroCarousel from './HeroCarousel'
import { gallery } from '../data/gallery'

const WIDTH = 390
let scrollTo
let reduced = false

const track = () => screen.getByLabelText('Fotos dos cortes')
const wait = (ms) => act(() => { vi.advanceTimersByTime(ms) })
const scrollToPhoto = (index) => {
    Object.defineProperty(track(), 'scrollLeft', { value: index * WIDTH, configurable: true })
    fireEvent.scroll(track())
}

describe('HeroCarousel', () => {
    beforeEach(() => {
        vi.useFakeTimers()
        reduced = false
        scrollTo = vi.fn()
        Element.prototype.scrollTo = scrollTo
        Object.defineProperty(HTMLElement.prototype, 'clientWidth', { value: WIDTH, configurable: true })
        window.matchMedia = () => ({ matches: reduced, addEventListener() {}, removeEventListener() {} })
    })

    afterEach(() => {
        vi.useRealTimers()
        delete Element.prototype.scrollTo
        delete HTMLElement.prototype.clientWidth
        delete window.matchMedia
    })

    it('mostra as fotos na ordem, só a primeira sem lazy', () => {
        render(<HeroCarousel />)
        const images = screen.getAllByRole('img')
        expect(images.map(i => i.getAttribute('src'))).toEqual(gallery.map(p => p.src))
        expect(images.map(i => i.getAttribute('loading'))).toEqual(['eager', 'lazy', 'lazy'])
        expect(screen.getByText('1 / 3')).toBeInTheDocument()
    })

    it('rola até a foto do indicador clicado', () => {
        render(<HeroCarousel />)
        fireEvent.click(screen.getByLabelText('Foto 3 de 3'))
        expect(scrollTo).toHaveBeenCalledWith({ left: 2 * WIDTH, behavior: 'smooth' })
    })

    it('o indicador acompanha o scroll', () => {
        render(<HeroCarousel />)
        scrollToPhoto(1)
        expect(screen.getByText('2 / 3')).toBeInTheDocument()
        expect(screen.getByLabelText('Foto 2 de 3')).toHaveAttribute('aria-current', 'true')
    })

    it('avança a cada 5 s e volta ao início', () => {
        render(<HeroCarousel />)
        wait(4900)
        expect(scrollTo).not.toHaveBeenCalled()
        wait(200)
        expect(scrollTo).toHaveBeenLastCalledWith({ left: WIDTH, behavior: 'smooth' })
        scrollToPhoto(2)
        wait(5000)
        expect(scrollTo).toHaveBeenLastCalledWith({ left: 0, behavior: 'smooth' })
    })

    it('pausa enquanto o usuário toca', () => {
        render(<HeroCarousel />)
        fireEvent.touchStart(track())
        wait(20000)
        expect(scrollTo).not.toHaveBeenCalled()
        fireEvent.touchEnd(track())
        wait(5000)
        expect(scrollTo).toHaveBeenCalledTimes(1)
    })

    it('não avança sozinho com movimento reduzido', () => {
        reduced = true
        render(<HeroCarousel />)
        wait(20000)
        expect(scrollTo).not.toHaveBeenCalled()
    })
})
