'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { formatCurrency, formatDateTime, getCategoryLabel } from '@/lib/utils';
import { Modal } from '@/components/ui/Modal';

export default function CierreTurnoPage() {
  const router = useRouter();
  const { turno, cerrarTurno, syncTurno } = useAuth();

  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  // Sincronizar el turno al cargar la página para asegurar que tenemos los datos más recientes
  // Solo se ejecuta una vez al montar el componente
  useEffect(() => {
    syncTurno();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCerrarTurno = async () => {
    setIsClosing(true);

    try {
      await cerrarTurno();

      // Mostrar mensaje de éxito
      alert('Turno cerrado exitosamente');

      // Redirigir al dashboard
      router.push('/portero/dashboard');
    } catch (error) {
      console.error('Error al cerrar turno:', error);
      alert('Error al cerrar el turno');
    } finally {
      setIsClosing(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (!turno) {
    return (
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Cierre de Turno</h1>
        <Alert variant="warning">
          No tienes un turno activo
        </Alert>
      </div>
    );
  }

  if (turno.cerrado) {
    return (
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Cierre de Turno</h1>
        <Alert variant="info">
          Este turno ya fue cerrado el {formatDateTime(turno.fechaFin!)}
        </Alert>
      </div>
    );
  }

  const totalCategoria = turno.desglosePorCategoria.carro.total +
                        turno.desglosePorCategoria.moto.total +
                        turno.desglosePorCategoria.bicicleta.total +
                        turno.desglosePorCategoria.otro.total;

  const totalVehiculos = turno.desglosePorCategoria.carro.cantidad +
                        turno.desglosePorCategoria.moto.cantidad +
                        turno.desglosePorCategoria.bicicleta.cantidad +
                        turno.desglosePorCategoria.otro.cantidad;

  return (
    <div>
      <div className="mb-6 flex justify-between items-center print:hidden">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Cierre de Turno</h1>
          <p className="text-gray-600 mt-1">Revisa el resumen de tu turno</p>
        </div>
        <div className="flex space-x-3">
          <Button onClick={handlePrint} variant="outline">
            Imprimir Reporte
          </Button>
          <Button onClick={() => setShowConfirmModal(true)} variant="danger">
            Cerrar Turno
          </Button>
        </div>
      </div>

      {/* Resumen del turno */}
      <div className="space-y-6">
        {/* Información general */}
        <Card>
          <CardHeader>
            <CardTitle>Información del Turno</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Empleado</p>
                <p className="font-semibold text-lg">{turno.empleadoNombre}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Fecha de inicio</p>
                <p className="font-semibold text-lg">{formatDateTime(turno.fechaInicio)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Total vehículos atendidos</p>
                <p className="font-semibold text-2xl text-blue-600">{totalVehiculos}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Total recaudado</p>
                <p className="font-semibold text-2xl text-green-600">{formatCurrency(turno.totalRecaudado)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Desglose por categoría */}
        <Card>
          <CardHeader>
            <CardTitle>Desglose por Categoría</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Carros */}
              <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{getCategoryLabel('carro')}</p>
                  <p className="text-sm text-gray-600">
                    {turno.desglosePorCategoria.carro.cantidad} vehículos
                  </p>
                </div>
                <p className="text-xl font-bold text-blue-600">
                  {formatCurrency(turno.desglosePorCategoria.carro.total)}
                </p>
              </div>

              {/* Motos */}
              <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{getCategoryLabel('moto')}</p>
                  <p className="text-sm text-gray-600">
                    {turno.desglosePorCategoria.moto.cantidad} vehículos
                  </p>
                </div>
                <p className="text-xl font-bold text-green-600">
                  {formatCurrency(turno.desglosePorCategoria.moto.total)}
                </p>
              </div>

              {/* Bicicletas */}
              <div className="flex items-center justify-between p-4 bg-yellow-50 rounded-lg">
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{getCategoryLabel('bicicleta')}</p>
                  <p className="text-sm text-gray-600">
                    {turno.desglosePorCategoria.bicicleta.cantidad} vehículos
                  </p>
                </div>
                <p className="text-xl font-bold text-yellow-600">
                  {formatCurrency(turno.desglosePorCategoria.bicicleta.total)}
                </p>
              </div>

              {/* Otros */}
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{getCategoryLabel('otro')}</p>
                  <p className="text-sm text-gray-600">
                    {turno.desglosePorCategoria.otro.cantidad} vehículos
                  </p>
                </div>
                <p className="text-xl font-bold text-gray-600">
                  {formatCurrency(turno.desglosePorCategoria.otro.total)}
                </p>
              </div>

              {/* Total */}
              <div className="flex items-center justify-between p-4 bg-gray-900 rounded-lg text-white">
                <div className="flex-1">
                  <p className="font-semibold text-lg">TOTAL</p>
                  <p className="text-sm opacity-90">{totalVehiculos} vehículos</p>
                </div>
                <p className="text-3xl font-bold">{formatCurrency(totalCategoria)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Nota importante */}
        <Alert variant="info">
          <p className="font-medium mb-2">Importante</p>
          <ul className="text-sm space-y-1 list-disc list-inside">
            <li>Verifica que el monto recaudado coincida con tu caja</li>
            <li>Una vez cerrado el turno, no podrás registrar más movimientos</li>
            <li>Guarda o imprime este reporte para tus registros</li>
          </ul>
        </Alert>
      </div>

      {/* Modal de confirmación */}
      <Modal
        isOpen={showConfirmModal}
        onClose={() => !isClosing && setShowConfirmModal(false)}
        title="Confirmar Cierre de Turno"
        size="md"
      >
        <div className="space-y-4">
          <p className="text-gray-700">
            ¿Estás seguro de que deseas cerrar tu turno?
          </p>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <p className="text-sm font-medium text-yellow-800 mb-2">
              Verifica tu caja:
            </p>
            <p className="text-3xl font-bold text-yellow-900">
              {formatCurrency(turno.totalRecaudado)}
            </p>
          </div>

          <p className="text-sm text-gray-600">
            Esta acción no se puede deshacer. Después de cerrar el turno, no podrás registrar más vehículos hasta iniciar un nuevo turno.
          </p>

          <div className="flex space-x-3 pt-4">
            <Button
              onClick={handleCerrarTurno}
              isLoading={isClosing}
              variant="danger"
              className="flex-1"
            >
              Sí, Cerrar Turno
            </Button>
            <Button
              onClick={() => setShowConfirmModal(false)}
              variant="outline"
              className="flex-1"
              disabled={isClosing}
            >
              Cancelar
            </Button>
          </div>
        </div>
      </Modal>

      {/* Estilos de impresión */}
      <style jsx global>{`
        @media print {
          .print\\:hidden {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}
