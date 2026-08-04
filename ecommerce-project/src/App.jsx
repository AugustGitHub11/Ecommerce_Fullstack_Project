import { Routes, Route } from 'react-router'
import { HomePage } from './pages/HomePage'
import { CheckoutPage } from './pages/checkout/CheckoutPage'
import { OrdersPage } from './pages/OrdersPage'
import './App.css'

function App() {
  return (
    <Routes>
      <Route index element={<HomePage />} />
      <Route path="Checkout" element={<CheckoutPage />} />
      <Route path="Orders" element={<OrdersPage />} />    
    </Routes>
  )
}

export default App
