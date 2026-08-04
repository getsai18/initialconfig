import { useState } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { ClipboardList } from 'lucide-react'
import { Sidebar } from '@/layouts/Sidebar'
import LogoutModal from '@/kernel/components/LogoutModal'
import { useAuth } from '@/kernel/context/AuthContext'
import AtencionCliente from '@/modules/auth/postProduction/atencioncliente/pages/AtencionCliente'

export default function AtencionClienteLayout({ onLogout }) {
  const { user } = useAuth()
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false)

  const menuItems = [
    { id: 'pedidos', label: 'Pedidos', icon: ClipboardList, path: '/atencion-cliente' },
  ]

  const atencionUser = {
    initials: user?.nombre ? user.nombre.charAt(0).toUpperCase() : 'A',
    role: 'Atención a Clientes',
    name: user?.email || 'atencion@uniformespro.com',
  }

  return (
    <div className="flex h-screen bg-background flex-col md:flex-row">
      <Sidebar
        title="UniformesPro"
        subtitle="Atención a Clientes"
        menuItems={menuItems}
        user={atencionUser}
        onLogout={() => setIsLogoutModalOpen(true)}
      />

      <main className="flex-1 overflow-y-auto">
        <Routes>
          <Route path="/atencion-cliente" element={<AtencionCliente onLogout={onLogout} />} />
          <Route path="/*" element={<Navigate to="/atencion-cliente" replace />} />
        </Routes>
      </main>

      <LogoutModal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        onConfirm={() => {
          window.history.replaceState(null, '', '/login')
          onLogout?.()
        }}
      />
    </div>
  )
}
