import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

// Datos de ejemplo para la búsqueda
const initialItems = [
  { id: 1, name: 'React', category: 'Frontend' },
  { id: 2, name: 'Vue.js', category: 'Frontend' },
  { id: 3, name: 'Angular', category: 'Frontend' },
  { id: 4, name: 'Node.js', category: 'Backend' },
  { id: 5, name: 'Express', category: 'Backend' },
  { id: 6, name: 'Django', category: 'Backend' },
  { id: 7, name: 'Python', category: 'Language' },
  { id: 8, name: 'JavaScript', category: 'Language' },
  { id: 9, name: 'TypeScript', category: 'Language' },
  { id: 10, name: 'Tailwind CSS', category: 'CSS Framework' },
  { id: 11, name: 'Bootstrap', category: 'CSS Framework' },
  { id: 12, name: 'Zustand', category: 'State Management' },
]

// Función de filtrado optimizada con filtros específicos
const filterItems = (items, searchTerm, searchFilter) => {
  if (!searchTerm.trim()) return items
  
  const term = searchTerm.toLowerCase().trim()
  
  return items.filter(item => {
    switch (searchFilter) {
      case 'name':
        return item.name.toLowerCase().includes(term)
      case 'category':
        return item.category.toLowerCase().includes(term)
      case 'both':
      default:
        return item.name.toLowerCase().includes(term) ||
               item.category.toLowerCase().includes(term)
    }
  })
}

// Generador de ID único
const generateId = (items) => Math.max(0, ...items.map(item => item.id)) + 1

export const useSearchStore = create(
  persist(
    (set, get) => ({
      // Estado persistente
      searchTerm: '',
      searchFilter: 'both', // 'both', 'name', 'category'
      items: initialItems,
      
      // Estado derivado (no persistente)
      filteredItems: initialItems,
      
      // Actions
      setSearchTerm: (term) => {
        const { items, searchFilter } = get()
        const filteredItems = filterItems(items, term, searchFilter)
        
        set({ 
          searchTerm: term,
          filteredItems 
        })
      },
      
      setSearchFilter: (filter) => {
        const { items, searchTerm } = get()
        const filteredItems = filterItems(items, searchTerm, filter)
        
        set({
          searchFilter: filter,
          filteredItems
        })
      },
      
      clearSearch: () => {
        const { items } = get()
        set({ 
          searchTerm: '', 
          filteredItems: items 
        })
      },
      
      addItem: (name, category) => {
        const { items, searchTerm, searchFilter } = get()
        const newItem = {
          id: generateId(items),
          name: name.trim(),
          category: category.trim()
        }
        
        const updatedItems = [...items, newItem]
        const filteredItems = filterItems(updatedItems, searchTerm, searchFilter)
        
        set({ 
          items: updatedItems,
          filteredItems
        })
      },
      
      removeItem: (id) => {
        const { items, searchTerm, searchFilter } = get()
        const updatedItems = items.filter(item => item.id !== id)
        const filteredItems = filterItems(updatedItems, searchTerm, searchFilter)
        
        set({
          items: updatedItems,
          filteredItems
        })
      },
      
      // Función para reinicializar filteredItems después de la hidratación
      initializeFilteredItems: () => {
        const { searchTerm, searchFilter, items } = get()
        const filteredItems = filterItems(items, searchTerm, searchFilter)
        set({ filteredItems })
      }
    }),
    {
      name: 'search-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ 
        searchTerm: state.searchTerm,
        searchFilter: state.searchFilter,
        items: state.items 
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.initializeFilteredItems()
        }
      }
    }
  )
)