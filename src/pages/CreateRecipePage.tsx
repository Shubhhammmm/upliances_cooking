import React, { useState } from 'react'
import { v4 as uuidv4 } from 'uuid'
import { useDispatch } from 'react-redux'
import { addRecipe } from '../slices/recipesSlice'
import { Recipe, Ingredient, RecipeStep } from '../types'
import { TextField, Button, Stack, MenuItem, Paper, Typography } from '@mui/material'
import Box from '@mui/material/Box'

const difficulties = ['Easy','Medium','Hard'] as const

export default function CreateRecipePage() {
  const dispatch = useDispatch()
  const [title, setTitle] = useState('')
  const [difficulty, setDifficulty] = useState<typeof difficulties[number]>('Easy')
  const [ingredients, setIngredients] = useState<Ingredient[]>([])
  const [steps, setSteps] = useState<RecipeStep[]>([])

  function addIngredient() {
    setIngredients(prev => [...prev, { id: uuidv4(), name: 'New', quantity: 1, unit: 'pcs' }])
  }
  function addStep(type:'cooking'|'instruction') {
    setSteps(prev => [...prev, { id: uuidv4(), description: 'New step', type, durationMinutes: 1, ...(type==='cooking' ? { cookingSettings: { temperature: 100, speed: 3 } } : { ingredientIds: [] }) } as RecipeStep])
  }

  function save() {
    if (title.trim().length < 3) return alert('Title min 3 chars')
    if (ingredients.length < 1) return alert('Add at least 1 ingredient')
    if (steps.length < 1) return alert('Add at least 1 step')
    const now = new Date().toISOString()
    const r: Recipe = {
      id: uuidv4(),
      title,
      cuisine: '',
      difficulty,
      ingredients,
      steps,
      isFavorite: false,
      createdAt: now,
      updatedAt: now
    }
    dispatch(addRecipe(r))
    alert('Saved! (stored in localStorage)')
    // reset
    setTitle('')
    setIngredients([])
    setSteps([])
  }

  return (
    <Paper sx={{ p:2 }}>
      <Typography variant="h6">Create Recipe (basic builder)</Typography>
      <Stack spacing={2} sx={{ mt:2 }}>
        <TextField label="Title" value={title} onChange={e=>setTitle(e.target.value)} />
        <TextField select label="Difficulty" value={difficulty} onChange={e=>setDifficulty(e.target.value as any)}>
          {difficulties.map(d=> <MenuItem key={d} value={d}>{d}</MenuItem>)}
        </TextField>

        <Box>
          <Typography variant="subtitle1">Ingredients</Typography>
          <Stack spacing={1}>
            {ingredients.map((ing, idx) => (
              <Stack direction="row" spacing={1} key={ing.id} alignItems="center">
                <TextField value={ing.name} onChange={e=> {
                  const newS = [...ingredients]; newS[idx].name = e.target.value; setIngredients(newS)
                }} size="small" />
                <TextField type="number" value={ing.quantity} onChange={e=> {
                  const newS = [...ingredients]; newS[idx].quantity = Number(e.target.value); setIngredients(newS)
                }} size="small" />
                <TextField value={ing.unit} onChange={e=> {
                  const newS = [...ingredients]; newS[idx].unit = e.target.value; setIngredients(newS)
                }} size="small" />
              </Stack>
            ))}
            <Button onClick={addIngredient}>Add Ingredient</Button>
          </Stack>
        </Box>

        <Box>
          <Typography variant="subtitle1">Steps</Typography>
          <Stack spacing={1}>
            {steps.map((st, idx) => (
              <Stack key={st.id} direction="row" spacing={1} alignItems="center">
                <TextField value={st.description} onChange={e=> {
                  const newS = [...steps]; newS[idx].description = e.target.value; setSteps(newS)
                }} size="small" sx={{ flex: 1 }} />
                <TextField type="number" value={st.durationMinutes} onChange={e=>{
                  const newS = [...steps]; newS[idx].durationMinutes = Math.max(1, Number(e.target.value)); setSteps(newS)
                }} size="small" />
                <TextField value={st.type} size="small" disabled />
              </Stack>
            ))}
            <Stack direction="row" spacing={1}>
              <Button onClick={()=>addStep('instruction')}>Add Instruction Step</Button>
              <Button onClick={()=>addStep('cooking')}>Add Cooking Step</Button>
            </Stack>
          </Stack>
        </Box>

        <Stack direction="row" spacing={2}>
          <Button variant="contained" onClick={save}>Save Recipe</Button>
        </Stack>
      </Stack>
    </Paper>
  )
}
