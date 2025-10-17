import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

// ==========================================
// UTILIDAD PARA CLASES DE TAILWIND
// ==========================================
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ==========================================
// FORMATO DE MONEDA (PESOS COLOMBIANOS)
// ==========================================
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

// ==========================================
// FORMATO DE FECHA Y HORA
// ==========================================
export function formatDate(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('es-CO', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
}

export function formatTime(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleTimeString('es-CO', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatDateTime(date: string | Date): string {
  return `${formatDate(date)} ${formatTime(date)}`;
}

// ==========================================
// GENERACIÓN DE IDs ÚNICOS
// ==========================================
export function generateId(prefix: string = ''): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 9);
  return prefix ? `${prefix}_${timestamp}${random}` : `${timestamp}${random}`;
}

// ==========================================
// GENERACIÓN DE TICKET ID
// ==========================================
export function generateTicketId(): string {
  const date = new Date();
  const year = date.getFullYear().toString().slice(-2);
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `T${year}${month}${day}-${random}`;
}

// ==========================================
// CÁLCULO DE DIFERENCIA EN MINUTOS
// ==========================================
export function getMinutesDifference(startDate: string | Date, endDate: string | Date): number {
  const start = typeof startDate === 'string' ? new Date(startDate) : startDate;
  const end = typeof endDate === 'string' ? new Date(endDate) : endDate;
  const diff = end.getTime() - start.getTime();
  return Math.floor(diff / (1000 * 60));
}

// ==========================================
// VALIDACIÓN DE PLACA COLOMBIANA
// ==========================================
export function isValidPlaca(placa: string): boolean {
  // Formatos válidos: ABC123, ABC12D
  const regex = /^[A-Z]{3}\d{2}[A-Z\d]$/;
  return regex.test(placa.toUpperCase());
}

// ==========================================
// NORMALIZAR PLACA
// ==========================================
export function normalizePlaca(placa: string): string {
  return placa.toUpperCase().replace(/\s+/g, '');
}

// ==========================================
// FECHA ACTUAL EN ISO STRING
// ==========================================
export function getCurrentISOString(): string {
  return new Date().toISOString();
}

// ==========================================
// FECHA DE INICIO DEL DÍA
// ==========================================
export function getStartOfDay(date?: Date): Date {
  const d = new Date(date || new Date());
  d.setHours(0, 0, 0, 0);
  return d;
}

// ==========================================
// FECHA DE FIN DEL DÍA
// ==========================================
export function getEndOfDay(date?: Date): Date {
  const d = new Date(date || new Date());
  d.setHours(23, 59, 59, 999);
  return d;
}

// ==========================================
// FECHA DE INICIO DEL MES
// ==========================================
export function getStartOfMonth(date?: Date): Date {
  const d = date || new Date();
  return new Date(d.getFullYear(), d.getMonth(), 1, 0, 0, 0, 0);
}

// ==========================================
// FECHA DE FIN DEL MES
// ==========================================
export function getEndOfMonth(date?: Date): Date {
  const d = date || new Date();
  return new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999);
}

// ==========================================
// VERIFICAR SI UNA FECHA ESTÁ EN RANGO
// ==========================================
export function isDateInRange(date: string | Date, start: string | Date, end: string | Date): boolean {
  const d = typeof date === 'string' ? new Date(date) : date;
  const s = typeof start === 'string' ? new Date(start) : start;
  const e = typeof end === 'string' ? new Date(end) : end;
  return d >= s && d <= e;
}

// ==========================================
// CAPITALIZAR PRIMERA LETRA
// ==========================================
export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

// ==========================================
// OBTENER NOMBRE DE CATEGORÍA AMIGABLE
// ==========================================
export function getCategoryLabel(category: string): string {
  const labels: Record<string, string> = {
    carro: 'Carro',
    moto: 'Moto',
    bicicleta: 'Bicicleta',
    otro: 'Otro',
  };
  return labels[category] || category;
}

// ==========================================
// OBTENER COLOR DE CATEGORÍA
// ==========================================
export function getCategoryColor(category: string): string {
  const colors: Record<string, string> = {
    carro: 'bg-blue-100 text-blue-800',
    moto: 'bg-green-100 text-green-800',
    bicicleta: 'bg-yellow-100 text-yellow-800',
    otro: 'bg-gray-100 text-gray-800',
  };
  return colors[category] || colors.otro;
}

// ==========================================
// SLEEP FUNCTION (PARA DEMOS)
// ==========================================
export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}
