'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { getTurnos } from '@/lib/storage';
import { formatCurrency, formatDateTime, getCategoryLabel } from '@/lib/utils';
import { exportTurnosToCSV } from '@/lib/export';
import { Turno } from '@/types';

export default function TurnosPage() {
  const [turnos, setTurnos] = useState<Turno[]>([]);
  const [selectedTurno, setSelectedTurno] = useState<Turno | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [filtroEmpleado, setFiltroEmpleado] = useState('todos');

  useEffect(() => {
    cargarTurnos();
  }, []);

  const cargarTurnos = () => {
    const turnosData = getTurnos();
    // Ordenar por fecha más reciente primero
    const ordenados = turnosData.sort(
      (a, b) => new Date(b.fechaInicio).getTime() - new Date(a.fechaInicio).getTime()
    );
    setTurnos(ordenados);
  };

  const turnosFiltrados = filtroEmpleado === 'todos'
    ? turnos
    : turnos.filter(t => t.empleadoId === filtroEmpleado);

  const turnosActivos = turnos.filter(t => !t.cerrado);
  const turnosCerrados = turnos.filter(t => t.cerrado);

  const empleadosUnicos = Array.from(new Set(turnos.map(t => ({ id: t.empleadoId, nombre: t.empleadoNombre }))));

  const totalRecaudadoGeneral = turnosCerrados.reduce((sum, t) => sum + t.totalRecaudado, 0);

  const exportarTurnos = () => {
    exportTurnosToCSV(turnosFiltrados, { filename: 'turnos_' + new Date().toISOString().split('T')[0] + '.csv' });
  };

  const verDetalle = (turno: Turno) => {
    setSelectedTurno(turno);
    setShowDetailModal(true);
  };

  return (
    <div>
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Turnos de Empleados</h1>
          <p className="text-gray-600 mt-1">Revisa los turnos de trabajo y recaudación</p>
        </div>
        <Button onClick={exportarTurnos} variant="success">
          Exportar a CSV
        </Button>
      </div>

      {/* Estadísticas generales */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-gray-600 mb-1">Turnos Activos</p>
            <p className="text-3xl font-bold text-green-600">{turnosActivos.length}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-gray-600 mb-1">Turnos Cerrados</p>
            <p className="text-3xl font-bold text-blue-600">{turnosCerrados.length}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-gray-600 mb-1">Total Recaudado</p>
            <p className="text-3xl font-bold text-purple-600">{formatCurrency(totalRecaudadoGeneral)}</p>
          </CardContent>
        </Card>
      </div>

      {/* Filtro */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Filtrar por Empleado
            </label>
            <select
              className="w-full md:w-64 px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={filtroEmpleado}
              onChange={(e) => setFiltroEmpleado(e.target.value)}
            >
              <option value="todos">Todos los empleados</option>
              {empleadosUnicos.map((empleado) => (
                <option key={empleado.id} value={empleado.id}>
                  {empleado.nombre}
                </option>
              ))}
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Lista de turnos */}
      <Card>
        <CardHeader>
          <CardTitle>Historial de Turnos ({turnosFiltrados.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {turnosFiltrados.length === 0 ? (
            <p className="text-center text-gray-500 py-8">No hay turnos registrados</p>
          ) : (
            <div className="space-y-3">
              {turnosFiltrados.map((turno) => (
                <div
                  key={turno.id}
                  className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer transition-colors"
                  onClick={() => verDetalle(turno)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h4 className="font-semibold text-gray-900">{turno.empleadoNombre}</h4>
                        <Badge variant={turno.cerrado ? 'default' : 'success'}>
                          {turno.cerrado ? 'Cerrado' : 'Activo'}
                        </Badge>
                      </div>
                      <div className="text-sm text-gray-600 space-y-1">
                        <p>
                          <span className="font-medium">Inicio:</span> {formatDateTime(turno.fechaInicio)}
                        </p>
                        {turno.fechaFin && (
                          <p>
                            <span className="font-medium">Fin:</span> {formatDateTime(turno.fechaFin)}
                          </p>
                        )}
                        <p>
                          <span className="font-medium">Vehículos atendidos:</span> {turno.vehiculosAtendidos.length}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-green-600">
                        {formatCurrency(turno.totalRecaudado)}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">Total recaudado</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal de detalle */}
      <Modal
        isOpen={showDetailModal}
        onClose={() => setShowDetailModal(false)}
        title="Detalle del Turno"
        size="lg"
      >
        {selectedTurno && (
          <div className="space-y-4">
            <div className="bg-gray-50 p-4 rounded-lg space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Empleado:</span>
                <span className="font-medium">{selectedTurno.empleadoNombre}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Estado:</span>
                <Badge variant={selectedTurno.cerrado ? 'default' : 'success'}>
                  {selectedTurno.cerrado ? 'Cerrado' : 'Activo'}
                </Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Inicio:</span>
                <span className="font-medium">{formatDateTime(selectedTurno.fechaInicio)}</span>
              </div>
              {selectedTurno.fechaFin && (
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Fin:</span>
                  <span className="font-medium">{formatDateTime(selectedTurno.fechaFin)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Vehículos atendidos:</span>
                <span className="font-medium">{selectedTurno.vehiculosAtendidos.length}</span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t">
                <span className="text-sm font-semibold text-gray-900">Total recaudado:</span>
                <span className="text-2xl font-bold text-green-600">
                  {formatCurrency(selectedTurno.totalRecaudado)}
                </span>
              </div>
            </div>

            <div className="bg-white p-4 rounded-lg border">
              <h4 className="font-semibold mb-3">Desglose por Categoría</h4>
              <div className="space-y-2">
                {Object.entries(selectedTurno.desglosePorCategoria).map(([categoria, datos]) => (
                  <div key={categoria} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                    <div>
                      <span className="font-medium">{getCategoryLabel(categoria)}</span>
                      <span className="text-sm text-gray-500 ml-2">({datos.cantidad})</span>
                    </div>
                    <span className="font-semibold text-gray-900">{formatCurrency(datos.total)}</span>
                  </div>
                ))}
              </div>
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
