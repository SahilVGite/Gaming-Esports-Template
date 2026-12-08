import { BrowserRouter, Route, Routes } from 'react-router'
import Layout from './components/Layout.jsx'
import Arena from './pages/Arena.jsx'
import Games from './pages/Games.jsx'
import Home from './pages/Home.jsx'
import NotFound from './pages/NotFound.jsx'
import Roster from './pages/Roster.jsx'

function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="games" element={<Games />} />
          <Route path="roster" element={<Roster />} />
          <Route path="arena" element={<Arena />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
