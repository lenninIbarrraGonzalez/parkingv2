'use client';

import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/Button';

export function Navbar() {
  const { user, logout, isAdmin, turno } = useAuth();

  if (!user) return null;

  return (
    <nav className="bg-white shadow-md border-b border-gray-200">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo y título */}
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <h1 className="text-2xl font-bold text-blue-600">ParkingIA</h1>
            </div>
            <div className="ml-6">
              <span className="text-sm text-gray-600">
                {isAdmin ? 'Panel de Administrador' : 'Panel de Empleado'}
              </span>
            </div>
          </div>

          {/* Info de usuario y logout */}
          <div className="flex items-center space-x-4">
            {/* Turno activo (solo porteros) */}
            {!isAdmin && turno && !turno.cerrado && (
              <div className="hidden md:flex items-center space-x-2 px-3 py-1 bg-green-100 text-green-800 rounded-full">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium">Turno activo</span>
              </div>
            )}

            {/* Usuario */}
            <div className="flex items-center space-x-3">
              <div className="hidden md:block text-right">
                <p className="text-sm font-medium text-gray-900">{user.nombre}</p>
                <p className="text-xs text-gray-500">{user.email}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-semibold">
                {user.nombre.charAt(0).toUpperCase()}
              </div>
            </div>

            {/* Botón de logout */}
            <Button
              onClick={logout}
              variant="outline"
              size="sm"
              className="hidden md:inline-flex"
            >
              Cerrar Sesión
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
}
