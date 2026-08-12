import { HashRouter, Routes, Route } from 'react-router-dom'
import App from './App'
import Prueba from './Prueba'

function AppRouter() {
    return (
        
        <HashRouter>
            <Routes>
            <Route path="/" element={<App />} />
            <Route path="/prueba" element={<Prueba />} />
            </Routes>

        </HashRouter>
    )
}

export default AppRouter