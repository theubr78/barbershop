import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react'
import BookingFlow from '../pages/public/BookingFlow'
import { MemoryRouter } from 'react-router-dom'

// Mock the AppContext
const mockAddAppointment = vi.fn()
const mockAddCustomer = vi.fn()

const mockServices = [
    { id: 's1', barberId: 'b1', name: 'Corte de Cabelo', price: 50, duration: 30, active: true },
    { id: 's2', barberId: 'b1', name: 'Luzes', price: 120, priceFrom: true, duration: 120, active: true },
    { id: 's3', barberId: 'b2', name: 'Pezinho', price: 15, duration: 15, active: true },
    { id: 's4', barberId: 'b2', name: 'Serviço Inativo', price: 15, duration: 15, active: false },
]

const mockBarbers = [
    {
        id: 'b1',
        name: 'Carlos',
        active: true,
        photo: 'url-to-photo',
        schedule: {
            monday: { start: '09:00', end: '18:00' },
            tuesday: { start: '09:00', end: '18:00' },
            wednesday: { start: '09:00', end: '18:00' },
            thursday: { start: '09:00', end: '18:00' },
            friday: { start: '07:30', end: '13:00' },
            saturday: { start: '09:00', end: '18:00' },
            sunday: { start: '09:00', end: '18:00' }
        },
        specialties: ['Corte', 'Barba']
    },
    { id: 'b2', name: 'Felipe', active: true, photo: 'url', schedule: {}, specialties: ['Corte'] },
    { id: 'b3', name: 'Inativo', active: false, photo: 'url', schedule: {}, specialties: [] },
]

// Mock the useApp hook
vi.mock('../contexts/AppContext', async (importOriginal) => {
    const actual = await importOriginal()
    return {
        ...actual,
        useApp: () => ({
            services: mockServices,
            barbers: mockBarbers,
            busySlots: [],
            addAppointment: mockAddAppointment,
            addCustomer: mockAddCustomer,
            customers: []
        })
    }
})

// Mock useNavigate
const mockNavigate = vi.fn()
vi.mock('react-router-dom', async (importOriginal) => {
    const actual = await importOriginal()
    return {
        ...actual,
        useNavigate: () => mockNavigate
    }
})

const renderFlow = (url = '/agendar') => render(
    <MemoryRouter initialEntries={[url]}>
        <BookingFlow />
    </MemoryRouter>
)

const next = () => fireEvent.click(screen.getByText('Próximo'))

const chooseDateAndTime = () => {
    const dates = screen.getAllByRole('button').filter(btn => btn.className.includes('p-3 rounded-lg border'))
    fireEvent.click(dates[1])
    expect(screen.getByText('Horários Disponíveis')).toBeInTheDocument()

    fireEvent.click(screen.getAllByRole('button').filter(btn => /^\d{2}:\d{2}$/.test(btn.textContent))[0])
}

describe('BookingFlow Integration', () => {
    beforeEach(() => {
        vi.clearAllMocks()
        localStorage.clear()
        mockAddCustomer.mockResolvedValue({ id: 'c1' })
        mockAddAppointment.mockResolvedValue({ id: 'a1' })
        vi.spyOn(window, 'open').mockReturnValue({})
    })

    it('agenda na ordem: barbeiro, serviço, data e dados', async () => {
        renderFlow()

        // 1. Com quem?
        expect(screen.getByText('Com quem?')).toBeInTheDocument()
        expect(screen.queryByText('Corte de Cabelo')).not.toBeInTheDocument()
        expect(screen.queryByText('Inativo')).not.toBeInTheDocument()
        expect(screen.queryByText(/sem preferência/i)).not.toBeInTheDocument()
        expect(screen.getByText('Próximo').closest('button')).toBeDisabled()
        fireEvent.click(screen.getByText('Carlos'))
        next()

        // 2. Serviço
        fireEvent.click(screen.getByText('Corte de Cabelo'))
        next()

        // 3. Data e horário
        chooseDateAndTime()
        next()

        // 4. Dados
        fireEvent.change(screen.getByLabelText(/Nome Completo/i), { target: { value: 'Test User' } })
        fireEvent.change(screen.getByLabelText(/Telefone/i), { target: { value: '(11) 99999-9999' } })
        fireEvent.click(screen.getByText('Confirmar Agendamento'))

        await waitFor(() => {
            expect(mockNavigate).toHaveBeenCalledWith('/confirmacao/a1', expect.objectContaining({
                state: expect.objectContaining({ barber: expect.objectContaining({ name: 'Carlos' }) })
            }))
        })
        expect(mockAddCustomer).toHaveBeenCalledWith({ name: 'Test User', phone: '(11) 99999-9999' })
        expect(mockAddAppointment).toHaveBeenCalledWith(expect.objectContaining({
            customerId: 'c1',
            barberId: 'b1',
            serviceId: 's1',
            status: 'pending'
        }))
        await waitFor(() => expect(window.open).toHaveBeenCalledWith(expect.stringContaining('Carlos'), '_blank'))
    })

    it('mostra só os serviços ativos do barbeiro escolhido', () => {
        renderFlow()
        fireEvent.click(screen.getByText('Felipe'))
        next()

        expect(screen.getByText('Pezinho')).toBeInTheDocument()
        expect(screen.queryByText('Corte de Cabelo')).not.toBeInTheDocument()
        expect(screen.queryByText('Serviço Inativo')).not.toBeInTheDocument()
    })

    it('mostra "a partir de" só no serviço com priceFrom', () => {
        renderFlow('/agendar?barbeiro=b1')
        expect(within(screen.getByText('Luzes').closest('.card')).getByText('a partir de')).toBeInTheDocument()
        expect(within(screen.getByText('Corte de Cabelo').closest('.card')).queryByText('a partir de')).not.toBeInTheDocument()
    })

    it('?barbeiro= já abre nos serviços dele', () => {
        renderFlow('/agendar?barbeiro=b2')
        expect(screen.getByText('Pezinho')).toBeInTheDocument()
        expect(screen.queryByText('Com quem?')).not.toBeInTheDocument()
    })

    it.each(['nao-existe', 'b3'])('?barbeiro=%s inválido ou inativo abre na escolha do barbeiro', (id) => {
        renderFlow(`/agendar?barbeiro=${id}`)
        expect(screen.getByText('Com quem?')).toBeInTheDocument()
    })

    it('trocar de barbeiro limpa o serviço escolhido', () => {
        renderFlow('/agendar?barbeiro=b1')
        fireEvent.click(screen.getByText('Corte de Cabelo'))
        fireEvent.click(screen.getByText('Voltar'))
        fireEvent.click(screen.getByText('Felipe'))
        next()
        expect(screen.getByText('Próximo').closest('button')).toBeDisabled()
    })

    it('avisa quando o agendamento não é gravado', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => { })
        mockAddAppointment.mockRejectedValue(new Error('falhou'))
        renderFlow('/agendar?barbeiro=b1')
        fireEvent.click(screen.getByText('Corte de Cabelo'))
        next()
        chooseDateAndTime()
        next()
        fireEvent.change(screen.getByLabelText(/Nome Completo/i), { target: { value: 'Test User' } })
        fireEvent.change(screen.getByLabelText(/Telefone/i), { target: { value: '(11) 99999-9999' } })
        fireEvent.click(screen.getByText('Confirmar Agendamento'))

        expect(await screen.findByRole('alert')).toHaveTextContent('Erro ao criar agendamento')
        expect(mockNavigate).not.toHaveBeenCalled()
    })

    it('mostra erro se os dados são inválidos', async () => {
        renderFlow('/agendar?barbeiro=b1')
        fireEvent.click(screen.getByText('Corte de Cabelo'))
        next()
        chooseDateAndTime()
        next()
        fireEvent.click(screen.getByText('Confirmar Agendamento'))

        expect(await screen.findByText('Nome deve ter pelo menos 3 caracteres')).toBeInTheDocument()
        expect(mockAddAppointment).not.toHaveBeenCalled()
    })
})
