import { createContext, useContext, useState, useEffect, useRef } from 'react'
import { authService, staffService } from '../services/firebaseService'
import { useBarbershop } from './BarbershopContext'

const AuthContext = createContext()

export const NOT_RELEASED_MESSAGE = 'Sua conta ainda não está liberada'
const LOAD_FAILED_MESSAGE = 'Não foi possível carregar sua conta. Verifique a internet e tente de novo.'

export const useAuth = () => {
    const context = useContext(AuthContext)
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider')
    }
    return context
}

export const AuthProvider = ({ children }) => {
    const { barbershopId } = useBarbershop()
    const [user, setUser] = useState(null)
    const [staff, setStaff] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    // Uma leitura por login, dividida entre o login() e o listener
    const staffRequest = useRef({ uid: null, promise: null })

    const loadStaff = (uid) => {
        if (staffRequest.current.uid !== uid) {
            staffRequest.current = { uid, promise: staffService.get(barbershopId, uid) }
        }
        return staffRequest.current.promise
    }

    // Só entra quem tem vínculo com um barbeiro em staff/{uid}
    const resolveAccess = async (authUser) => {
        let message = LOAD_FAILED_MESSAGE
        try {
            const staffData = await loadStaff(authUser.uid)
            if (staffData?.barberId) {
                setUser(authUser)
                setStaff(staffData)
                setError(null)
                return
            }
            message = NOT_RELEASED_MESSAGE
        } catch (err) {
            console.error('Error loading staff:', err)
            if (err.code === 'permission-denied') message = NOT_RELEASED_MESSAGE
        }

        staffRequest.current = { uid: null, promise: null }
        setUser(null)
        setStaff(null)
        setError(message)
        // Sem internet o login continua salvo; sem vínculo, sai
        if (message === NOT_RELEASED_MESSAGE) await authService.logout()
        throw Object.assign(new Error(message), { accessDenied: true })
    }

    useEffect(() => {
        let active = true
        const unsubscribe = authService.onAuthChange(async (authUser) => {
            if (authUser) {
                await resolveAccess(authUser).catch(() => { })
            } else {
                staffRequest.current = { uid: null, promise: null }
                setUser(null)
                setStaff(null)
            }
            if (active) setLoading(false)
        })

        return () => {
            active = false
            unsubscribe()
        }
    }, [barbershopId])

    const login = async (email, password) => {
        setError(null)
        const authUser = await authService.login(email, password)
        await resolveAccess(authUser)
        return authUser
    }

    const logout = async () => {
        try {
            setError(null)
            await authService.logout()
            setUser(null)
            setStaff(null)
        } catch (err) {
            setError(err.message)
            throw err
        }
    }

    const resetPassword = async (email) => {
        await authService.resetPassword(email)
    }

    const value = {
        user,
        staff,
        barberId: staff?.barberId || null,
        isOwner: staff?.role === 'owner',
        loading,
        error,
        login,
        logout,
        resetPassword,
        isAuthenticated: !!user && !!staff,
    }

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
