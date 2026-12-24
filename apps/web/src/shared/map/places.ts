export interface Place {
  id: string
  name: string
  address: string
  phone: string | null
  latitude: number
  longitude: number
}

export const directionsTo = ({ latitude, longitude }: Pick<Place, 'latitude' | 'longitude'>) =>
  `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`
