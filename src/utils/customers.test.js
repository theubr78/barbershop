import { describe, it, expect } from 'vitest'
import { mergeCustomersByPhone, phoneKey } from './customers'
import { withBarberPhoto } from './barberPhoto'

describe('mergeCustomersByPhone', () => {
    it('normaliza o telefone', () => {
        expect(phoneKey('+55 (71) 99999-9999')).toBe('71999999999')
        expect(phoneKey('55 99999-9999')).toBe('55999999999') // DDD 55
        expect(phoneKey(undefined)).toBe('')
    })

    it('aponta o cadastro repetido e vazio para o que tem histórico', () => {
        const { customers, aliases } = mergeCustomersByPhone([
            { id: 'novo', phone: '71 99999-9999', visits: 0, registeredAt: '2026-01-01' },
            { id: 'antigo', phone: '(71) 99999-9999', visits: 5, registeredAt: '2026-02-01' },
        ])
        expect(customers.map(c => c.id)).toEqual(['antigo'])
        expect(aliases.get('novo')).toBe('antigo')
    })

    it('nunca esconde cadastro com histórico', () => {
        const { customers } = mergeCustomersByPhone([
            { id: 'a', phone: '71999999999', visits: 5 },
            { id: 'b', phone: '71999999999', visits: 0, freeCutsAvailable: 1 },
        ])
        expect(customers).toHaveLength(2)
    })

    it('não junta telefones diferentes ou vazios', () => {
        const { customers } = mergeCustomersByPhone([
            { id: 'a', phone: '71999999999' }, { id: 'b', phone: '71999999998' },
            { id: 'c', phone: '' }, { id: 'd' },
        ])
        expect(customers).toHaveLength(4)
    })
})

describe('withBarberPhoto', () => {
    it('troca só a foto de banco de imagens do Samuel', () => {
        expect(withBarberPhoto({ name: 'Samuel Rodrigues', photo: 'https://images.unsplash.com/x' }).photo).toBe('/barbers/samuel.jpeg')
        expect(withBarberPhoto({ name: 'Samuel Rodrigues' }).photo).toBe('/barbers/samuel.jpeg')
        expect(withBarberPhoto({ name: 'Samuel Rodrigues', photo: '/barbers/nova.jpeg' }).photo).toBe('/barbers/nova.jpeg')
        expect(withBarberPhoto({ name: 'Felipe', photo: '/barbers/felipe.jpeg' }).photo).toBe('/barbers/felipe.jpeg')
    })
})
