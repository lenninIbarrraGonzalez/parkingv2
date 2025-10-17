'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Alert } from '@/components/ui/Alert';
import { getTarifas, saveTarifas, getConfig, saveConfig } from '@/lib/storage';
import { validateTarifa } from '@/lib/validations';
import { formatCurrency, getCategoryLabel, getCurrentISOString } from '@/lib/utils';
import { Tarifa, AppConfig } from '@/types';

export default function ConfiguracionPage() {
  const [tarifas, setTarifas] = useState<Tarifa[]>([]);
  const [config, setConfigState] = useState<AppConfig | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Estados para edición de tarifas
  const [editingTarifaId, setEditingTarifaId] = useState<string | null>(null);
  const [editPrecio, setEditPrecio] = useState('');
  const [editMinutos, setEditMinutos] = useState('');

  // Estados para configuración general
  const [nombreParqueadero, setNombreParqueadero] = useState('');
  const [direccion, setDireccion] = useState('');
  const [telefono, setTelefono] = useState('');
  const [nit, setNit] = useState('');

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = () => {
    const tarifasData = getTarifas();
    setTarifas(tarifasData);

    const configData = getConfig();
    setConfigState(configData);
    setNombreParqueadero(configData.nombreParqueadero);
    setDireccion(configData.direccion);
    setTelefono(configData.telefono);
    setNit(configData.nit || '');
  };

  const iniciarEdicion = (tarifa: Tarifa) => {
    setEditingTarifaId(tarifa.id);
    setEditPrecio(tarifa.precioPorFraccion.toString());
    setEditMinutos(tarifa.minutosPorFraccion.toString());
    setError('');
  };

  const cancelarEdicion = () => {
    setEditingTarifaId(null);
    setEditPrecio('');
    setEditMinutos('');
    setError('');
  };

  const guardarTarifa = (tarifa: Tarifa) => {
    setError('');
    setSuccess('');

    const validation = validateTarifa({
      categoria: tarifa.categoria,
      precioPorFraccion: parseFloat(editPrecio),
      minutosPorFraccion: parseInt(editMinutos),
    });

    if (!validation.valid) {
      setError(validation.errors[0].message);
      return;
    }

    setIsLoading(true);

    try {
      const tarifasActualizadas = tarifas.map(t =>
        t.id === tarifa.id
          ? {
              ...t,
              precioPorFraccion: parseFloat(editPrecio),
              minutosPorFraccion: parseInt(editMinutos),
              updatedAt: getCurrentISOString(),
            }
          : t
      );

      saveTarifas(tarifasActualizadas);
      setTarifas(tarifasActualizadas);
      setSuccess('Tarifa actualizada exitosamente');
      cancelarEdicion();
    } catch (err) {
      console.error('Error al guardar tarifa:', err);
      setError('Error al guardar la tarifa');
    } finally {
      setIsLoading(false);
    }
  };

  const guardarConfiguracion = () => {
    setError('');
    setSuccess('');

    if (!nombreParqueadero || !direccion || !telefono) {
      setError('Todos los campos son obligatorios');
      return;
    }

    setIsLoading(true);

    try {
      const nuevaConfig: AppConfig = {
        ...config!,
        nombreParqueadero,
        direccion,
        telefono,
        nit,
      };

      saveConfig(nuevaConfig);
      setConfigState(nuevaConfig);
      setSuccess('Configuración actualizada exitosamente');
    } catch (err) {
      console.error('Error al guardar configuración:', err);
      setError('Error al guardar la configuración');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Configuración</h1>
        <p className="text-gray-600 mt-1">Administra las tarifas y configuración del parqueadero</p>
      </div>

      {error && <Alert variant="error" className="mb-4">{error}</Alert>}
      {success && <Alert variant="success" className="mb-4">{success}</Alert>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Tarifas */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Tarifas por Categoría</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {tarifas.map((tarifa) => (
                  <div
                    key={tarifa.id}
                    className="p-4 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-semibold text-gray-900">
                        {getCategoryLabel(tarifa.categoria)}
                      </h4>
                      {editingTarifaId !== tarifa.id && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => iniciarEdicion(tarifa)}
                        >
                          Editar
                        </Button>
                      )}
                    </div>

                    {editingTarifaId === tarifa.id ? (
                      <div className="space-y-3">
                        <Input
                          label="Precio por fracción"
                          type="number"
                          value={editPrecio}
                          onChange={(e) => setEditPrecio(e.target.value)}
                          min="0"
                          step="500"
                        />
                        <Input
                          label="Minutos por fracción"
                          type="number"
                          value={editMinutos}
                          onChange={(e) => setEditMinutos(e.target.value)}
                          min="1"
                        />
                        <div className="flex space-x-2">
                          <Button
                            size="sm"
                            variant="success"
                            onClick={() => guardarTarifa(tarifa)}
                            isLoading={isLoading}
                            className="flex-1"
                          >
                            Guardar
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={cancelarEdicion}
                            disabled={isLoading}
                            className="flex-1"
                          >
                            Cancelar
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Precio:</span>
                          <span className="font-medium">{formatCurrency(tarifa.precioPorFraccion)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Fracción:</span>
                          <span className="font-medium">{tarifa.minutosPorFraccion} minutos</span>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <h4 className="font-medium text-blue-900 mb-2 text-sm">Nota:</h4>
                <p className="text-xs text-blue-800">
                  Las tarifas se aplican por fracciones. Por ejemplo, si la fracción es de 30 minutos a $3,000,
                  cualquier tiempo entre 1-30 min cobra $3,000, entre 31-60 min cobra $6,000, y así sucesivamente.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Configuración General */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Información del Parqueadero</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Input
                  label="Nombre del Parqueadero"
                  value={nombreParqueadero}
                  onChange={(e) => setNombreParqueadero(e.target.value)}
                  required
                />

                <Input
                  label="Dirección"
                  value={direccion}
                  onChange={(e) => setDireccion(e.target.value)}
                  required
                />

                <Input
                  label="Teléfono"
                  value={telefono}
                  onChange={(e) => setTelefono(e.target.value)}
                  required
                />

                <Input
                  label="NIT (opcional)"
                  value={nit}
                  onChange={(e) => setNit(e.target.value)}
                />

                <Button
                  onClick={guardarConfiguracion}
                  isLoading={isLoading}
                  variant="primary"
                  fullWidth
                  className="mt-4"
                >
                  Guardar Configuración
                </Button>
              </div>

              <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-2 text-sm">Información:</h4>
                <p className="text-xs text-gray-600">
                  Esta información aparecerá en los tickets impresos que se entregan a los clientes.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
