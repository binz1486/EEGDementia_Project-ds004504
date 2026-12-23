import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import DataExplorer from './pages/DataExplorer'
import Explainability from './pages/Explainability'
import LeakageBenchmark from './pages/LeakageBenchmark'
import LiveSandbox from './pages/LiveSandbox'
import Overview from './pages/Overview'
import SymbolicRules from './pages/SymbolicRules'

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Overview />} />
          <Route path="/data-explorer" element={<DataExplorer />} />
          <Route path="/symbolic-rules" element={<SymbolicRules />} />
          <Route path="/leakage-benchmark" element={<LeakageBenchmark />} />
          <Route path="/explainability" element={<Explainability />} />
          <Route path="/sandbox" element={<LiveSandbox />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  )
}