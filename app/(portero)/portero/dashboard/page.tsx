'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { StatsCard } from '@/components/ui/StatsCard';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { getVehicles } from '@/lib/storage';
import { formatCurrency, formatTime, getCategoryLabel } from '@/lib/utils';
import { getStartOfDay, getEndOfDay } from '@/lib/utils';
import { VehicleRecord } from '@/types';

export default function PorteroDashboard() {
  const router = useRouter();
  const { user, turno, iniciarTurno } = useAuth();

  const [vehiculosHoy, setVehiculosHoy] = useState(0);
  const [ingresosHoy, setIngresosHoy] = useState(0);
  const [vehiculosEnParqueadero, setVehiculosEnParqueadero] = useState(0);
  const [vehiculosRecientes, setVehiculosRecientes] = useState<VehicleRecord[]>([]);

  useEffect(() => {
    calcularEstadisticas();
  }, [turno]);

  const calcularEstadisticas = () => {
    const allVehicles = getVehicles();
    const today = new Date();
    const startOfDay = getStartOfDay(today);
    const endOfDay = getEndOfDay(today);

    // Vehículos de hoy
    const vehiculosDeHoy = allVehicles.filter(v => {
      const fechaEntrada = new Date(v.fechaEntrada);
      return fechaEntrada >= startOfDay && fechaEntrada <= endOfDay;
    });

    setVehiculosHoy(vehiculosDeHoy.length);

    // Ingresos de hoy
    const ingresos = vehiculosDeHoy
      .filter(v => v.pagado && v.tarifa)
      .reduce((sum, v) => sum + (v.tarifa || 0), 0);
    setIngresosHoy(ingresos);

    // Vehículos en parqueadero
    const enParqueadero = allVehicles.filter(v => v.activo && !v.fechaSalida);
    setVehiculosEnParqueadero(enParqueadero.length);

    // Vehículos recientes (últimos 5)
    const recientes = vehiculosDeHoy
      .sort((a, b) => new Date(b.fechaEntrada).getTime() - new Date(a.fechaEntrada).getTime())
      .slice(0, 5);
    setVehiculosRecientes(recientes);
  };

  if (!turno || turno.cerrado) {
    return (
      <div className="max-w-2xl mx-auto">
        <Alert variant="warning" className="mb-6">
          <div>
            <h3 className="font-semibold mb-2">No tienes un turno activo</h3>
            <p className="text-sm mb-4">
              Debes iniciar un turno para comenzar a registrar vehículos.
            </p>
            <Button onClick={iniciarTurno} variant="success">
              Iniciar Turno
            </Button>
          </div>
        </Alert>

        <Card>
          <CardHeader>
            <CardTitle>Bienvenido, {user?.nombre}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600">
              Inicia tu turno para comenzar a trabajar con el sistema de parqueadero.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">Bienvenido, {user?.nombre}</p>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatsCard
          title="Vehículos Hoy"
          value={vehiculosHoy}
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2"
              />
            </svg>
          }
        />

        <StatsCard
          title="Ingresos Hoy"
          value={formatCurrency(ingresosHoy)}
          valueColor="text-green-600"
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          }
        />

        <StatsCard
          title="En Parqueadero"
          value={vehiculosEnParqueadero}
          valueColor="text-blue-600"
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
              />
            </svg>
          }
        />
      </div>

      {/* Accesos rápidos */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="cursor-pointer" onClick={() => router.push('/portero/entrada')}>
          <Card className="hover:shadow-lg transition-shadow h-full">
            <CardContent className="flex items-center justify-between p-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-1">Registrar Entrada</h3>
                <p className="text-sm text-gray-600">Registrar nuevo vehículo en el parqueadero</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center text-green-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="cursor-pointer" onClick={() => router.push('/portero/salida')}>
          <Card className="hover:shadow-lg transition-shadow h-full">
            <CardContent className="flex items-center justify-between p-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-1">Registrar Salida</h3>
                <p className="text-sm text-gray-600">Procesar salida y cobrar tarifa</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Vehículos recientes */}
      <Card>
        <CardHeader>
          <CardTitle>Vehículos Recientes</CardTitle>
        </CardHeader>
        <CardContent>
          {vehiculosRecientes.length === 0 ? (
            <p className="text-gray-500 text-center py-4">No hay vehículos registrados hoy</p>
          ) : (
            <div className="space-y-3">
              {vehiculosRecientes.map((vehiculo) => (
                <div
                  key={vehiculo.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-semibold text-gray-900">
                        {vehiculo.placa || vehiculo.descripcion}
                      </span>
                      <Badge variant="default">
                        {getCategoryLabel(vehiculo.categoria)}
                      </Badge>
                      {vehiculo.esMensualidad && (
                        <Badge variant="info">Mensualidad</Badge>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 mt-1">
                      Entrada: {formatTime(vehiculo.fechaEntrada)}
                    </p>
                  </div>
                  {vehiculo.activo ? (
                    <Badge variant="success">En parqueadero</Badge>
                  ) : (
                    <Badge variant="default">Salió</Badge>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
