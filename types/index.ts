// ==========================================
// TIPOS PRINCIPALES DE LA APLICACIÓN
// ==========================================

export type UserRole = 'admin' | 'empleado';

export type VehicleCategory = 'carro' | 'moto' | 'bicicleta' | 'otro';

// ==========================================
// USUARIO
// ==========================================
export interface User {
  id: string;
  nombre: string;
  email: string;
  password: string;
  rol: UserRole;
  activo: boolean;
  createdAt: string;
}

// ==========================================
// VEHÍCULO / REGISTRO
// ==========================================
export interface VehicleRecord {
  id: string;
  placa?: string; // Opcional para bicicletas
  descripcion?: string; // Para bicicletas (marca/modelo)
  categoria: VehicleCategory;
  fechaEntrada: string; // ISO string
  fechaSalida?: string; // ISO string
  esMensualidad: boolean;
  mensualidadId?: string;
  empleadoEntrada: string; // User ID
  empleadoSalida?: string; // User ID
  tarifa?: number;
  pagado: boolean;
  ticketId: string;
  activo: boolean; // True si el vehículo está en el parqueadero
}

// ==========================================
// MENSUALIDAD
// ==========================================
export interface MonthlySubscription {
  id: string;
  placa?: string;
  descripcion?: string;
  categoria: VehicleCategory;
  cliente: string;
  telefono: string;
  email?: string;
  fechaInicio: string; // ISO string
  fechaFin: string; // ISO string
  precio: number;
  entradasSalidas: EntradaSalida[];
  activa: boolean;
  createdBy: string; // User ID
  createdAt: string;
}

export interface EntradaSalida {
  id: string;
  entrada: string; // ISO string
  salida?: string; // ISO string
  empleadoEntrada: string; // User ID
  empleadoSalida?: string; // User ID
}

// ==========================================
// TARIFA
// ==========================================
export interface Tarifa {
  id: string;
  categoria: VehicleCategory;
  precioPorFraccion: number; // Precio en COP
  minutosPorFraccion: number; // Ejemplo: 30 minutos
  activa: boolean;
  createdAt: string;
  updatedAt: string;
}

// ==========================================
// TURNO
// ==========================================
export interface Turno {
  id: string;
  empleadoId: string;
  empleadoNombre: string;
  fechaInicio: string; // ISO string
  fechaFin?: string; // ISO string
  vehiculosAtendidos: string[]; // Array de VehicleRecord IDs
  totalRecaudado: number;
  cerrado: boolean;
  desglosePorCategoria: {
    carro: { cantidad: number; total: number };
    moto: { cantidad: number; total: number };
    bicicleta: { cantidad: number; total: number };
    otro: { cantidad: number; total: number };
  };
}

// ==========================================
// CONFIGURACIÓN GLOBAL
// ==========================================
export interface AppConfig {
  fraccionMinutos: number; // Fracción configurable en minutos (ej: 15, 30, 60)
  nombreParqueadero: string;
  direccion: string;
  telefono: string;
  nit?: string;
}

// ==========================================
// TICKET
// ==========================================
export interface Ticket {
  ticketId: string;
  vehicleRecordId: string;
  placa?: string;
  descripcion?: string;
  categoria: VehicleCategory;
  fechaEntrada: string;
  empleado: string;
  parqueadero: {
    nombre: string;
    direccion: string;
    telefono: string;
  };
}

// ==========================================
// TIPOS PARA REPORTES
// ==========================================
export interface ReporteIngresos {
  totalIngresos: number;
  vehiculosAtendidos: number;
  vehiculosEnParqueadero: number;
  ingresosPorCategoria: {
    carro: number;
    moto: number;
    bicicleta: number;
    otro: number;
  };
  ingresosPorDia: {
    fecha: string;
    total: number;
  }[];
}

export interface ReporteVehiculosParqueadero {
  vehiculos: VehicleRecord[];
  totalVehiculos: number;
  porCategoria: {
    carro: number;
    moto: number;
    bicicleta: number;
    otro: number;
  };
}

// ==========================================
// TIPOS PARA FORMULARIOS
// ==========================================
export interface VehicleEntryForm {
  placa?: string;
  descripcion?: string;
  categoria: VehicleCategory;
}

export interface VehicleExitForm {
  placa?: string;
  descripcion?: string;
}

export interface MensualidadForm {
  placa?: string;
  descripcion?: string;
  categoria: VehicleCategory;
  cliente: string;
  telefono: string;
  email?: string;
  fechaInicio: string;
  fechaFin: string;
  precio: number;
}

export interface TarifaForm {
  categoria: VehicleCategory;
  precioPorFraccion: number;
  minutosPorFraccion: number;
}

// ==========================================
// TIPOS PARA FILTROS
// ==========================================
export interface DateRangeFilter {
  desde: string; // ISO string
  hasta: string; // ISO string
}

export interface VehicleFilter extends Partial<DateRangeFilter> {
  categoria?: VehicleCategory;
  pagado?: boolean;
  activo?: boolean;
}

// ==========================================
// TIPOS PARA LOCAL STORAGE
// ==========================================
export interface LocalStorageData {
  users: User[];
  vehicles: VehicleRecord[];
  mensualidades: MonthlySubscription[];
  tarifas: Tarifa[];
  turnos: Turno[];
  config: AppConfig;
  currentUser: User | null;
  currentTurno: Turno | null;
}

// ==========================================
// TIPOS PARA ESTADÍSTICAS
// ==========================================
export interface DashboardStats {
  vehiculosHoy: number;
  ingresosHoy: number;
  vehiculosEnParqueadero: number;
  mensualidadesActivas: number;
  ingresosMes: number;
  vehiculosMes: number;
}
