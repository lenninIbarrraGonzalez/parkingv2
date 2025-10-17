'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { getVehicles } from '@/lib/storage';
import { formatCurrency, formatDateTime, getCategoryLabel, getStartOfDay, getEndOfDay } from '@/lib/utils';
import { exportVehiclesToCSV } from '@/lib/export';
import { VehicleRecord } from '@/types';

export default function ReportesPage() {
  const [vehicles, setVehicles] = useState<VehicleRecord[]>([]);
  const [filteredVehicles, setFilteredVehicles] = useState<VehicleRecord[]>([]);
  const [fechaDesde, setFechaDesde] = useState('');
  const [fechaHasta, setFechaHasta] = useState('');
  const [categoriaFiltro, setCategoriaFiltro] = useState('todas');

  // Estadísticas
  const [totalIngresos, setTotalIngresos] = useState(0);
  const [totalVehiculos, setTotalVehiculos] = useState(0);
  const [ingresosPorCategoria, setIngresosPorCategoria] = useState({
    carro: 0,
    moto: 0,
    bicicleta: 0,
    otro: 0,
  });

  useEffect(() => {
    cargarDatos();
    establecerFechasDefecto();
  }, []);

  useEffect(() => {
    aplicarFiltros();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vehicles, fechaDesde, fechaHasta, categoriaFiltro]);

  const establecerFechasDefecto = () => {
    const hoy = new Date();
    const primerDiaMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1);

    setFechaDesde(primerDiaMes.toISOString().split('T')[0]);
    setFechaHasta(hoy.toISOString().split('T')[0]);
  };

  const cargarDatos = () => {
    const allVehicles = getVehicles();
    setVehicles(allVehicles);
  };

  const aplicarFiltros = () => {
    let filtered = vehicles.filter(v => v.pagado && v.tarifa && v.tarifa > 0);

    // Filtro por fecha
    if (fechaDesde && fechaHasta) {
      const startDate = getStartOfDay(new Date(fechaDesde));
      const endDate = getEndOfDay(new Date(fechaHasta));

      filtered = filtered.filter(v => {
        const fecha = new Date(v.fechaSalida || v.fechaEntrada);
        return fecha >= startDate && fecha <= endDate;
      });
    }

    // Filtro por categoría
    if (categoriaFiltro !== 'todas') {
      filtered = filtered.filter(v => v.categoria === categoriaFiltro);
    }

    setFilteredVehicles(filtered);
    calcularEstadisticas(filtered);
  };

  const calcularEstadisticas = (vehiculos: VehicleRecord[]) => {
    const total = vehiculos.reduce((sum, v) => sum + (v.tarifa || 0), 0);
    setTotalIngresos(total);
    setTotalVehiculos(vehiculos.length);

    const porCategoria = {
      carro: vehiculos.filter(v => v.categoria === 'carro').reduce((sum, v) => sum + (v.tarifa || 0), 0),
      moto: vehiculos.filter(v => v.categoria === 'moto').reduce((sum, v) => sum + (v.tarifa || 0), 0),
      bicicleta: vehiculos.filter(v => v.categoria === 'bicicleta').reduce((sum, v) => sum + (v.tarifa || 0), 0),
      otro: vehiculos.filter(v => v.categoria === 'otro').reduce((sum, v) => sum + (v.tarifa || 0), 0),
    };

    setIngresosPorCategoria(porCategoria);
  };

  const exportarReporte = () => {
    exportVehiclesToCSV(filteredVehicles, {
      filename: `reporte_${fechaDesde}_${fechaHasta}.csv`,
    });
  };

  return (
    <div>
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Reportes Financieros</h1>
          <p className="text-gray-600 mt-1">Análisis detallado de ingresos</p>
        </div>
        <Button onClick={exportarReporte} variant="success">
          Exportar a CSV
        </Button>
      </div>

      {/* Filtros */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              label="Fecha Desde"
              type="date"
              value={fechaDesde}
              onChange={(e) => setFechaDesde(e.target.value)}
            />

            <Input
              label="Fecha Hasta"
              type="date"
              value={fechaHasta}
              onChange={(e) => setFechaHasta(e.target.value)}
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Categoría
              </label>
              <select
                className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={categoriaFiltro}
                onChange={(e) => setCategoriaFiltro(e.target.value)}
              >
                <option value="todas">Todas</option>
                <option value="carro">Carros</option>
                <option value="moto">Motos</option>
                <option value="bicicleta">Bicicletas</option>
                <option value="otro">Otros</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-gray-600 mb-1">Total Ingresos</p>
            <p className="text-2xl font-bold text-green-600">{formatCurrency(totalIngresos)}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-gray-600 mb-1">Vehículos Cobrados</p>
            <p className="text-2xl font-bold text-blue-600">{totalVehiculos}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-gray-600 mb-1">Promedio por Vehículo</p>
            <p className="text-2xl font-bold text-purple-600">
              {formatCurrency(totalVehiculos > 0 ? totalIngresos / totalVehiculos : 0)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-gray-600 mb-1">Categoría Top</p>
            <p className="text-2xl font-bold text-orange-600">
              {Object.entries(ingresosPorCategoria).reduce((a, b) => (b[1] > a[1] ? b : a))[0]}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Desglose por categoría */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Ingresos por Categoría</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {Object.entries(ingresosPorCategoria).map(([categoria, total]) => {
              const cantidad = filteredVehicles.filter(v => v.categoria === categoria).length;
              const porcentaje = totalIngresos > 0 ? (total / totalIngresos * 100).toFixed(1) : 0;

              return (
                <div key={categoria} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-medium">{getCategoryLabel(categoria)}</span>
                      <Badge variant="default">{cantidad} vehículos</Badge>
                    </div>
                    <div className="mt-2 bg-gray-200 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-blue-600 h-full"
                        style={{ width: `${porcentaje}%` }}
                      />
                    </div>
                  </div>
                  <div className="text-right ml-4">
                    <p className="text-lg font-bold text-gray-900">{formatCurrency(total)}</p>
                    <p className="text-xs text-gray-500">{porcentaje}%</p>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Tabla de vehículos */}
      <Card>
        <CardHeader>
          <CardTitle>Detalle de Vehículos Cobrados ({filteredVehicles.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {filteredVehicles.length === 0 ? (
            <p className="text-center text-gray-500 py-8">
              No hay vehículos cobrados en el rango seleccionado
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left p-3 font-medium text-gray-900">Vehículo</th>
                    <th className="text-left p-3 font-medium text-gray-900">Categoría</th>
                    <th className="text-left p-3 font-medium text-gray-900">Entrada</th>
                    <th className="text-left p-3 font-medium text-gray-900">Salida</th>
                    <th className="text-right p-3 font-medium text-gray-900">Tarifa</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {filteredVehicles.slice(0, 50).map((vehiculo) => (
                    <tr key={vehiculo.id} className="hover:bg-gray-50">
                      <td className="p-3 font-medium">{vehiculo.placa || vehiculo.descripcion}</td>
                      <td className="p-3">
                        <Badge variant="default">{getCategoryLabel(vehiculo.categoria)}</Badge>
                      </td>
                      <td className="p-3 text-gray-600">{formatDateTime(vehiculo.fechaEntrada)}</td>
                      <td className="p-3 text-gray-600">
                        {vehiculo.fechaSalida ? formatDateTime(vehiculo.fechaSalida) : '-'}
                      </td>
                      <td className="p-3 text-right font-semibold text-green-600">
                        {formatCurrency(vehiculo.tarifa || 0)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredVehicles.length > 50 && (
                <p className="text-center text-sm text-gray-500 mt-4">
                  Mostrando 50 de {filteredVehicles.length} resultados. Exporta el reporte completo en CSV.
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
