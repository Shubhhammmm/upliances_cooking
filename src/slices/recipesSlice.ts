import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { Recipe } from '../types'
import { loadRecipesFromStorage, saveRecipesToStorage } from '../utils/localStorage'

const initial: Recipe[] = loadRecipesFromStorage()

const slice = createSlice({
  name: 'recipes',
  initialState: initial,
  reducers: {
    setRecipes(_, action: PayloadAction<Recipe[]>) {
      saveRecipesToStorage(action.payload)
      return action.payload
    },
    addRecipe(state, action: PayloadAction<Recipe>) {
      state.push(action.payload)
      saveRecipesToStorage(state)
    },
    updateRecipe(state, action: PayloadAction<Recipe>) {
      const idx = state.findIndex(r => r.id === action.payload.id)
      if (idx !== -1) state[idx] = action.payload
      saveRecipesToStorage(state)
    },
    toggleFavorite(state, action: PayloadAction<string>) {
      const r = state.find(x => x.id === action.payload)
      if (r) {
        r.isFavorite = !r.isFavorite
        r.updatedAt = new Date().toISOString()
        saveRecipesToStorage(state)
      }
    },
    removeRecipe(state, action: PayloadAction<string>) {
      const newState = state.filter(r => r.id !== action.payload)
      saveRecipesToStorage(newState)
      return newState
    }
  }
})

export const { addRecipe, updateRecipe, toggleFavorite, removeRecipe, setRecipes } = slice.actions
export default slice.reducer
