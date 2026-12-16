import { Routes, Route, useMatch } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Register from './pages/Register'
import Events from './pages/Events'

function App() {
  const inLibrary = useMatch('/events')

  return (
    <div className="noise">
      {!inLibrary && <Navbar />}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/events" element={<Events />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    </div>
  )
}

export default App
