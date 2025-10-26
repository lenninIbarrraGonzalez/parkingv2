'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { Modal } from '@/components/ui/Modal';
import { addVehicle, getMensualidades } from '@/lib/storage';
import { validateVehicleEntry } from '@/lib/validations';
import { generateId, generateTicketId, getCurrentISOString, normalizePlaca } from '@/lib/utils';
import { VehicleRecord, VehicleCategory } from '@/types';

export default function EntradaPage() {
  const router = useRouter();
  const { user, turno } = useAuth();

  const [categoria, setCategoria] = useState<VehicleCategory>('carro');
  const [placa, setPlaca] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showTicketModal, setShowTicketModal] = useState(false);
  const [lastTicketId, setLastTicketId] = useState('');
  const [lastVehicleInfo, setLastVehicleInfo] = useState('');

  const categoriaOptions = [
    { value: 'carro', label: 'Carro' },
    { value: 'moto', label: 'Moto' },
    { value: 'bicicleta', label: 'Bicicleta' },
    { value: 'otro', label: 'Otro' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!turno || turno.cerrado) {
      setError('No tienes un turno activo');
      return;
    }

    // Preparar datos
    const placaNormalizada = categoria !== 'bicicleta' ? normalizePlaca(placa) : undefined;
    const descripcionFinal = categoria === 'bicicleta' ? descripcion : undefined;

    // Validar
    const validation = validateVehicleEntry({
      placa: placaNormalizada,
      descripcion: descripcionFinal,
      categoria,
    });

    if (!validation.valid) {
      setError(validation.errors[0].message);
      return;
    }

    setIsLoading(true);

    try {
      // Verificar si es mensualidad activa
      const mensualidades = getMensualidades();
      const mensualidadActiva = mensualidades.find(m => {
        const coincide = categoria === 'bicicleta'
          ? m.descripcion?.toLowerCase() === descripcionFinal?.toLowerCase()
          : m.placa?.toUpperCase() === placaNormalizada?.toUpperCase();

        return coincide && m.activa && m.categoria === categoria;
      });

      const ticketId = generateTicketId();
      const vehicleRecord: VehicleRecord = {
        id: generateId('vehicle'),
        placa: placaNormalizada,
        descripcion: descripcionFinal,
        categoria,
        fechaEntrada: getCurrentISOString(),
        esMensualidad: !!mensualidadActiva,
        mensualidadId: mensualidadActiva?.id,
        empleadoEntrada: user!.id,
        pagado: false,
        ticketId,
        activo: true,
      };

      // Si es mensualidad, registrar la entrada
      if (mensualidadActiva) {
        // La lógica de agregar entrada a la mensualidad se manejará en el storage
      }

      // Guardar vehículo
      addVehicle(vehicleRecord);

      // Mostrar éxito
      const vehicleInfo = placaNormalizada || descripcionFinal || 'N/A';
      setLastTicketId(ticketId);
      setLastVehicleInfo(vehicleInfo);
      setSuccess(
        mensualidadActiva
          ? `Entrada registrada exitosamente. Vehículo con mensualidad activa.`
          : `Entrada registrada exitosamente. Ticket: ${ticketId}`
      );
      setShowTicketModal(true);

      // Limpiar formulario
      setPlaca('');
      setDescripcion('');
      setCategoria('carro');
    } catch (err) {
      console.error('Error al registrar entrada:', err);
      setError('Error al registrar la entrada del vehículo');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePrintTicket = () => {
    // Redirigir a la página de ticket para imprimir
    router.push(`/portero/ticket/${lastTicketId}`);
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Registrar Entrada</h1>
        <p className="text-gray-600 mt-1">Registra la entrada de un nuevo vehículo</p>
      </div>

      {!turno || turno.cerrado ? (
        <Alert variant="error">
          No tienes un turno activo. Debes iniciar un turno desde el dashboard.
        </Alert>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Formulario */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Datos del Vehículo</CardTitle>
              </CardHeader>
              <CardContent>
                {error && (
                  <Alert variant="error" className="mb-4">
                    {error}
                  </Alert>
                )}

                {success && !showTicketModal && (
                  <Alert variant="success" className="mb-4">
                    {success}
                  </Alert>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  <Select
                    label="Categoría del Vehículo"
                    options={categoriaOptions}
                    value={categoria}
                    onChange={(e) => setCategoria(e.target.value as VehicleCategory)}
                    required
                  />

                  {categoria === 'bicicleta' ? (
                    <Input
                      label="Descripción / Marca"
                      placeholder="Ej: Bicicleta montañera roja, GW"
                      value={descripcion}
                      onChange={(e) => setDescripcion(e.target.value)}
                      required
                      helperText="Para bicicletas, ingresa una descripción o marca"
                    />
                  ) : (
                    <Input
                      label="Placa"
                      placeholder="ABC123"
                      value={placa}
                      onChange={(e) => setPlaca(e.target.value.toUpperCase())}
                      required
                      helperText="Formato: ABC123 o ABC12D"
                      maxLength={6}
                    />
                  )}

                  <div className="flex space-x-3 pt-4">
                    <Button
                      type="submit"
                      isLoading={isLoading}
                      variant="success"
                      className="flex-1"
                    >
                      Registrar Entrada
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => router.push('/portero/dashboard')}
                    >
                      Cancelar
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Información */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle>Información</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Tipos de Vehículo</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• <strong>Carro:</strong> Requiere placa</li>
                    <li>• <strong>Moto:</strong> Requiere placa</li>
                    <li>• <strong>Bicicleta:</strong> Requiere descripción</li>
                    <li>• <strong>Otro:</strong> Requiere placa</li>
                  </ul>
                </div>

                <div className="pt-4 border-t">
                  <h4 className="font-medium text-gray-900 mb-2">Mensualidades</h4>
                  <p className="text-sm text-gray-600">
                    Si el vehículo tiene mensualidad activa, se registrará automáticamente sin cobro.
                  </p>
                </div>

                <div className="pt-4 border-t">
                  <h4 className="font-medium text-gray-900 mb-2">Ticket</h4>
                  <p className="text-sm text-gray-600">
                    Se generará un ticket automáticamente que podrás imprimir para entregar al cliente.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Modal de Ticket */}
      <Modal
        isOpen={showTicketModal}
        onClose={() => setShowTicketModal(false)}
        title="Entrada Registrada"
        size="md"
      >
        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-1">
              Entrada registrada exitosamente
            </h3>
            <p className="text-gray-600">
              Vehículo: <span className="font-medium">{lastVehicleInfo}</span>
            </p>
            <p className="text-sm text-gray-500 mt-1">
              Ticket: {lastTicketId}
            </p>
          </div>

          <div className="flex space-x-3 pt-4">
            <Button
              onClick={handlePrintTicket}
              variant="primary"
              className="flex-1"
            >
              Imprimir Ticket
            </Button>
            <Button
              onClick={() => setShowTicketModal(false)}
              variant="outline"
              className="flex-1"
            >
              Cerrar
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
