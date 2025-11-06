import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import CreateSurvey from './pages/CreateSurvey'
import EditSurvey from './pages/EditSurvey'
import ViewResults from './pages/ViewResults'
import TakeSurvey from './pages/TakeSurvey'
import SurveyResult from './pages/SurveyResult'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="create" element={<CreateSurvey />} />
        <Route path="edit/:linkId" element={<EditSurvey />} />
        <Route path="results/:linkId" element={<ViewResults />} />
      </Route>
      <Route path="/s/:linkId" element={<TakeSurvey />} />
      <Route path="/result/:responseId" element={<SurveyResult />} />
    </Routes>
  )
}

export default App
