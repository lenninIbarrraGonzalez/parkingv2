'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { getVehicles, getConfig, getUserById, AppConfig } from '@/lib/storage';
import { formatDateTime, getCategoryLabel } from '@/lib/utils';
import { VehicleRecord } from '@/types';

export default function TicketPage() {
  const params = useParams();
  const router = useRouter();
  const ticketId = params.ticketId as string;

  const [vehiculo, setVehiculo] = useState<VehicleRecord | null>(null);
  const [empleadoNombre, setEmpleadoNombre] = useState('');
  const [config, setConfig] = useState<AppConfig | null>(null);

  useEffect(() => {
    cargarDatos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ticketId]);

  const cargarDatos = () => {
    const vehicles = getVehicles();
    const vehiculoEncontrado = vehicles.find(v => v.ticketId === ticketId);

    if (vehiculoEncontrado) {
      setVehiculo(vehiculoEncontrado);

      const empleado = getUserById(vehiculoEncontrado.empleadoEntrada);
      setEmpleadoNombre(empleado?.nombre || 'N/A');
    }

    const appConfig = getConfig();
    setConfig(appConfig);
  };

  const handlePrint = () => {
    window.print();
  };

  if (!vehiculo || !config) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-gray-600">Cargando ticket...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      {/* Botones de acción (no se imprimen) */}
      <div className="max-w-md mx-auto mb-4 print:hidden">
        <div className="flex space-x-3">
          <Button onClick={handlePrint} variant="primary" className="flex-1">
            Imprimir Ticket
          </Button>
          <Button onClick={() => router.push('/portero/dashboard')} variant="outline">
            Volver
          </Button>
        </div>
      </div>

      {/* Ticket imprimible */}
      <div className="max-w-md mx-auto bg-white p-6 rounded-lg shadow-lg print:shadow-none print:rounded-none">
        {/* Header */}
        <div className="text-center border-b-2 border-dashed border-gray-300 pb-4 mb-4">
          <h1 className="text-2xl font-bold text-gray-900 mb-1">{config.nombreParqueadero}</h1>
          <p className="text-sm text-gray-600">{config.direccion}</p>
          <p className="text-sm text-gray-600">{config.telefono}</p>
          {config.nit && <p className="text-xs text-gray-500 mt-1">NIT: {config.nit}</p>}
        </div>

        {/* Título */}
        <div className="text-center mb-4">
          <h2 className="text-xl font-semibold text-gray-900">TICKET DE ENTRADA</h2>
          <p className="text-sm text-gray-600 mt-1">Conserve este ticket</p>
        </div>

        {/* Información del ticket */}
        <div className="space-y-3 mb-6">
          <div className="flex justify-between items-center py-2 border-b border-gray-200">
            <span className="text-sm font-medium text-gray-600">Ticket:</span>
            <span className="font-mono font-bold text-lg">{vehiculo.ticketId}</span>
          </div>

          <div className="flex justify-between items-center py-2 border-b border-gray-200">
            <span className="text-sm font-medium text-gray-600">Fecha y Hora:</span>
            <span className="font-medium">{formatDateTime(vehiculo.fechaEntrada)}</span>
          </div>

          <div className="flex justify-between items-center py-2 border-b border-gray-200">
            <span className="text-sm font-medium text-gray-600">
              {vehiculo.categoria === 'bicicleta' ? 'Descripción:' : 'Placa:'}
            </span>
            <span className="font-bold text-lg">
              {vehiculo.placa || vehiculo.descripcion}
            </span>
          </div>

          <div className="flex justify-between items-center py-2 border-b border-gray-200">
            <span className="text-sm font-medium text-gray-600">Categoría:</span>
            <span className="font-medium">{getCategoryLabel(vehiculo.categoria)}</span>
          </div>

          {vehiculo.esMensualidad && (
            <div className="flex justify-between items-center py-2 border-b border-gray-200">
              <span className="text-sm font-medium text-gray-600">Tipo:</span>
              <span className="font-medium text-blue-600">MENSUALIDAD</span>
            </div>
          )}

          <div className="flex justify-between items-center py-2">
            <span className="text-sm font-medium text-gray-600">Atendido por:</span>
            <span className="font-medium">{empleadoNombre}</span>
          </div>
        </div>

        {/* Información adicional */}
        <div className="bg-gray-50 p-4 rounded-lg mb-4">
          <h3 className="font-semibold text-gray-900 mb-2 text-sm">Información Importante:</h3>
          <ul className="text-xs text-gray-600 space-y-1">
            <li>• Presente este ticket al salir</li>
            <li>• El cobro se realizará según tiempo de permanencia</li>
            <li>• No nos hacemos responsables por objetos dejados en el vehículo</li>
            <li>• Horario: 24 horas</li>
          </ul>
        </div>

        {/* Footer */}
        <div className="text-center pt-4 border-t-2 border-dashed border-gray-300">
          <p className="text-xs text-gray-500">
            Gracias por su preferencia
          </p>
          <p className="text-xs text-gray-400 mt-1">
            Sistema ParkingIA v1.0
          </p>
        </div>

        {/* Código de barras simulado */}
        <div className="mt-4 flex justify-center">
          <div className="flex space-x-0.5">
            {ticketId.split('').map((char, index) => (
              <div
                key={index}
                className="w-1 bg-black"
                style={{ height: `${20 + (char.charCodeAt(0) % 20)}px` }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Estilos de impresión */}
      <style jsx global>{`
        @media print {
          body {
            background: white;
          }
          @page {
            size: 80mm auto;
            margin: 0;
          }
        }
      `}</style>
    </div>
  );
}
