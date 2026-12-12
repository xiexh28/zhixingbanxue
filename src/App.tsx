import { AnimatePresence, motion } from 'framer-motion'
import { Navigate, Route, Routes, useLocation } from 'react-router'
import { AppShell } from './components/layout'
import { WarpLayer } from './components/fx/WarpLayer'
import Home from './pages/Home'
import Start from './pages/Start'
import MapPage from './pages/MapPage'
import Guide from './pages/Guide'
import Diagnosis from './pages/Diagnosis'
import Transfer from './pages/Transfer'
import Insights from './pages/Insights'
import Settings from './pages/Settings'
import Credits from './pages/Credits'

export default function App() {
  const location = useLocation()
  return (
    <AppShell>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={location.pathname}
          className="min-h-full"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
        >
          <Routes location={location}>
            <Route path="/" element={<Home />} />
            <Route path="/start" element={<Start />} />
            <Route path="/map" element={<MapPage />} />
            <Route path="/guide" element={<Guide />} />
            <Route path="/diagnosis" element={<Diagnosis />} />
            <Route path="/transfer" element={<Transfer />} />
            <Route path="/insights" element={<Insights />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/credits" element={<Credits />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </motion.div>
      </AnimatePresence>
      <WarpLayer />
    </AppShell>
  )
}
