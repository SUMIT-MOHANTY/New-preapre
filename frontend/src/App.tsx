import { useEffect, useState } from 'react'
import { Card } from './types/card'

// Test component to verify Tailwind compilation
function TailwindTest() {
  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold text-blue-500 mb-4">
        PulseBoard Kanban
      </h1>
      <div className="flex gap-2">
        <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
          Low Priority
        </span>
        <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm">
          Medium Priority
        </span>
        <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm">
          High Priority
        </span>
      </div>
    </div>
  )
}

function App() {
  const [healthStatus, setHealthStatus] = useState<string>('checking...')
  const [cards, setCards] = useState<Card[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check backend health
    fetch('/api/health')
      .then(res => res.json())
      .then(data => setHealthStatus(data.status || 'ok'))
      .catch(() => setHealthStatus('error'))

    // Load cards
    fetch('/api/cards')
      .then(res => res.json())
      .then(data => {
        setCards(data)
        setLoading(false)
      })
      .catch(err => {
        console.error('Failed to load cards:', err)
        setLoading(false)
      })
  }, [])

  return (
    <div className="min-h-screen bg-gray-50">
      <TailwindTest />
      
      {/* Backend status */}
      <div className="px-4 pb-4">
        <p className="text-sm text-gray-600">
          Backend status: <span className="font-semibold">{healthStatus}</span>
        </p>
      </div>

      {/* Cards list */}
      <div className="px-4">
        <h2 className="text-lg font-semibold mb-3">Cards ({cards.length})</h2>
        {loading ? (
          <p className="text-gray-500">Loading...</p>
        ) : cards.length === 0 ? (
          <p className="text-gray-500">No cards yet</p>
        ) : (
          <ul className="space-y-2">
            {cards.map(card => (
              <li key={card.id} className="p-3 bg-white rounded shadow">
                <div className="font-medium">{card.title}</div>
                <div className="text-sm text-gray-600">{card.description}</div>
                <div className="text-xs text-gray-400 mt-1">
                  Status: {card.status} | Priority: {card.priority}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

export default App
