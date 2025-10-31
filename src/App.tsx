import React from 'react'
import { Routes, Route, Link } from 'react-router-dom'
import Container from '@mui/material/Container'
import AppBar from '@mui/material/AppBar'
import Toolbar from '@mui/material/Toolbar'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import RecipesPage from './pages/RecipesPage'
import CreateRecipePage from './pages/CreateRecipePage'
import CookPage from './pages/CookPage'
import MiniPlayer from './components/MiniPlayer'

export default function App() {
  return (
    <>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flex: 1 }}>
            Upliance - Recipe Builder
          </Typography>
          <Button color="inherit" component={Link} to="/recipes">Recipes</Button>
          <Button color="inherit" component={Link} to="/create">Create</Button>
        </Toolbar>
      </AppBar>

      <Container sx={{ mt: 4 }}>
        <Routes>
          <Route path="/" element={<RecipesPage />} />
          <Route path="/recipes" element={<RecipesPage />} />
          <Route path="/create" element={<CreateRecipePage />} />
          <Route path="/cook/:id" element={<CookPage />} />
        </Routes>
      </Container>

      <MiniPlayer />
    </>
  )
}
