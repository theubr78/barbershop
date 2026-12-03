import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, act } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AuthProvider, useAuth, NOT_RELEASED_MESSAGE } from '../contexts/AuthContext'
import { BarbershopProvider } from '../contexts/BarbershopContext'
import { authService, staffService } from '../services/firebaseService'

vi.mock('../services/firebaseService', () => ({
    authService: { login: vi.fn(), logout: vi.fn(), onAuthChange: vi.fn() },
    staffService: { get: vi.fn() },
}))

const Probe = () => {
    const { isAuthenticated, barberId, isOwner, loading, error, login } = useAuth()
    return (
        <>
            <output>{JSON.stringify({ isAuthenticated, barberId, isOwner, loading, error })}</output>
            <button onClick={() => login('a@a.com', 'x').catch(() => { })}>login</button>
        </>
    )
}

let emitAuth
const state = () => JSON.parse(screen.getByRole('status').textContent)
const renderAuth = () => render(
    <MemoryRouter>
        <BarbershopProvider>
            <AuthProvider><Probe /></AuthProvider>
        </BarbershopProvider>
    </MemoryRouter>
)
const signIn = () => act(async () => { await emitAuth({ uid: 'u1' }) })

describe('AuthContext', () => {
    beforeEach(() => {
        vi.clearAllMocks()
        vi.spyOn(console, 'error').mockImplementation(() => { })
        authService.logout.mockResolvedValue()
        authService.onAuthChange.mockImplementation(callback => {
            emitAuth = callback
            return () => { }
        })
    })

    it('entra com o barbeiro do documento staff', async () => {
        staffService.get.mockResolvedValue({ barberId: 'barber-2', role: 'barber' })
        renderAuth()
        await signIn()
        expect(staffService.get).toHaveBeenCalledWith('demo', 'u1')
        expect(state()).toEqual({ isAuthenticated: true, barberId: 'barber-2', isOwner: false, loading: false, error: null })
    })

    it('reconhece o dono', async () => {
        staffService.get.mockResolvedValue({ barberId: 'barber-1', role: 'owner' })
        renderAuth()
        await signIn()
        expect(state().isOwner).toBe(true)
    })

    it.each([
        ['sem documento staff', () => staffService.get.mockResolvedValue(null)],
        ['sem permissão', () => staffService.get.mockRejectedValue({ code: 'permission-denied' })],
    ])('%s: avisa e sai', async (_, arrange) => {
        arrange()
        renderAuth()
        await signIn()
        expect(state()).toMatchObject({ isAuthenticated: false, barberId: null, error: NOT_RELEASED_MESSAGE })
        expect(authService.logout).toHaveBeenCalled()
    })

    it('sem internet: não entra, mas mantém o login salvo', async () => {
        staffService.get.mockRejectedValue({ code: 'unavailable' })
        renderAuth()
        await signIn()
        expect(state().isAuthenticated).toBe(false)
        expect(state().error).toMatch(/internet/)
        expect(authService.logout).not.toHaveBeenCalled()
    })

    it('login lê o staff uma vez só', async () => {
        staffService.get.mockResolvedValue({ barberId: 'barber-1', role: 'owner' })
        authService.login.mockImplementation(async () => {
            emitAuth({ uid: 'u1' })
            return { uid: 'u1' }
        })
        renderAuth()
        await act(async () => { fireEvent.click(screen.getByText('login')) })
        expect(state().isAuthenticated).toBe(true)
        expect(staffService.get).toHaveBeenCalledTimes(1)
    })
})
