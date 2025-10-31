import React from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { RootState } from '../store'
import { pauseSession, resumeSession, stopCurrentStep } from '../slices/sessionSlice'
import { Paper, Typography, IconButton, Stack, Avatar } from '@mui/material'
import PlayArrowIcon from '@mui/icons-material/PlayArrow'
import PauseIcon from '@mui/icons-material/Pause'
import StopIcon from '@mui/icons-material/Stop'
import { useNavigate, useLocation } from 'react-router-dom'

export default function MiniPlayer(){
  const session = useSelector((s: RootState) => s.session)
  const recipes = useSelector((s: RootState) => s.recipes)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const activeId = session.activeRecipeId
  if (!activeId) return null
  // hide on active cook page
  if (location.pathname.startsWith('/cook/' + activeId)) return null
  const s = session.byRecipeId[activeId]
  if (!s) return null
  const recipe = recipes.find(r => r.id === activeId)
  if (!recipe) return null

  return (
    <Paper sx={{ position:'fixed', bottom:16, right:16, p:1, width:320 }}>
      <Stack direction="row" spacing={2} alignItems="center">
        <Avatar>{recipe.title[0]}</Avatar>
        <div style={{ flex: 1, cursor: 'pointer' }} onClick={()=> navigate('/cook/' + activeId)}>
          <Typography variant="subtitle1">{recipe.title}</Typography>
          <Typography variant="caption">{`Step ${s.currentStepIndex+1} · ${s.stepRemainingSec}s`}</Typography>
        </div>
        {!s.isRunning ? <IconButton onClick={()=> dispatch(resumeSession(activeId))}><PlayArrowIcon /></IconButton>
          : <IconButton onClick={()=> dispatch(pauseSession(activeId))}><PauseIcon /></IconButton>}
        <IconButton onClick={()=> dispatch(stopCurrentStep({recipeId: activeId}))}><StopIcon /></IconButton>
      </Stack>
    </Paper>
  )
}
