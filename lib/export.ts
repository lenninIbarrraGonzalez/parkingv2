import { VehicleRecord, Turno, MonthlySubscription } from '@/types';
import { formatCurrency, formatDateTime, getCategoryLabel } from './utils';

// ==========================================
// TIPOS
// ==========================================
export interface ExportOptions {
  filename?: string;
  includeHeaders?: boolean;
}

// ==========================================
// CONVERTIR A CSV
// ==========================================
function convertToCSV(data: string[][]): string {
  return data
    .map(row =>
      row
        .map(cell => {
          // Escapar comillas dobles y envolver en comillas si contiene comas o saltos de línea
          const cellStr = String(cell);
          if (cellStr.includes(',') || cellStr.includes('"') || cellStr.includes('\n')) {
            return `"${cellStr.replace(/"/g, '""')}"`;
          }
          return cellStr;
        })
        .join(',')
    )
    .join('\n');
}

// ==========================================
// DESCARGAR CSV
// ==========================================
function downloadCSV(csvContent: string, filename: string): void {
  // Agregar BOM para que Excel reconozca UTF-8
  const BOM = '\uFEFF';
  const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');

  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}

// ==========================================
// EXPORTAR VEHÍCULOS
// ==========================================
export function exportVehiclesToCSV(
  vehicles: VehicleRecord[],
  options: ExportOptions = {}
): void {
  const { filename = 'vehiculos.csv', includeHeaders = true } = options;

  const headers = [
    'Fecha Entrada',
    'Fecha Salida',
    'Placa/Descripción',
    'Categoría',
    'Tarifa',
    'Pagado',
    'Mensualidad',
    'Ticket ID',
    'Empleado Entrada',
    'Empleado Salida',
  ];

  const rows = vehicles.map(vehicle => [
    formatDateTime(vehicle.fechaEntrada),
    vehicle.fechaSalida ? formatDateTime(vehicle.fechaSalida) : 'En parqueadero',
    vehicle.placa || vehicle.descripcion || 'N/A',
    getCategoryLabel(vehicle.categoria),
    vehicle.tarifa ? formatCurrency(vehicle.tarifa) : '$0',
    vehicle.pagado ? 'Sí' : 'No',
    vehicle.esMensualidad ? 'Sí' : 'No',
    vehicle.ticketId,
    vehicle.empleadoEntrada,
    vehicle.empleadoSalida || 'N/A',
  ]);

  const data = includeHeaders ? [headers, ...rows] : rows;
  const csvContent = convertToCSV(data);

  downloadCSV(csvContent, filename);
}

// ==========================================
// EXPORTAR TURNOS
// ==========================================
export function exportTurnosToCSV(
  turnos: Turno[],
  options: ExportOptions = {}
): void {
  const { filename = 'turnos.csv', includeHeaders = true } = options;

  const headers = [
    'Empleado',
    'Fecha Inicio',
    'Fecha Fin',
    'Total Recaudado',
    'Vehículos Atendidos',
    'Carros (Cant)',
    'Carros (Total)',
    'Motos (Cant)',
    'Motos (Total)',
    'Bicicletas (Cant)',
    'Bicicletas (Total)',
    'Otros (Cant)',
    'Otros (Total)',
    'Estado',
  ];

  const rows = turnos.map(turno => [
    turno.empleadoNombre,
    formatDateTime(turno.fechaInicio),
    turno.fechaFin ? formatDateTime(turno.fechaFin) : 'En curso',
    formatCurrency(turno.totalRecaudado),
    turno.vehiculosAtendidos.length.toString(),
    turno.desglosePorCategoria.carro.cantidad.toString(),
    formatCurrency(turno.desglosePorCategoria.carro.total),
    turno.desglosePorCategoria.moto.cantidad.toString(),
    formatCurrency(turno.desglosePorCategoria.moto.total),
    turno.desglosePorCategoria.bicicleta.cantidad.toString(),
    formatCurrency(turno.desglosePorCategoria.bicicleta.total),
    turno.desglosePorCategoria.otro.cantidad.toString(),
    formatCurrency(turno.desglosePorCategoria.otro.total),
    turno.cerrado ? 'Cerrado' : 'Activo',
  ]);

  const data = includeHeaders ? [headers, ...rows] : rows;
  const csvContent = convertToCSV(data);

  downloadCSV(csvContent, filename);
}

// ==========================================
// EXPORTAR MENSUALIDADES
// ==========================================
export function exportMensualidadesToCSV(
  mensualidades: MonthlySubscription[],
  options: ExportOptions = {}
): void {
  const { filename = 'mensualidades.csv', includeHeaders = true } = options;

  const headers = [
    'Cliente',
    'Teléfono',
    'Email',
    'Placa/Descripción',
    'Categoría',
    'Fecha Inicio',
    'Fecha Fin',
    'Precio',
    'Entradas/Salidas',
    'Estado',
  ];

  const rows = mensualidades.map(mensualidad => [
    mensualidad.cliente,
    mensualidad.telefono,
    mensualidad.email || 'N/A',
    mensualidad.placa || mensualidad.descripcion || 'N/A',
    getCategoryLabel(mensualidad.categoria),
    formatDateTime(mensualidad.fechaInicio),
    formatDateTime(mensualidad.fechaFin),
    formatCurrency(mensualidad.precio),
    mensualidad.entradasSalidas.length.toString(),
    mensualidad.activa ? 'Activa' : 'Inactiva',
  ]);

  const data = includeHeaders ? [headers, ...rows] : rows;
  const csvContent = convertToCSV(data);

  downloadCSV(csvContent, filename);
}

// ==========================================
// EXPORTAR RESUMEN DE INGRESOS
// ==========================================
export interface IncomeReportRow {
  fecha: string;
  categoria: string;
  cantidad: number;
  total: number;
}

export function exportIncomeReportToCSV(
  data: IncomeReportRow[],
  options: ExportOptions = {}
): void {
  const { filename = 'reporte_ingresos.csv', includeHeaders = true } = options;

  const headers = ['Fecha', 'Categoría', 'Cantidad', 'Total'];

  const rows = data.map(row => [
    row.fecha,
    getCategoryLabel(row.categoria),
    row.cantidad.toString(),
    formatCurrency(row.total),
  ]);

  const csvData = includeHeaders ? [headers, ...rows] : rows;
  const csvContent = convertToCSV(csvData);

  downloadCSV(csvContent, filename);
}

// ==========================================
// EXPORTAR DATOS GENÉRICOS
// ==========================================
export function exportGenericToCSV(
  headers: string[],
  rows: string[][],
  filename: string = 'export.csv'
): void {
  const data = [headers, ...rows];
  const csvContent = convertToCSV(data);
  downloadCSV(csvContent, filename);
}
