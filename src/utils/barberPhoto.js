const SAMUEL_PHOTO = '/barbers/samuel.jpeg'

// Vale a foto do Firestore. O cadastro do Samuel ainda aponta para uma foto
// de banco de imagens (Unsplash): nesse caso, ou sem foto, usa a foto real.
export const withBarberPhoto = (barber) => {
    const missing = !barber.photo || barber.photo.includes('images.unsplash.com')
    if (missing && barber.name === 'Samuel Rodrigues') {
        return { ...barber, photo: SAMUEL_PHOTO }
    }
    return { ...barber }
}
