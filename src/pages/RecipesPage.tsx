import React, { useMemo, useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { RootState } from '../store'
import { toggleFavorite, removeRecipe } from '../slices/recipesSlice'
import { useNavigate } from 'react-router-dom'
import { Recipe } from '../types'
import { Card, CardContent, Typography, Grid, IconButton, Chip, Stack, Button } from '@mui/material'
import StarIcon from '@mui/icons-material/Star'
import StarBorderIcon from '@mui/icons-material/StarBorder'
import DeleteIcon from '@mui/icons-material/Delete'
import SortIcon from '@mui/icons-material/Sort'
import FilterListIcon from '@mui/icons-material/FilterList'

export default function RecipesPage() {
  const recipes = useSelector((s: RootState) => s.recipes)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [dFilter, setDFilter] = useState<string[]>([])
  const [sortAsc, setSortAsc] = useState(true)

  const filtered = useMemo(() => {
    let arr = [...recipes]
    if (dFilter.length) arr = arr.filter(r => dFilter.includes(r.difficulty))
    arr.sort((a,b) => {
      const ta = a.steps.reduce((s,x)=>s + x.durationMinutes,0)
      const tb = b.steps.reduce((s,x)=>s + x.durationMinutes,0)
      return sortAsc ? ta - tb : tb - ta
    })
    return arr
  }, [recipes, dFilter, sortAsc])

  return (
    <div>
      <Stack direction="row" spacing={2} sx={{ mb:2 }}>
        <Button variant="outlined" startIcon={<FilterListIcon />} onClick={()=> setDFilter(prev => prev.length ? [] : ['Easy','Medium','Hard'])}>
          Toggle Difficulty Filter (demo)
        </Button>
        <Button variant="outlined" startIcon={<SortIcon />} onClick={()=> setSortAsc(s=>!s)}>
          Sort by total time
        </Button>
      </Stack>

      <Grid container spacing={2}>
        {filtered.map((r: Recipe) => (
          <Grid item xs={12} md={6} key={r.id}>
            <Card>
              <CardContent>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <div>
                    <Typography variant="h6" sx={{ cursor: 'pointer' }} onClick={() => navigate('/cook/' + r.id)}>{r.title}</Typography>
                    <Stack direction="row" spacing={1} sx={{ mt:1 }}>
                      <Chip label={r.difficulty} />
                      <Chip label={`${r.steps.reduce((s,x)=>s + x.durationMinutes,0)} min`} />
                    </Stack>
                  </div>
                  <div>
                    <IconButton onClick={() => dispatch(toggleFavorite(r.id))}>
                      {r.isFavorite ? <StarIcon /> : <StarBorderIcon />}
                    </IconButton>
                    <IconButton onClick={() => dispatch(removeRecipe(r.id))}>
                      <DeleteIcon />
                    </IconButton>
                  </div>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </div>
  )
}
