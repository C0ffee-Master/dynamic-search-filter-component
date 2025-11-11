import React from 'react'
import DynamicSearch from './components/DynamicSearch'

function App() {
  return (
    <div className="min-h-screen bg-linear-to-br from-blue-50 to-indigo-100 py-8">
      <div className="container mx-auto px-4">
        <DynamicSearch />
      </div>
    </div>
  )
}

export default App