'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { User, Turno } from '@/types';
import {
  getCurrentUser,
  saveCurrentUser,
  getUsers,
  getCurrentTurno,
  saveCurrentTurno,
  addTurno,
  updateTurno,
  initializeStorage,
} from '@/lib/storage';
import { generateId, getCurrentISOString } from '@/lib/utils';

// ==========================================
// TIPOS
// ==========================================
interface AuthContextType {
  user: User | null;
  turno: Turno | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isEmpleado: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  iniciarTurno: () => void;
  cerrarTurno: () => Promise<void>;
  syncTurno: () => void;
}

// ==========================================
// CONTEXT
// ==========================================
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ==========================================
// PROVIDER
// ==========================================
interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [turno, setTurno] = useState<Turno | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Inicializar desde localStorage
  useEffect(() => {
    initializeStorage();
    const storedUser = getCurrentUser();
    const storedTurno = getCurrentTurno();

    if (storedUser) {
      setUser(storedUser);
      setTurno(storedTurno);
    }

    setIsLoading(false);
  }, []);

  // Login
  const login = async (
    email: string,
    password: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const users = getUsers();
      const foundUser = users.find(
        u => u.email === email && u.password === password && u.activo
      );

      if (!foundUser) {
        return { success: false, error: 'Credenciales inválidas' };
      }

      setUser(foundUser);
      saveCurrentUser(foundUser);

      // Si es empleado, verificar si tiene un turno activo
      if (foundUser.rol === 'empleado') {
        const activeTurno = getCurrentTurno();
        if (activeTurno && activeTurno.empleadoId === foundUser.id && !activeTurno.cerrado) {
          setTurno(activeTurno);
        }
      }

      return { success: true };
    } catch (error) {
      console.error('Error en login:', error);
      return { success: false, error: 'Error al iniciar sesión' };
    }
  };

  // Logout
  const logout = () => {
    // Si hay un turno activo, no permitir logout
    if (turno && !turno.cerrado) {
      alert('Debe cerrar el turno antes de salir');
      return;
    }

    setUser(null);
    setTurno(null);
    saveCurrentUser(null);
    saveCurrentTurno(null);
  };

  // Iniciar turno (solo empleados)
  const iniciarTurno = () => {
    if (!user || user.rol !== 'empleado') {
      return;
    }

    // Verificar si ya tiene un turno activo
    if (turno && !turno.cerrado) {
      return;
    }

    const nuevoTurno: Turno = {
      id: generateId('turno'),
      empleadoId: user.id,
      empleadoNombre: user.nombre,
      fechaInicio: getCurrentISOString(),
      vehiculosAtendidos: [],
      totalRecaudado: 0,
      cerrado: false,
      desglosePorCategoria: {
        carro: { cantidad: 0, total: 0 },
        moto: { cantidad: 0, total: 0 },
        bicicleta: { cantidad: 0, total: 0 },
        otro: { cantidad: 0, total: 0 },
      },
    };

    addTurno(nuevoTurno);
    setTurno(nuevoTurno);
    saveCurrentTurno(nuevoTurno);
  };

  // Cerrar turno (solo empleados)
  const cerrarTurno = async () => {
    if (!turno || turno.cerrado) {
      return;
    }

    const turnoActualizado: Turno = {
      ...turno,
      fechaFin: getCurrentISOString(),
      cerrado: true,
    };

    updateTurno(turno.id, turnoActualizado);
    setTurno(null);
    saveCurrentTurno(null);
  };

  // Sincronizar turno desde localStorage
  const syncTurno = useCallback(() => {
    const currentTurno = getCurrentTurno();
    setTurno(currentTurno);
  }, []);

  const value: AuthContextType = {
    user,
    turno,
    isAuthenticated: !!user,
    isAdmin: user?.rol === 'admin',
    isEmpleado: user?.rol === 'empleado',
    login,
    logout,
    iniciarTurno,
    cerrarTurno,
    syncTurno,
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// ==========================================
// HOOK
// ==========================================
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
