// Migração de dezembro/2026: serviços por barbeiro, preços novos do Samuel e Felipe.
//
// Só mostrar o que mudaria (não grava nada):  npm run migrate:barbeiros
// Gravar de verdade:                          npm run migrate:barbeiros -- --aplicar
//
// Precisa de SEED_EMAIL e SEED_PASSWORD (login do Samuel) no .env.local ou no ambiente.
// Pode rodar mais de uma vez: procura pelo nome antes de criar.

import dotenv from 'dotenv'
import { initializeApp } from 'firebase/app'
import { getFirestore, connectFirestoreEmulator, collection, doc, getDocs, setDoc, updateDoc } from 'firebase/firestore'
import { getAuth, connectAuthEmulator, signInWithEmailAndPassword } from 'firebase/auth'

dotenv.config({ path: '.env.local', quiet: true })

const BARBERSHOP_ID = 'demo'
const SAMUEL_NAME = 'Samuel Rodrigues'
const SAMUEL_WHATSAPP = '71992139485'
const APPLY = process.argv.includes('--aplicar')

const SAMUEL_PRICES = [
    { name: 'Cabelo, Barba e Sobrancelha', price: 70 },
    { name: 'Corte Todo por Um', price: 30 },
    { name: 'Nevou', price: 130, priceFrom: true },
    { name: 'Luzes', price: 120, priceFrom: true },
]

const FELIPE = {
    name: 'Felipe',
    photo: '/barbers/felipe.jpeg',
    whatsapp: '71985236640',
    bio: 'Corte, barba e sobrancelha.',
    specialties: ['Corte', 'Barba', 'Sobrancelha'],
    active: true,
    schedule: {
        monday: null,
        tuesday: { start: '09:00', end: '19:00' },
        wednesday: { start: '09:00', end: '19:00' },
        thursday: { start: '09:00', end: '19:00' },
        friday: { start: '09:00', end: '19:00' },
        saturday: { start: '09:00', end: '18:00' },
        sunday: null,
    },
}

const FELIPE_SERVICES = [
    { key: 'cabelo', name: 'Cabelo', category: 'Cabelo', price: 35, duration: 30 },
    { key: 'barba', name: 'Barba', category: 'Barba', price: 25, duration: 30 },
    { key: 'sobrancelha', name: 'Sobrancelha', category: 'Acabamento', price: 15, duration: 15 },
    { key: 'pezinho', name: 'Pezinho', category: 'Acabamento', price: 15, duration: 15 },
    { key: 'cabelo-barba', name: 'Cabelo e Barba', category: 'Combo', price: 60, duration: 40 },
    { key: 'cabelo-barba-sobrancelha', name: 'Cabelo, Barba e Sobrancelha', category: 'Combo', price: 70, duration: 45 },
]

const app = initializeApp({
    apiKey: process.env.VITE_FIREBASE_API_KEY,
    authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.VITE_FIREBASE_APP_ID,
})
const db = getFirestore(app)
const auth = getAuth(app)

// Emulador do Firebase (só para testes)
if (process.env.FIRESTORE_EMULATOR_HOST) {
    const [host, port] = process.env.FIRESTORE_EMULATOR_HOST.split(':')
    connectFirestoreEmulator(db, host, Number(port))
    connectAuthEmulator(auth, `http://${process.env.FIREBASE_AUTH_EMULATOR_HOST}`, { disableWarnings: true })
}

const path = (name) => `barbershops/${BARBERSHOP_ID}/${name}`
const readAll = async (name) => {
    const snapshot = await getDocs(collection(db, path(name)))
    return snapshot.docs.map(d => ({ docId: d.id, data: d.data() }))
}

const findOne = (docs, what, test) => {
    const found = docs.filter(test)
    if (found.length > 1) throw new Error(`Mais de um documento para ${what}: ${found.map(d => d.docId).join(', ')}`)
    return found[0]
}

let changes = 0

const update = async (collectionName, item, fields) => {
    const changed = Object.fromEntries(
        Object.entries(fields).filter(([key, value]) => item.data[key] !== value)
    )
    if (Object.keys(changed).length === 0) return

    changes++
    const summary = Object.entries(changed).map(([key, value]) => `${key}: ${item.data[key] ?? '(vazio)'} -> ${value}`).join(', ')
    console.log(`  alterar ${collectionName}/${item.docId} (${item.data.name}): ${summary}`)
    if (APPLY) await updateDoc(doc(db, path(collectionName), item.docId), changed)
}

const create = async (collectionName, id, data, existing) => {
    if (existing.some(d => d.docId === id)) throw new Error(`Já existe ${collectionName}/${id} com outro nome. Nada foi criado.`)

    changes++
    console.log(`  criar ${collectionName}/${id} (${data.name})`)
    if (APPLY) await setDoc(doc(db, path(collectionName), id), data)
}

async function migrate() {
    const { SEED_EMAIL, SEED_PASSWORD } = process.env
    if (!SEED_EMAIL || !SEED_PASSWORD) throw new Error('Defina SEED_EMAIL e SEED_PASSWORD')

    await signInWithEmailAndPassword(auth, SEED_EMAIL, SEED_PASSWORD)
    console.log(APPLY ? 'Gravando...' : 'Simulação: nada será gravado. Use --aplicar para gravar.')

    const barbers = await readAll('barbers')
    const services = await readAll('services')

    const samuel = findOne(barbers, SAMUEL_NAME, b => b.data.name === SAMUEL_NAME)
    if (!samuel) throw new Error(`Barbeiro "${SAMUEL_NAME}" não encontrado`)

    console.log('\nSamuel')
    await update('barbers', samuel, { whatsapp: SAMUEL_WHATSAPP })
    if (!samuel.data.photo || samuel.data.photo.includes('images.unsplash.com')) {
        await update('barbers', samuel, { photo: '/barbers/samuel.jpeg' })
    }

    // Serviço sem barberId é da época em que só havia o Samuel
    const samuelServices = services.filter(s => !s.data.barberId || s.data.barberId === samuel.docId)
    const missing = SAMUEL_PRICES.filter(p => !samuelServices.some(s => s.data.name === p.name))
    if (missing.length) throw new Error(`Serviços do Samuel não encontrados: ${missing.map(p => p.name).join(', ')}`)

    for (const service of samuelServices) {
        const { name, ...prices } = SAMUEL_PRICES.find(p => p.name === service.data.name) || {}
        const fields = { barberId: samuel.docId, ...prices }
        if (name === 'Luzes' && service.data.description) {
            fields.description = service.data.description.replace('R$ 130', 'R$ 120')
        }
        await update('services', service, fields)
    }

    console.log('\nFelipe')
    const felipe = findOne(barbers, FELIPE.name, b => b.data.name === FELIPE.name)
    const felipeId = felipe ? felipe.docId : 'barber-2'
    if (!felipe) await create('barbers', felipeId, FELIPE, barbers)

    for (const { key, ...service } of FELIPE_SERVICES) {
        const exists = services.some(s => s.data.barberId === felipeId && s.data.name === service.name)
        if (exists) continue
        await create('services', `felipe-${key}`, { ...service, description: '', barberId: felipeId, active: true }, services)
    }

    // Horários ocupados (públicos) dos agendamentos que ainda vão acontecer
    console.log('\nHorários ocupados')
    const today = new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString().split('T')[0] // Bahia (UTC-3)
    const slots = await readAll('busySlots')
    for (const { docId, data } of await readAll('appointments')) {
        if (data.date < today || data.status === 'cancelled' || slots.some(s => s.docId === docId)) continue

        const service = services.find(s => String(s.data.id ?? s.docId) === String(data.serviceId))
        changes++
        console.log(`  criar busySlots/${docId} (${data.date} ${data.time})`)
        if (APPLY) {
            await setDoc(doc(db, path('busySlots'), docId), {
                barberId: data.barberId,
                date: data.date,
                time: data.time,
                duration: service?.data.duration || 30,
            })
        }
    }

    console.log(`\n${changes} mudança(s) ${APPLY ? 'gravada(s)' : 'a fazer'}.`)
}

migrate()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error('Erro na migração:', error.message)
        process.exit(1)
    })
