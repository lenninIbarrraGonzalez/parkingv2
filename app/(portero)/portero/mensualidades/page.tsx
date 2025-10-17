'use client';

import React, { useState, useEffect } from 'react';
import { Input } from '@/components/ui/Input';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { getMensualidades } from '@/lib/storage';
import { formatCurrency, formatDate, getCategoryLabel } from '@/lib/utils';
import { MonthlySubscription } from '@/types';
import { isMonthlySubscriptionActive } from '@/lib/calculations';

export default function MensualidadesPorteroPage() {
  const [mensualidades, setMensualidades] = useState<MonthlySubscription[]>([]);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedMensualidad, setSelectedMensualidad] = useState<MonthlySubscription | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    cargarMensualidades();
  }, []);

  const cargarMensualidades = () => {
    const data = getMensualidades();
    setMensualidades(data);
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

  // Solo mostrar mensualidades activas y vigentes
  const activas = mensualidadesFiltradas.filter(m => {
    if (!m.activa) return false;
    return isMonthlySubscriptionActive(m.fechaInicio, m.fechaFin);
  });

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Mensualidades</h1>
        <p className="text-gray-600 mt-1">Consulta las mensualidades activas del parqueadero</p>
      </div>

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
                <p className="text-sm text-gray-600">Mensualidades Vigentes</p>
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
                <p className="text-sm text-gray-600">Total de Mensualidades</p>
                <p className="text-3xl font-bold text-blue-600">{mensualidades.length}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Lista de mensualidades */}
      <Card>
        <CardHeader>
          <CardTitle>Mensualidades Vigentes</CardTitle>
        </CardHeader>
        <CardContent>
          {activas.length === 0 ? (
            <p className="text-center text-gray-500 py-8">No hay mensualidades vigentes</p>
          ) : (
            <div className="space-y-3">
              {activas.map((mensualidad) => (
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
                        <Badge variant="success">Vigente</Badge>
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
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal de detalle (solo lectura) */}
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
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <p className="text-sm text-blue-800">
                <strong>Nota:</strong> Solo puedes consultar la información de las mensualidades.
                Para modificarlas, contacta al administrador.
              </p>
            </div>

            <Button
              onClick={() => setShowDetailModal(false)}
              variant="outline"
              fullWidth
            >
              Cerrar
            </Button>
          </div>
        )}
      </Modal>
    </div>
  );
}
