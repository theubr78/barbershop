import { initializeApp } from 'firebase/app'
import { getFirestore, collection, doc, addDoc, setDoc, updateDoc, deleteDoc, getDoc, getDocs, query, where, orderBy, onSnapshot, serverTimestamp, writeBatch } from 'firebase/firestore'
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged, sendPasswordResetEmail } from 'firebase/auth'
import { firebaseConfig } from '../config/firebase'

// Initialize Firebase
const app = initializeApp(firebaseConfig)
const db = getFirestore(app)
const auth = getAuth(app)

// ==================== HELPER FUNCTIONS ====================

const getBarbershopPath = (barbershopId) => `barbershops/${barbershopId}`

const getCollectionRef = (barbershopId, collectionName) => {
    return collection(db, getBarbershopPath(barbershopId), collectionName)
}

const busySlotRef = (barbershopId, appointmentId) => {
    return doc(db, getBarbershopPath(barbershopId), 'busySlots', appointmentId)
}

// ==================== SERVICES ====================

export const servicesService = {
    // Get all services
    async getAll(barbershopId) {
        const servicesRef = getCollectionRef(barbershopId, 'services')
        const snapshot = await getDocs(servicesRef)
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
    },

    // Get active services
    async getActive(barbershopId) {
        const servicesRef = getCollectionRef(barbershopId, 'services')
        const q = query(servicesRef, where('active', '==', true))
        const snapshot = await getDocs(q)
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
    },

    // Add service
    async add(barbershopId, service) {
        const servicesRef = getCollectionRef(barbershopId, 'services')
        const docRef = await addDoc(servicesRef, service)
        return { id: docRef.id, ...service }
    },

    // Update service
    async update(barbershopId, serviceId, updates) {
        const serviceRef = doc(db, getBarbershopPath(barbershopId), 'services', serviceId)
        await updateDoc(serviceRef, updates)
        return { id: serviceId, ...updates }
    },

    // Delete service
    async delete(barbershopId, serviceId) {
        const serviceRef = doc(db, getBarbershopPath(barbershopId), 'services', serviceId)
        await deleteDoc(serviceRef)
    },

    // Real-time listener
    subscribe(barbershopId, callback) {
        const servicesRef = getCollectionRef(barbershopId, 'services')
        return onSnapshot(servicesRef, (snapshot) => {
            const services = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
            callback(services)
        })
    }
}

// ==================== BARBERS ====================

export const barbersService = {
    async getAll(barbershopId) {
        const barbersRef = getCollectionRef(barbershopId, 'barbers')
        const snapshot = await getDocs(barbersRef)
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
    },

    async getActive(barbershopId) {
        const barbersRef = getCollectionRef(barbershopId, 'barbers')
        const q = query(barbersRef, where('active', '==', true))
        const snapshot = await getDocs(q)
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
    },

    async add(barbershopId, barber) {
        const barbersRef = getCollectionRef(barbershopId, 'barbers')
        const docRef = await addDoc(barbersRef, barber)
        return { id: docRef.id, ...barber }
    },

    async update(barbershopId, barberId, updates) {
        const barberRef = doc(db, getBarbershopPath(barbershopId), 'barbers', barberId)
        await updateDoc(barberRef, updates)
        return { id: barberId, ...updates }
    },

    async delete(barbershopId, barberId) {
        const barberRef = doc(db, getBarbershopPath(barbershopId), 'barbers', barberId)
        await deleteDoc(barberRef)
    },

    subscribe(barbershopId, callback) {
        const barbersRef = getCollectionRef(barbershopId, 'barbers')
        return onSnapshot(barbersRef, (snapshot) => {
            const barbers = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
            callback(barbers)
        })
    }
}

// ==================== CUSTOMERS ====================

export const customersService = {
    async getAll(barbershopId) {
        const customersRef = getCollectionRef(barbershopId, 'customers')
        const snapshot = await getDocs(customersRef)
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
    },

    async getById(barbershopId, customerId) {
        const customerRef = doc(db, getBarbershopPath(barbershopId), 'customers', customerId)
        const snapshot = await getDoc(customerRef)
        return snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null
    },

    async findByPhone(barbershopId, phone) {
        const customersRef = getCollectionRef(barbershopId, 'customers')
        const q = query(customersRef, where('phone', '==', phone))
        const snapshot = await getDocs(q)
        return snapshot.empty ? null : { id: snapshot.docs[0].id, ...snapshot.docs[0].data() }
    },

    async add(barbershopId, customer) {
        const customersRef = getCollectionRef(barbershopId, 'customers')
        const customerData = {
            ...customer,
            registeredAt: new Date().toISOString().split('T')[0],
            totalSpent: 0,
            loyaltyPoints: 0,
            tier: 'Bronze',
            visits: 0,
            loyaltyCuts: 0,
            freeCutsAvailable: 0,
            totalCutsCompleted: 0
        }
        const docRef = await addDoc(customersRef, customerData)
        return { id: docRef.id, ...customerData }
    },

    async update(barbershopId, customerId, updates) {
        const customerRef = doc(db, getBarbershopPath(barbershopId), 'customers', customerId)
        await updateDoc(customerRef, updates)
        return { id: customerId, ...updates }
    },

    async delete(barbershopId, customerId) {
        const customerRef = doc(db, getBarbershopPath(barbershopId), 'customers', customerId)
        await deleteDoc(customerRef)
    },

    subscribe(barbershopId, callback, onError) {
        const customersRef = getCollectionRef(barbershopId, 'customers')
        return onSnapshot(customersRef, (snapshot) => {
            const customers = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
            callback(customers)
        }, onError)
    }
}

// ==================== APPOINTMENTS ====================

export const appointmentsService = {
    async getById(barbershopId, appointmentId) {
        const appointmentRef = doc(db, getBarbershopPath(barbershopId), 'appointments', appointmentId)
        const snapshot = await getDoc(appointmentRef)
        return snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null
    },

    async getByBarber(barbershopId, barberId) {
        const appointmentsRef = getCollectionRef(barbershopId, 'appointments')
        const q = query(
            appointmentsRef,
            where('barberId', '==', barberId),
            where('status', '!=', 'cancelled')
        )
        const snapshot = await getDocs(q)
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
    },

    // Grava o agendamento e o horário ocupado juntos (os dois ou nenhum)
    async add(barbershopId, appointment, duration = 30) {
        const appointmentsRef = getCollectionRef(barbershopId, 'appointments')
        const { _clientId, ...cleanAppointment } = appointment
        const appointmentData = {
            ...cleanAppointment,
            createdAt: new Date().toISOString().split('T')[0],
            status: cleanAppointment.status || 'pending'
        }

        // Idempotent write: same _clientId always writes to same document
        const appointmentRef = _clientId ? doc(appointmentsRef, _clientId) : doc(appointmentsRef)

        const batch = writeBatch(db)
        batch.set(appointmentRef, appointmentData)
        batch.set(busySlotRef(barbershopId, appointmentRef.id), {
            barberId: appointmentData.barberId,
            date: appointmentData.date,
            time: appointmentData.time,
            duration,
        })
        await batch.commit()

        return { id: appointmentRef.id, ...appointmentData }
    },

    // Cancelar libera o horário no site
    async update(barbershopId, appointmentId, updates) {
        const appointmentRef = doc(db, getBarbershopPath(barbershopId), 'appointments', appointmentId)
        const batch = writeBatch(db)
        batch.update(appointmentRef, updates)
        if (updates.status === 'cancelled') batch.delete(busySlotRef(barbershopId, appointmentId))
        await batch.commit()
        return { id: appointmentId, ...updates }
    },

    async delete(barbershopId, appointmentId) {
        const batch = writeBatch(db)
        batch.delete(doc(db, getBarbershopPath(barbershopId), 'appointments', appointmentId))
        batch.delete(busySlotRef(barbershopId, appointmentId))
        await batch.commit()
    },

    async updateStatus(barbershopId, appointmentId, status) {
        return await this.update(barbershopId, appointmentId, { status })
    },

    // As regras recusam consultas sem o filtro do próprio barbeiro
    subscribeByBarber(barbershopId, barberId, callback, onError) {
        const q = query(getCollectionRef(barbershopId, 'appointments'), where('barberId', '==', barberId))
        return onSnapshot(q, (snapshot) => {
            const appointments = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
            callback(appointments)
        }, onError)
    }
}

// ==================== BUSY SLOTS ====================

// Horários ocupados: públicos, só com barberId, date, time e duration
export const busySlotsService = {
    subscribe(barbershopId, fromDate, callback, onError) {
        const q = query(getCollectionRef(barbershopId, 'busySlots'), where('date', '>=', fromDate))
        return onSnapshot(q, (snapshot) => {
            callback(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })))
        }, onError)
    }
}

// ==================== STAFF ====================

// Liga o login (uid) ao barbeiro. Criado à mão no console do Firebase.
export const staffService = {
    async get(barbershopId, uid) {
        const snapshot = await getDoc(doc(db, getBarbershopPath(barbershopId), 'staff', uid))
        return snapshot.exists() ? snapshot.data() : null
    }
}

// ==================== BARBERSHOP ====================

export const barbershopService = {
    async get(barbershopId) {
        const barbershopRef = doc(db, 'barbershops', barbershopId)
        const snapshot = await getDoc(barbershopRef)
        return snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null
    },

    async exists(barbershopId) {
        const barbershop = await this.get(barbershopId)
        return barbershop !== null && barbershop.active
    }
}

// ==================== AUTHENTICATION ====================

export const authService = {
    async login(email, password) {
        const userCredential = await signInWithEmailAndPassword(auth, email, password)
        return userCredential.user
    },

    async logout() {
        await signOut(auth)
    },

    async resetPassword(email) {
        await sendPasswordResetEmail(auth, email)
    },

    onAuthChange(callback) {
        return onAuthStateChanged(auth, callback)
    },

    getCurrentUser() {
        return auth.currentUser
    }
}

// Export auth and db for direct usage if needed
export { auth, db }
