'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { getUserItineraries, SavedItinerary } from '@/lib/itineraryService'
import { Calendar, MapPin, DollarSign, Users, Loader } from 'lucide-react'

export default function TripsPage() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const [itineraries, setItineraries] = useState<SavedItinerary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login?redirect=/trips')
    }
  }, [user, authLoading, router])

  useEffect(() => {
    async function loadItineraries() {
      if (!user) return

      try {
        const data = await getUserItineraries(user.uid)
        setItineraries(data)
      } catch (err) {
        console.error('Error loading itineraries:', err)
        setError('Failed to load your trips. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    if (user) {
      loadItineraries()
    }
  }, [user])

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }

  const formatCurrency = (amount: number, currency: string = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(amount)
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader className="w-8 h-8 animate-spin text-primary-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading your trips...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-4xl font-bold mb-8">My Trips</h1>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
              {error}
            </div>
          )}

          {itineraries.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
              <MapPin className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">No trips yet</h2>
              <p className="text-gray-600 mb-6">
                Start planning your first adventure!
              </p>
              <button
                onClick={() => router.push('/plan')}
                className="bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors"
              >
                Plan a Trip
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {itineraries.map((itinerary) => (
                <div
                  key={itinerary.id}
                  className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow cursor-pointer"
                  onClick={() => router.push(`/trips/${itinerary.id}`)}
                >
                  <div className="bg-gradient-to-r from-primary-600 to-primary-700 text-white p-6">
                    <h3 className="text-2xl font-bold mb-2">{itinerary.destination}</h3>
                    <div className="flex items-center gap-2 text-sm opacity-90">
                      <Calendar className="w-4 h-4" />
                      {formatDate(itinerary.startDate)} - {formatDate(itinerary.endDate)}
                    </div>
                  </div>

                  <div className="p-6 space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2 text-gray-600">
                        <Users className="w-4 h-4" />
                        {itinerary.travelers} {itinerary.travelers === 1 ? 'Traveler' : 'Travelers'}
                      </div>
                      <div className="font-semibold text-primary-600">
                        {itinerary.dailyPlans.length} days
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-gray-600">
                        <DollarSign className="w-4 h-4" />
                        <span className="text-sm">Total Cost</span>
                      </div>
                      <div className="text-lg font-bold text-gray-900">
                        {formatCurrency(itinerary.totalCost, itinerary.currency)}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-gray-100">
                      <div className="flex flex-wrap gap-2">
                        {itinerary.preferences.slice(0, 3).map((pref) => (
                          <span
                            key={pref}
                            className="bg-primary-50 text-primary-700 px-2 py-1 rounded text-xs font-medium"
                          >
                            {pref}
                          </span>
                        ))}
                        {itinerary.preferences.length > 3 && (
                          <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded text-xs font-medium">
                            +{itinerary.preferences.length - 3} more
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

