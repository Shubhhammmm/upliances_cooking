import { createSlice, PayloadAction } from '@reduxjs/toolkit'

type ByRecipe = {
  currentStepIndex: number
  isRunning: boolean
  stepRemainingSec: number
  overallRemainingSec: number
  lastTickTs?: number
}

type SessionState = {
  activeRecipeId: string | null
  byRecipeId: Record<string, ByRecipe>
}

const initial: SessionState = {
  activeRecipeId: null,
  byRecipeId: {}
}

const slice = createSlice({
  name: 'session',
  initialState: initial,
  reducers: {
    startSession(state, action: PayloadAction<{recipeId: string, stepRemainingSec: number, overallRemainingSec: number}>) {
      const { recipeId, stepRemainingSec, overallRemainingSec } = action.payload
      if (state.activeRecipeId && state.activeRecipeId !== recipeId) return
      state.activeRecipeId = recipeId
      state.byRecipeId[recipeId] = {
        currentStepIndex: 0,
        isRunning: true,
        stepRemainingSec,
        overallRemainingSec,
        lastTickTs: Date.now()
      }
    },
    tickSecond(state, action: PayloadAction<{recipeId: string, deltaSec: number}>) {
      const { recipeId, deltaSec } = action.payload
      const s = state.byRecipeId[recipeId]
      if (!s || !s.isRunning) return
      s.stepRemainingSec = Math.max(0, s.stepRemainingSec - deltaSec)
      s.overallRemainingSec = Math.max(0, s.overallRemainingSec - deltaSec)
      s.lastTickTs = Date.now()
      // auto-advance handled in UI via selectors/actions
    },
    pauseSession(state, action: PayloadAction<string>) {
      const s = state.byRecipeId[action.payload]
      if (!s) return
      s.isRunning = false
    },
    resumeSession(state, action: PayloadAction<string>) {
      const s = state.byRecipeId[action.payload]
      if (!s) return
      s.isRunning = true
      s.lastTickTs = Date.now()
    },
    stopCurrentStep(state, action: PayloadAction<{recipeId: string}>) {
      const s = state.byRecipeId[action.payload.recipeId]
      if (!s) return
      s.stepRemainingSec = 0
    },
    advanceToNext(state, action: PayloadAction<{recipeId: string, nextStepRemainingSec: number}>) {
      const s = state.byRecipeId[action.payload.recipeId]
      if (!s) return
      s.currentStepIndex += 1
      s.stepRemainingSec = action.payload.nextStepRemainingSec
    },
    endSession(state, action: PayloadAction<string>) {
      delete state.byRecipeId[action.payload]
      if (state.activeRecipeId === action.payload) state.activeRecipeId = null
    }
  }
})

export const { startSession, tickSecond, pauseSession, resumeSession, stopCurrentStep, advanceToNext, endSession } = slice.actions
export default slice.reducer
