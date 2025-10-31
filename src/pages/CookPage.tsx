import React, { useEffect, useRef, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { RootState } from '../store'
import {
  startSession,
  tickSecond,
  pauseSession,
  resumeSession,
  stopCurrentStep,
  advanceToNext,
  endSession
} from '../slices/sessionSlice'
import { Box, Paper, Typography, Button, LinearProgress, Stack, Chip, CircularProgress } from '@mui/material'

function formatMMSS(sec: number) {
  const m = Math.floor(sec / 60).toString().padStart(2, '0')
  const s = Math.floor(sec % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}

export default function CookPage() {
  const params = useParams<{ id: string }>()
  const id = params.id ?? '' // ✅ ensures id is always a string
  const navigate = useNavigate()
  const recipes = useSelector((s: RootState) => s.recipes)
  const session = useSelector((s: RootState) => s.session)
  const dispatch = useDispatch()
  const recipe = recipes.find((r) => r.id === id)
  const sess = id ? session.byRecipeId[id] : undefined
  const [tickRunning, setTickRunning] = useState(false)
  const tickRef = useRef<number | null>(null)

  const totalDurationSec = recipe
    ? recipe.steps.reduce((sum, s) => sum + s.durationMinutes * 60, 0)
    : 0

  // Initialize session
  useEffect(() => {
    if (!id || !recipe) return
    if (!sess) {
      const first = recipe.steps[0]
      const stepSec = first.durationMinutes * 60
      dispatch(
        startSession({
          recipeId: id,
          stepRemainingSec: stepSec,
          overallRemainingSec: totalDurationSec
        })
      )
    }
  }, [id, recipe])

  // Tick handler
  useEffect(() => {
    if (!id) return
    function tick() {
      const s = session.byRecipeId[id]
      if (!s || !s.isRunning) return
      dispatch(tickSecond({ recipeId: id, deltaSec: 1 }))
    }
    if (sess && sess.isRunning) {
      tickRef.current = window.setInterval(tick, 1000)
      setTickRunning(true)
    } else {
      if (tickRef.current) window.clearInterval(tickRef.current)
      tickRef.current = null
      setTickRunning(false)
    }
    return () => {
      if (tickRef.current) window.clearInterval(tickRef.current)
    }
  }, [session.byRecipeId, id, sess?.isRunning])

  // Auto-advance
  useEffect(() => {
    if (!id || !recipe) return
    const s = session.byRecipeId[id]
    if (!s) return
    if (s.stepRemainingSec === 0) {
      const nextIndex = s.currentStepIndex + 1
      if (nextIndex < recipe.steps.length) {
        const nextStep = recipe.steps[nextIndex]
        dispatch(
          advanceToNext({
            recipeId: id,
            nextStepRemainingSec: nextStep.durationMinutes * 60
          })
        )
      } else {
        dispatch(endSession(id))
        alert('Recipe completed!')
        navigate('/recipes')
      }
    }
  }, [session.byRecipeId, id, recipe])

  if (!recipe) return <Typography>Recipe not found</Typography>
  if (!sess) return <Typography>Preparing session...</Typography>

  const currentStep = recipe.steps[sess.currentStepIndex]
  const stepDurationSec = currentStep.durationMinutes * 60
  const stepElapsed = Math.max(0, stepDurationSec - sess.stepRemainingSec)
  const stepProgress = Math.round((stepElapsed / stepDurationSec) * 100)
  const overallElapsed = totalDurationSec - sess.overallRemainingSec
  const overallProgress =
    totalDurationSec === 0
      ? 0
      : Math.round((overallElapsed / totalDurationSec) * 100)

  return (
    <Paper sx={{ p: 2 }}>
      <Stack spacing={2}>
        <Stack direction="row" justifyContent="space-between">
          <div>
            <Typography variant="h5">{recipe.title}</Typography>
            <Chip label={recipe.difficulty} />
          </div>
          <div>
            <Button
              onClick={() => id && dispatch(pauseSession(id))}
              disabled={!sess.isRunning}
            >
              Pause
            </Button>
            <Button
              onClick={() => id && dispatch(resumeSession(id))}
              disabled={sess.isRunning}
            >
              Resume
            </Button>
            <Button
              onClick={() => id && dispatch(stopCurrentStep({ recipeId: id }))}
            >
              STOP
            </Button>
          </div>
        </Stack>

        <Box>
          <Typography>
            Step {sess.currentStepIndex + 1} of {recipe.steps.length}
          </Typography>
          <Typography variant="h6">{currentStep.description}</Typography>
          <Stack direction="row" spacing={2} alignItems="center" sx={{ mt: 1 }}>
            <CircularProgress variant="determinate" value={stepProgress} />
            <Typography>{formatMMSS(sess.stepRemainingSec)}</Typography>
          </Stack>

          <Typography sx={{ mt: 2 }}>Timeline</Typography>
          <LinearProgress
            variant="determinate"
            value={overallProgress}
            sx={{ height: 10, borderRadius: 2 }}
          />
          <Typography>
            Overall remaining: {formatMMSS(sess.overallRemainingSec)} ·{' '}
            {overallProgress}%
          </Typography>
        </Box>
      </Stack>
    </Paper>
  )
}
