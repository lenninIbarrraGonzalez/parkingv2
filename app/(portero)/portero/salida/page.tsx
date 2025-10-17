'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { getVehicles, updateVehicle, getTarifaByCategoria, updateTurno } from '@/lib/storage';
import { getChargeInfo, ChargeInfo } from '@/lib/calculations';
import { formatCurrency, formatDateTime, getCategoryLabel, getCurrentISOString } from '@/lib/utils';
import { VehicleRecord } from '@/types';

export default function SalidaPage() {
  const router = useRouter();
  const { user, turno, syncTurno } = useAuth();

  const [searchTerm, setSearchTerm] = useState('');
  const [vehiculoEncontrado, setVehiculoEncontrado] = useState<VehicleRecord | null>(null);
  const [chargeInfo, setChargeInfo] = useState<ChargeInfo | null>(null);
  const [error, setError] = useState('');
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const buscarVehiculo = () => {
    setError('');
    setVehiculoEncontrado(null);
    setChargeInfo(null);

    if (!searchTerm.trim()) {
      setError('Ingresa una placa o descripción para buscar');
      return;
    }

    const termNormalizado = searchTerm.trim().toUpperCase();
    const vehicles = getVehicles();

    // Buscar vehículo activo
    const vehiculo = vehicles.find(v => {
      if (!v.activo || v.fechaSalida) return false;

      // Buscar por placa o descripción
      const coincidePlaca = v.placa?.toUpperCase() === termNormalizado;
      const coincideDescripcion = v.descripcion?.toLowerCase().includes(searchTerm.toLowerCase());

      return coincidePlaca || coincideDescripcion;
    });

    if (!vehiculo) {
      setError('No se encontró ningún vehículo activo con esa placa/descripción');
      return;
    }

    setVehiculoEncontrado(vehiculo);

    // Si es mensualidad, no calcular tarifa
    if (vehiculo.esMensualidad) {
      setChargeInfo(null);
      return;
    }

    // Calcular tarifa
    const tarifa = getTarifaByCategoria(vehiculo.categoria);
    if (!tarifa) {
      setError('No se encontró tarifa configurada para esta categoría');
      return;
    }

    const info = getChargeInfo(vehiculo.fechaEntrada, new Date(), tarifa);
    setChargeInfo(info);
  };

  const procesarSalida = async () => {
    if (!vehiculoEncontrado || !turno) return;

    setIsProcessing(true);

    try {
      const fechaSalida = getCurrentISOString();
      const tarifaCobrada = vehiculoEncontrado.esMensualidad ? 0 : (chargeInfo?.totalCobrar || 0);

      // Actualizar vehículo
      updateVehicle(vehiculoEncontrado.id, {
        fechaSalida,
        empleadoSalida: user!.id,
        tarifa: tarifaCobrada,
        pagado: true,
        activo: false,
      });

      // Si no es mensualidad, actualizar el turno
      if (!vehiculoEncontrado.esMensualidad && tarifaCobrada > 0) {
        const turnoActualizado = {
          ...turno,
          vehiculosAtendidos: [...turno.vehiculosAtendidos, vehiculoEncontrado.id],
          totalRecaudado: turno.totalRecaudado + tarifaCobrada,
          desglosePorCategoria: {
            ...turno.desglosePorCategoria,
            [vehiculoEncontrado.categoria]: {
              cantidad: turno.desglosePorCategoria[vehiculoEncontrado.categoria].cantidad + 1,
              total: turno.desglosePorCategoria[vehiculoEncontrado.categoria].total + tarifaCobrada,
            },
          },
        };
        updateTurno(turno.id, turnoActualizado);
        // Sincronizar el turno actualizado en el contexto
        syncTurno();
      }

      // Cerrar modal y mostrar éxito
      setShowConfirmModal(false);

      // Esperar un momento y redirigir al dashboard
      setTimeout(() => {
        router.push('/portero/dashboard');
      }, 1500);

    } catch (err) {
      console.error('Error al procesar salida:', err);
      setError('Error al procesar la salida del vehículo');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Registrar Salida</h1>
        <p className="text-gray-600 mt-1">Busca el vehículo y procesa su salida</p>
      </div>

      {!turno || turno.cerrado ? (
        <Alert variant="error">
          No tienes un turno activo. Debes iniciar un turno desde el dashboard.
        </Alert>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Búsqueda */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Buscar Vehículo</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Input
                    label="Placa o Descripción"
                    placeholder="ABC123 o descripción de bicicleta"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && buscarVehiculo()}
                  />

                  <Button
                    onClick={buscarVehiculo}
                    variant="primary"
                    fullWidth
                  >
                    Buscar
                  </Button>

                  {error && (
                    <Alert variant="error">{error}</Alert>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Resultado de búsqueda */}
            {vehiculoEncontrado && (
              <Card>
                <CardHeader>
                  <CardTitle>Información del Vehículo</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="bg-gray-50 p-4 rounded-lg space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Identificación:</span>
                      <span className="font-semibold text-lg">
                        {vehiculoEncontrado.placa || vehiculoEncontrado.descripcion}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Categoría:</span>
                      <Badge variant="default">
                        {getCategoryLabel(vehiculoEncontrado.categoria)}
                      </Badge>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Entrada:</span>
                      <span className="font-medium">
                        {formatDateTime(vehiculoEncontrado.fechaEntrada)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Tipo:</span>
                      {vehiculoEncontrado.esMensualidad ? (
                        <Badge variant="info">Mensualidad</Badge>
                      ) : (
                        <Badge variant="success">Pago por uso</Badge>
                      )}
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Ticket:</span>
                      <span className="font-mono text-sm">
                        {vehiculoEncontrado.ticketId}
                      </span>
                    </div>
                  </div>

                  {/* Cálculo de tarifa */}
                  {!vehiculoEncontrado.esMensualidad && chargeInfo && (
                    <div className="bg-blue-50 p-4 rounded-lg border-2 border-blue-200">
                      <h4 className="font-semibold text-blue-900 mb-3">Cálculo de Tarifa</h4>

                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-blue-800">Tiempo transcurrido:</span>
                          <span className="font-medium">{chargeInfo.horasTranscurridas}</span>
                        </div>

                        <div className="flex justify-between">
                          <span className="text-blue-800">Minutos totales:</span>
                          <span className="font-medium">{chargeInfo.minutosTranscurridos} min</span>
                        </div>

                        <div className="flex justify-between">
                          <span className="text-blue-800">Fracción:</span>
                          <span className="font-medium">{chargeInfo.minutosPorFraccion} min</span>
                        </div>

                        <div className="flex justify-between">
                          <span className="text-blue-800">Fracciones cobradas:</span>
                          <span className="font-medium">{chargeInfo.fracciones}</span>
                        </div>

                        <div className="flex justify-between">
                          <span className="text-blue-800">Precio por fracción:</span>
                          <span className="font-medium">{formatCurrency(chargeInfo.precioPorFraccion)}</span>
                        </div>

                        <div className="border-t-2 border-blue-300 pt-2 mt-2">
                          <div className="flex justify-between items-center">
                            <span className="text-blue-900 font-semibold">Total a cobrar:</span>
                            <span className="text-2xl font-bold text-blue-900">
                              {formatCurrency(chargeInfo.totalCobrar)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Mensualidad sin cobro */}
                  {vehiculoEncontrado.esMensualidad && (
                    <Alert variant="info">
                      Este vehículo tiene mensualidad activa. No se cobrará tarifa.
                    </Alert>
                  )}

                  <Button
                    onClick={() => setShowConfirmModal(true)}
                    variant="success"
                    fullWidth
                    size="lg"
                  >
                    {vehiculoEncontrado.esMensualidad
                      ? 'Registrar Salida (Sin Cobro)'
                      : `Cobrar ${formatCurrency(chargeInfo?.totalCobrar || 0)}`}
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Información */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle>Información</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Búsqueda</h4>
                  <p className="text-sm text-gray-600">
                    Ingresa la placa del vehículo o una palabra clave de la descripción (para bicicletas).
                  </p>
                </div>

                <div className="pt-4 border-t">
                  <h4 className="font-medium text-gray-900 mb-2">Cálculo Automático</h4>
                  <p className="text-sm text-gray-600">
                    El sistema calcula automáticamente la tarifa basándose en el tiempo transcurrido y las fracciones configuradas.
                  </p>
                </div>

                <div className="pt-4 border-t">
                  <h4 className="font-medium text-gray-900 mb-2">Mensualidades</h4>
                  <p className="text-sm text-gray-600">
                    Los vehículos con mensualidad activa no generan cobro al salir.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Modal de confirmación */}
      <Modal
        isOpen={showConfirmModal}
        onClose={() => !isProcessing && setShowConfirmModal(false)}
        title="Confirmar Salida"
        size="md"
      >
        {vehiculoEncontrado && (
          <div className="space-y-4">
            <p className="text-gray-700">
              ¿Confirmas la salida del siguiente vehículo?
            </p>

            <div className="bg-gray-50 p-4 rounded-lg space-y-2">
              <p>
                <span className="font-medium">Vehículo: </span>
                {vehiculoEncontrado.placa || vehiculoEncontrado.descripcion}
              </p>
              <p>
                <span className="font-medium">Categoría: </span>
                {getCategoryLabel(vehiculoEncontrado.categoria)}
              </p>
              {!vehiculoEncontrado.esMensualidad && chargeInfo && (
                <p>
                  <span className="font-medium">Total a cobrar: </span>
                  <span className="text-xl font-bold text-green-600">
                    {formatCurrency(chargeInfo.totalCobrar)}
                  </span>
                </p>
              )}
              {vehiculoEncontrado.esMensualidad && (
                <p className="text-blue-600 font-medium">
                  Sin cobro (Mensualidad)
                </p>
              )}
            </div>

            <div className="flex space-x-3 pt-4">
              <Button
                onClick={procesarSalida}
                isLoading={isProcessing}
                variant="success"
                className="flex-1"
              >
                Confirmar y Cobrar
              </Button>
              <Button
                onClick={() => setShowConfirmModal(false)}
                variant="outline"
                className="flex-1"
                disabled={isProcessing}
              >
                Cancelar
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
