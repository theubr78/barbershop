import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, act, waitFor } from '@testing-library/react'
import { AppProvider, useApp } from '../contexts/AppContext'
import { appointmentsService, customersService, busySlotsService } from '../services/firebaseService'

let staff = null
vi.mock('../contexts/AuthContext', () => ({ useAuth: () => ({ staff }) }))
vi.mock('../contexts/BarbershopContext', () => ({ useBarbershop: () => ({ barbershopId: 'demo' }) }))
vi.mock('../services/firebaseService', () => ({
    servicesService: { getAll: vi.fn().mockResolvedValue([{ id: 's1', price: 35, duration: 45 }]) },
    barbersService: { getAll: vi.fn().mockResolvedValue([]) },
    customersService: { subscribe: vi.fn(() => () => { }) },
    appointmentsService: { subscribeByBarber: vi.fn(() => () => { }), add: vi.fn() },
    busySlotsService: { subscribe: vi.fn(() => () => { }) },
}))

let app
const Probe = () => {
    app = useApp()
    return <output>{String(app.loading)}</output>
}

const renderApp = async () => {
    render(<AppProvider><Probe /></AppProvider>)
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('false'))
}

describe('AppContext', () => {
    beforeEach(() => {
        vi.clearAllMocks()
        vi.spyOn(console, 'log').mockImplementation(() => { })
        staff = null
    })

    it('site público não lê clientes nem agendamentos, só horários ocupados', async () => {
        await renderApp()
        expect(customersService.subscribe).not.toHaveBeenCalled()
        expect(appointmentsService.subscribeByBarber).not.toHaveBeenCalled()
        expect(busySlotsService.subscribe).toHaveBeenCalled()
    })

    it('painel só assina os agendamentos do barbeiro logado', async () => {
        staff = { barberId: 'barber-2', role: 'barber' }
        await renderApp()
        expect(appointmentsService.subscribeByBarber).toHaveBeenCalledTimes(1)
        expect(appointmentsService.subscribeByBarber.mock.calls[0].slice(0, 2)).toEqual(['demo', 'barber-2'])
    })

    it('agenda gravando a duração do serviço', async () => {
        appointmentsService.add.mockResolvedValue({ id: 'a1' })
        await renderApp()
        const appointment = { serviceId: 's1', barberId: 'b1' }
        await act(async () => { await app.addAppointment(appointment) })
        expect(appointmentsService.add).toHaveBeenCalledWith('demo', appointment, 45)
    })
})
