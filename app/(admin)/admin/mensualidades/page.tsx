'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { getMensualidades, addMensualidad, updateMensualidad } from '@/lib/storage';
import { validateMensualidad } from '@/lib/validations';
import { formatCurrency, formatDate, getCategoryLabel, generateId, getCurrentISOString, normalizePlaca } from '@/lib/utils';
import { MonthlySubscription, VehicleCategory } from '@/types';
import { isMonthlySubscriptionActive } from '@/lib/calculations';

export default function MensualidadesPage() {
  const { user } = useAuth();

  const [mensualidades, setMensualidades] = useState<MonthlySubscription[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedMensualidad, setSelectedMensualidad] = useState<MonthlySubscription | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Formulario
  const [categoria, setCategoria] = useState<VehicleCategory>('carro');
  const [placa, setPlaca] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [cliente, setCliente] = useState('');
  const [telefono, setTelefono] = useState('');
  const [email, setEmail] = useState('');
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');
  const [precio, setPrecio] = useState('');

  useEffect(() => {
    cargarMensualidades();
  }, []);

  const cargarMensualidades = () => {
    const data = getMensualidades();
    setMensualidades(data);
  };

  const categoriaOptions = [
    { value: 'carro', label: 'Carro' },
    { value: 'moto', label: 'Moto' },
    { value: 'bicicleta', label: 'Bicicleta' },
    { value: 'otro', label: 'Otro' },
  ];

  const limpiarFormulario = () => {
    setCategoria('carro');
    setPlaca('');
    setDescripcion('');
    setCliente('');
    setTelefono('');
    setEmail('');
    setFechaInicio('');
    setFechaFin('');
    setPrecio('');
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const placaNormalizada = categoria !== 'bicicleta' ? normalizePlaca(placa) : undefined;
    const descripcionFinal = categoria === 'bicicleta' ? descripcion : undefined;

    const validation = validateMensualidad({
      placa: placaNormalizada,
      descripcion: descripcionFinal,
      categoria,
      cliente,
      telefono,
      email,
      fechaInicio,
      fechaFin,
      precio: parseFloat(precio),
    });

    if (!validation.valid) {
      setError(validation.errors[0].message);
      return;
    }

    setIsLoading(true);

    try {
      const nuevaMensualidad: MonthlySubscription = {
        id: generateId('mensualidad'),
        placa: placaNormalizada,
        descripcion: descripcionFinal,
        categoria,
        cliente,
        telefono,
        email,
        fechaInicio,
        fechaFin,
        precio: parseFloat(precio),
        entradasSalidas: [],
        activa: true,
        createdBy: user!.id,
        createdAt: getCurrentISOString(),
      };

      addMensualidad(nuevaMensualidad);

      setSuccess('Mensualidad creada exitosamente');
      limpiarFormulario();
      setShowModal(false);
      cargarMensualidades();
    } catch (err) {
      console.error('Error al crear mensualidad:', err);
      setError('Error al crear la mensualidad');
    } finally {
      setIsLoading(false);
    }
  };

  const desactivarMensualidad = (mensualidad: MonthlySubscription) => {
    if (confirm(`¿Deseas desactivar la mensualidad de ${mensualidad.cliente}?`)) {
      updateMensualidad(mensualidad.id, { activa: false });
      cargarMensualidades();
      setShowDetailModal(false);
    }
  };

  const activarMensualidad = (mensualidad: MonthlySubscription) => {
    updateMensualidad(mensualidad.id, { activa: true });
    cargarMensualidades();
    setShowDetailModal(false);
  };

  const mensualidadesFiltradas = mensualidades.filter(m => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      m.cliente.toLowerCase().includes(term) ||
      m.placa?.toLowerCase().includes(term) ||
      m.descripcion?.toLowerCase().includes(term) ||
      m.telefono.includes(term)
    );
  });

  const activas = mensualidadesFiltradas.filter(m => m.activa);
  const inactivas = mensualidadesFiltradas.filter(m => !m.activa);

  return (
    <div>
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Mensualidades</h1>
          <p className="text-gray-600 mt-1">Gestiona las mensualidades del parqueadero</p>
        </div>
        <Button onClick={() => setShowModal(true)} variant="success">
          + Nueva Mensualidad
        </Button>
      </div>

      {success && (
        <Alert variant="success" className="mb-4">
          {success}
        </Alert>
      )}

      {/* Búsqueda */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <Input
            placeholder="Buscar por cliente, placa, descripción o teléfono..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </CardContent>
      </Card>

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Mensualidades Activas</p>
                <p className="text-3xl font-bold text-green-600">{activas.length}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center text-green-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Mensualidades Inactivas</p>
                <p className="text-3xl font-bold text-gray-600">{inactivas.length}</p>
              </div>
              <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center text-gray-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Lista de mensualidades */}
      <Card>
        <CardHeader>
          <CardTitle>Mensualidades Activas</CardTitle>
        </CardHeader>
        <CardContent>
          {activas.length === 0 ? (
            <p className="text-center text-gray-500 py-8">No hay mensualidades activas</p>
          ) : (
            <div className="space-y-3">
              {activas.map((mensualidad) => {
                const estaActiva = isMonthlySubscriptionActive(mensualidad.fechaInicio, mensualidad.fechaFin);

                return (
                  <div
                    key={mensualidad.id}
                    className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer transition-colors"
                    onClick={() => {
                      setSelectedMensualidad(mensualidad);
                      setShowDetailModal(true);
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <h4 className="font-semibold text-gray-900">{mensualidad.cliente}</h4>
                          <Badge variant={estaActiva ? 'success' : 'warning'}>
                            {estaActiva ? 'Vigente' : 'Vencida'}
                          </Badge>
                          <Badge variant="default">{getCategoryLabel(mensualidad.categoria)}</Badge>
                        </div>
                        <div className="text-sm text-gray-600 space-y-0.5">
                          <p>
                            <span className="font-medium">
                              {mensualidad.placa || mensualidad.descripcion}
                            </span>
                          </p>
                          <p>Tel: {mensualidad.telefono}</p>
                          <p>
                            Vigencia: {formatDate(mensualidad.fechaInicio)} - {formatDate(mensualidad.fechaFin)}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-bold text-green-600">{formatCurrency(mensualidad.precio)}</p>
                        <p className="text-xs text-gray-500">{mensualidad.entradasSalidas?.length ?? 0} entradas</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal de creación */}
      <Modal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          limpiarFormulario();
        }}
        title="Nueva Mensualidad"
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <Alert variant="error">{error}</Alert>}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Cliente"
              value={cliente}
              onChange={(e) => setCliente(e.target.value)}
              required
            />

            <Input
              label="Teléfono"
              value={telefono}
              onChange={(e) => setTelefono(e.target.value)}
              required
            />
          </div>

          <Input
            label="Email (opcional)"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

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
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              required
            />
          ) : (
            <Input
              label="Placa"
              value={placa}
              onChange={(e) => setPlaca(e.target.value.toUpperCase())}
              required
              maxLength={6}
            />
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Fecha Inicio"
              type="date"
              value={fechaInicio}
              onChange={(e) => setFechaInicio(e.target.value)}
              required
            />

            <Input
              label="Fecha Fin"
              type="date"
              value={fechaFin}
              onChange={(e) => setFechaFin(e.target.value)}
              required
            />
          </div>

          <Input
            label="Precio"
            type="number"
            value={precio}
            onChange={(e) => setPrecio(e.target.value)}
            required
            min="0"
            step="1000"
          />

          <div className="flex space-x-3 pt-4">
            <Button type="submit" isLoading={isLoading} variant="success" className="flex-1">
              Crear Mensualidad
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setShowModal(false);
                limpiarFormulario();
              }}
              disabled={isLoading}
            >
              Cancelar
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal de detalle */}
      <Modal
        isOpen={showDetailModal}
        onClose={() => setShowDetailModal(false)}
        title="Detalles de Mensualidad"
        size="md"
      >
        {selectedMensualidad && (
          <div className="space-y-4">
            <div className="bg-gray-50 p-4 rounded-lg space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Cliente:</span>
                <span className="font-medium">{selectedMensualidad.cliente}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Teléfono:</span>
                <span className="font-medium">{selectedMensualidad.telefono}</span>
              </div>
              {selectedMensualidad.email && (
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Email:</span>
                  <span className="font-medium">{selectedMensualidad.email}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Vehículo:</span>
                <span className="font-medium">{selectedMensualidad.placa || selectedMensualidad.descripcion}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Categoría:</span>
                <Badge variant="default">{getCategoryLabel(selectedMensualidad.categoria)}</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Precio:</span>
                <span className="font-bold text-green-600">{formatCurrency(selectedMensualidad.precio)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Vigencia:</span>
                <span className="font-medium">
                  {formatDate(selectedMensualidad.fechaInicio)} - {formatDate(selectedMensualidad.fechaFin)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Entradas registradas:</span>
                <span className="font-medium">{selectedMensualidad.entradasSalidas?.length ?? 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Estado:</span>
                <Badge variant={selectedMensualidad.activa ? 'success' : 'danger'}>
                  {selectedMensualidad.activa ? 'Activa' : 'Inactiva'}
                </Badge>
              </div>
            </div>

            <div className="flex space-x-3">
              {selectedMensualidad.activa ? (
                <Button
                  onClick={() => desactivarMensualidad(selectedMensualidad)}
                  variant="danger"
                  className="flex-1"
                >
                  Desactivar
                </Button>
              ) : (
                <Button
                  onClick={() => activarMensualidad(selectedMensualidad)}
                  variant="success"
                  className="flex-1"
                >
                  Activar
                </Button>
              )}
              <Button
                onClick={() => setShowDetailModal(false)}
                variant="outline"
                className="flex-1"
              >
                Cerrar
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
