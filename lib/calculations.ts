import { Tarifa } from '@/types';
import { getMinutesDifference } from './utils';

// ==========================================
// CÁLCULO DE FRACCIONES
// ==========================================
/**
 * Calcula el número de fracciones basado en los minutos transcurridos
 * @param minutes - Minutos transcurridos
 * @param fractionMinutes - Minutos por fracción (ej: 30)
 * @returns Número de fracciones (redondeado hacia arriba)
 */
export function calculateFractions(minutes: number, fractionMinutes: number): number {
  if (minutes <= 0) return 0;
  if (fractionMinutes <= 0) return 0;
  return Math.ceil(minutes / fractionMinutes);
}

// ==========================================
// CÁLCULO DE TARIFA TOTAL
// ==========================================
/**
 * Calcula la tarifa total a cobrar por un vehículo
 * @param startDate - Fecha/hora de entrada
 * @param endDate - Fecha/hora de salida
 * @param tarifa - Objeto de tarifa con precio y minutos por fracción
 * @returns Monto total a cobrar
 */
export function calculateTotalRate(
  startDate: string | Date,
  endDate: string | Date,
  tarifa: Tarifa
): number {
  const minutes = getMinutesDifference(startDate, endDate);
  const fractions = calculateFractions(minutes, tarifa.minutosPorFraccion);
  return fractions * tarifa.precioPorFraccion;
}

// ==========================================
// INFORMACIÓN DE COBRO
// ==========================================
export interface ChargeInfo {
  minutosTranscurridos: number;
  fracciones: number;
  minutosPorFraccion: number;
  precioPorFraccion: number;
  totalCobrar: number;
  horasTranscurridas: string; // Formato: "2h 30m"
}

/**
 * Obtiene información detallada del cobro
 */
export function getChargeInfo(
  startDate: string | Date,
  endDate: string | Date,
  tarifa: Tarifa
): ChargeInfo {
  const minutes = getMinutesDifference(startDate, endDate);
  const fractions = calculateFractions(minutes, tarifa.minutosPorFraccion);
  const total = fractions * tarifa.precioPorFraccion;

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  const horasTranscurridas = hours > 0
    ? `${hours}h ${remainingMinutes}m`
    : `${remainingMinutes}m`;

  return {
    minutosTranscurridos: minutes,
    fracciones: fractions,
    minutosPorFraccion: tarifa.minutosPorFraccion,
    precioPorFraccion: tarifa.precioPorFraccion,
    totalCobrar: total,
    horasTranscurridas,
  };
}

// ==========================================
// VALIDAR SI UNA MENSUALIDAD ESTÁ ACTIVA
// ==========================================
/**
 * Verifica si una mensualidad está activa en una fecha específica
 */
export function isMonthlySubscriptionActive(
  startDate: string,
  endDate: string,
  checkDate?: string
): boolean {
  const check = checkDate ? new Date(checkDate) : new Date();
  const start = new Date(startDate);
  const end = new Date(endDate);

  return check >= start && check <= end;
}

// ==========================================
// CALCULAR TOTAL DE INGRESOS
// ==========================================
/**
 * Suma el total de ingresos de un array de montos
 */
export function calculateTotalIncome(amounts: number[]): number {
  return amounts.reduce((sum, amount) => sum + amount, 0);
}

// ==========================================
// AGRUPAR INGRESOS POR CATEGORÍA
// ==========================================
export interface IncomeByCategory {
  carro: number;
  moto: number;
  bicicleta: number;
  otro: number;
}

/**
 * Agrupa ingresos por categoría de vehículo
 */
export function groupIncomeByCategory(
  vehicles: Array<{ categoria: string; tarifa: number }>
): IncomeByCategory {
  return vehicles.reduce(
    (acc, vehicle) => {
      const category = vehicle.categoria as keyof IncomeByCategory;
      acc[category] = (acc[category] || 0) + vehicle.tarifa;
      return acc;
    },
    {
      carro: 0,
      moto: 0,
      bicicleta: 0,
      otro: 0,
    }
  );
}

// ==========================================
// CONTAR VEHÍCULOS POR CATEGORÍA
// ==========================================
export function countVehiclesByCategory(
  vehicles: Array<{ categoria: string }>
): IncomeByCategory {
  return vehicles.reduce(
    (acc, vehicle) => {
      const category = vehicle.categoria as keyof IncomeByCategory;
      acc[category] = (acc[category] || 0) + 1;
      return acc;
    },
    {
      carro: 0,
      moto: 0,
      bicicleta: 0,
      otro: 0,
    }
  );
}
