import React, { useState, useEffect, useCallback } from 'react'
import { useSearchStore } from '../stores/useSearchStore'

// Componente de Loading reutilizable
const LoadingSpinner = () => (
  <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-lg">
    <div className="flex justify-center items-center py-12">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      <span className="ml-3 text-gray-600">Cargando...</span>
    </div>
  </div>
)

// Componente de Item individual
const SearchItem = ({ item, onRemove }) => (
  <div className="p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:shadow-md transition-all duration-200 group">
    <div className="flex justify-between items-start">
      <div className="flex-1">
        <h3 className="text-lg font-semibold text-gray-800 group-hover:text-blue-600 transition-colors">
          {item.name}
        </h3>
        <p className="text-gray-600 mt-1">{item.category}</p>
      </div>
      <div className="flex items-center gap-2">
        <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full">
          #{item.id}
        </span>
        {onRemove && (
          <button
            onClick={() => onRemove(item.id)}
            className="px-2 py-1 text-xs bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
            title="Eliminar item"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  </div>
)

// Componente de Estado Vacío
const EmptyState = ({ searchTerm, searchFilter }) => {
  const getFilterText = () => {
    switch (searchFilter) {
      case 'name':
        return 'por nombre'
      case 'category':
        return 'por categoría'
      case 'both':
      default:
        return 'por nombre o categoría'
    }
  }

  return (
    <div className="text-center py-12">
      <div className="text-6xl mb-4">😕</div>
      <h3 className="text-xl font-semibold text-gray-700 mb-2">
        No se encontraron resultados
      </h3>
      <p className="text-gray-500">
        {searchTerm 
          ? `No hay elementos que coincidan con "${searchTerm}" ${getFilterText()}`
          : 'No hay elementos disponibles'
        }
      </p>
      <div className="mt-4 text-sm text-gray-400">
        Filtro activo: <span className="font-semibold">{getFilterText()}</span>
      </div>
    </div>
  )
}

// Componente de Filtros de Búsqueda
const SearchFilters = ({ searchFilter, onFilterChange }) => {
  const filters = [
    { value: 'both', label: '🔍 Todo', description: 'Buscar por nombre y categoría' },
    { value: 'name', label: '📛 Nombre', description: 'Buscar solo por nombre' },
    { value: 'category', label: '📂 Categoría', description: 'Buscar solo por categoría' }
  ]

  return (
    <div className="mb-4">
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Filtrar por:
      </label>
      <div className="flex flex-wrap gap-2">
        {filters.map((filter) => (
          <button
            key={filter.value}
            onClick={() => onFilterChange(filter.value)}
            className={`px-4 py-2 rounded-lg border transition-all duration-200 flex items-center gap-2 ${
              searchFilter === filter.value
                ? 'bg-blue-500 text-white border-blue-500 shadow-md'
                : 'bg-white text-gray-700 border-gray-300 hover:border-blue-300 hover:bg-blue-50'
            }`}
            title={filter.description}
          >
            <span>{filter.label.split(' ')[0]}</span>
            <span className="hidden sm:inline">{filter.label.split(' ')[1]}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

const DynamicSearch = () => {
  const {
    searchTerm,
    searchFilter,
    filteredItems,
    items,
    setSearchTerm,
    setSearchFilter,
    clearSearch,
    addItem,
    removeItem
  } = useSearchStore()

  const [newItem, setNewItem] = useState({ name: '', category: '' })
  const [isInitialized, setIsInitialized] = useState(false)

  // Efecto para manejar la inicialización después de la hidratación
  useEffect(() => {
    setIsInitialized(true)
  }, [])

  // Handlers optimizados con useCallback
  const handleSearchChange = useCallback((e) => {
    setSearchTerm(e.target.value)
  }, [setSearchTerm])

  const handleFilterChange = useCallback((filter) => {
    setSearchFilter(filter)
  }, [setSearchFilter])

  const handleClearSearch = useCallback(() => {
    clearSearch()
  }, [clearSearch])

  const handleAddItem = useCallback((e) => {
    e.preventDefault()
    if (newItem.name.trim() && newItem.category.trim()) {
      addItem(newItem.name, newItem.category)
      setNewItem({ name: '', category: '' })
    }
  }, [newItem, addItem])

  const handleRemoveItem = useCallback((id) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este item?')) {
      removeItem(id)
    }
  }, [removeItem])

  // Mostrar loading mientras se inicializa el estado
  if (!isInitialized) {
    return <LoadingSpinner />
  }

  const getFilterDescription = () => {
    switch (searchFilter) {
      case 'name':
        return 'buscando solo por nombre'
      case 'category':
        return 'buscando solo por categoría'
      case 'both':
      default:
        return 'buscando por nombre y categoría'
    }
  }

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">
          🔍 Búsqueda Dinámica Avanzada
        </h1>
        <p className="text-gray-600">
          Busca tecnologías y frameworks con filtros específicos.
        </p>
        {searchTerm && (
          <div className="mt-2 flex flex-col sm:flex-row gap-2 justify-center items-center">
            <div className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
              Término: "<span className="font-semibold">{searchTerm}</span>"
            </div>
            <div className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">
              Filtro: <span className="font-semibold">{getFilterDescription()}</span>
            </div>
          </div>
        )}
      </div>

      {/* Barra de búsqueda y filtros */}
      <div className="relative mb-8">
        {/* Selector de filtros */}
        <SearchFilters 
          searchFilter={searchFilter}
          onFilterChange={handleFilterChange}
        />

        {/* Barra de búsqueda */}
        <div className="flex gap-4">
          <div className="flex-1 relative">
            <input
              type="text"
              value={searchTerm}
              onChange={handleSearchChange}
              placeholder={
                searchFilter === 'name' 
                  ? "Buscar solo por nombre..." 
                  : searchFilter === 'category'
                  ? "Buscar solo por categoría..."
                  : "Buscar por nombre o categoría..."
              }
              className="w-full px-4 py-3 pl-12 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all duration-200"
            />
            <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">
              🔍
            </div>
            {searchTerm && (
              <button
                onClick={handleClearSearch}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                type="button"
              >
                ✕
              </button>
            )}
          </div>
        </div>
        
        {/* Contador de resultados */}
        <div className="mt-2 text-sm text-gray-500">
          {filteredItems.length} resultado{filteredItems.length !== 1 ? 's' : ''} encontrado{filteredItems.length !== 1 ? 's' : ''}
          {searchTerm && (
            <span>
              {' '}para "<span className="font-semibold">{searchTerm}</span>" 
              {' '}(<span className="font-medium">{getFilterDescription()}</span>)
            </span>
          )}
        </div>
      </div>

      {/* Formulario para agregar nuevos items */}
      <div className="mb-8 p-4 bg-gray-50 rounded-lg">
        <h3 className="text-lg font-semibold text-gray-800 mb-3">
          ➕ Agregar Nueva Tecnología
        </h3>
        <form onSubmit={handleAddItem} className="flex gap-4 flex-col sm:flex-row">
          <input
            type="text"
            value={newItem.name}
            onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
            placeholder="Nombre de la tecnología"
            className="flex-1 px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
            required
          />
          <input
            type="text"
            value={newItem.category}
            onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
            placeholder="Categoría"
            className="flex-1 px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
            required
          />
          <button
            type="submit"
            className="px-6 py-2 bg-green-500 text-white rounded hover:bg-green-600 focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors"
          >
            Agregar
          </button>
        </form>
      </div>

      {/* Lista de resultados */}
      <div className="space-y-3">
        {filteredItems.length > 0 ? (
          filteredItems.map((item) => (
            <SearchItem 
              key={item.id} 
              item={item} 
              onRemove={handleRemoveItem}
            />
          ))
        ) : (
          <EmptyState searchTerm={searchTerm} searchFilter={searchFilter} />
        )}
      </div>
    </div>
  )
}

export default DynamicSearch