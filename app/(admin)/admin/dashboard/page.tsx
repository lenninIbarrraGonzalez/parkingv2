'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { StatsCard } from '@/components/ui/StatsCard';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { getVehicles, getMensualidades } from '@/lib/storage';
import { formatCurrency, formatDateTime, getCategoryLabel, getStartOfDay, getEndOfDay, getStartOfMonth, getEndOfMonth } from '@/lib/utils';
import { exportVehiclesToCSV } from '@/lib/export';
import { VehicleRecord } from '@/types';

export default function AdminDashboard() {
  const router = useRouter();

  const [vehiculosHoy, setVehiculosHoy] = useState(0);
  const [ingresosHoy, setIngresosHoy] = useState(0);
  const [vehiculosEnParqueadero, setVehiculosEnParqueadero] = useState(0);
  const [mensualidadesActivas, setMensualidadesActivas] = useState(0);
  const [ingresosMes, setIngresosMes] = useState(0);
  const [vehiculosMes, setVehiculosMes] = useState(0);
  const [vehiculosRecientes, setVehiculosRecientes] = useState<VehicleRecord[]>([]);

  useEffect(() => {
    calcularEstadisticas();
  }, []);

  const calcularEstadisticas = () => {
    const allVehicles = getVehicles();
    const mensualidades = getMensualidades();
    const today = new Date();

    // Rangos de tiempo
    const startOfToday = getStartOfDay(today);
    const endOfToday = getEndOfDay(today);
    const startOfThisMonth = getStartOfMonth(today);
    const endOfThisMonth = getEndOfMonth(today);

    // Vehículos de hoy
    const vehiculosDeHoy = allVehicles.filter(v => {
      const fechaEntrada = new Date(v.fechaEntrada);
      return fechaEntrada >= startOfToday && fechaEntrada <= endOfToday;
    });
    setVehiculosHoy(vehiculosDeHoy.length);

    // Ingresos de hoy
    const ingresosDeHoy = vehiculosDeHoy
      .filter(v => v.pagado && v.tarifa)
      .reduce((sum, v) => sum + (v.tarifa || 0), 0);
    setIngresosHoy(ingresosDeHoy);

    // Vehículos en parqueadero
    const enParqueadero = allVehicles.filter(v => v.activo && !v.fechaSalida);
    setVehiculosEnParqueadero(enParqueadero.length);

    // Mensualidades activas
    const activas = mensualidades.filter(m => m.activa);
    setMensualidadesActivas(activas.length);

    // Vehículos del mes
    const vehiculosDelMes = allVehicles.filter(v => {
      const fechaEntrada = new Date(v.fechaEntrada);
      return fechaEntrada >= startOfThisMonth && fechaEntrada <= endOfThisMonth;
    });
    setVehiculosMes(vehiculosDelMes.length);

    // Ingresos del mes
    const ingresosDelMes = vehiculosDelMes
      .filter(v => v.pagado && v.tarifa)
      .reduce((sum, v) => sum + (v.tarifa || 0), 0);
    setIngresosMes(ingresosDelMes);

    // Vehículos recientes
    const recientes = allVehicles
      .sort((a, b) => new Date(b.fechaEntrada).getTime() - new Date(a.fechaEntrada).getTime())
      .slice(0, 10);
    setVehiculosRecientes(recientes);
  };

  const exportarDatos = () => {
    const vehicles = getVehicles();
    exportVehiclesToCSV(vehicles, { filename: 'vehiculos_' + new Date().toISOString().split('T')[0] + '.csv' });
  };

  return (
    <div>
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard Administrativo</h1>
          <p className="text-gray-600 mt-1">Vista general del parqueadero</p>
        </div>
        <Button onClick={exportarDatos} variant="outline">
          Exportar Datos
        </Button>
      </div>

      {/* Estadísticas principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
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

        <StatsCard
          title="Ingresos del Mes"
          value={formatCurrency(ingresosMes)}
          valueColor="text-green-600"
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
              />
            </svg>
          }
        />

        <StatsCard
          title="Vehículos del Mes"
          value={vehiculosMes}
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          }
        />

        <StatsCard
          title="Mensualidades Activas"
          value={mensualidadesActivas}
          valueColor="text-purple-600"
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
          }
        />
      </div>

      {/* Accesos rápidos */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="cursor-pointer" onClick={() => router.push('/admin/reportes')}>
          <Card className="hover:shadow-lg transition-shadow h-full">
            <CardContent className="flex items-center justify-between p-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-1">Ver Reportes</h3>
                <p className="text-sm text-gray-600">Análisis detallado de ingresos</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="cursor-pointer" onClick={() => router.push('/admin/configuracion')}>
          <Card className="hover:shadow-lg transition-shadow h-full">
            <CardContent className="flex items-center justify-between p-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-1">Configuración</h3>
                <p className="text-sm text-gray-600">Tarifas y ajustes del sistema</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center text-green-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="cursor-pointer" onClick={() => router.push('/admin/turnos')}>
          <Card className="hover:shadow-lg transition-shadow h-full">
            <CardContent className="flex items-center justify-between p-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-1">Turnos</h3>
                <p className="text-sm text-gray-600">Revisar turnos de empleados</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center text-purple-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Actividad reciente */}
      <Card>
        <CardHeader>
          <CardTitle>Actividad Reciente</CardTitle>
        </CardHeader>
        <CardContent>
          {vehiculosRecientes.length === 0 ? (
            <p className="text-center text-gray-500 py-8">No hay actividad reciente</p>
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
                      Entrada: {formatDateTime(vehiculo.fechaEntrada)}
                      {vehiculo.fechaSalida && ` • Salida: ${formatDateTime(vehiculo.fechaSalida)}`}
                    </p>
                  </div>
                  <div className="text-right">
                    {vehiculo.activo ? (
                      <Badge variant="success">En parqueadero</Badge>
                    ) : (
                      <div>
                        <Badge variant="default">Salió</Badge>
                        {vehiculo.tarifa && (
                          <p className="text-sm font-semibold text-green-600 mt-1">
                            {formatCurrency(vehiculo.tarifa)}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
