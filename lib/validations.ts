import { VehicleCategory } from '@/types';
import { isValidPlaca } from './utils';

// ==========================================
// TIPOS DE ERRORES DE VALIDACIÓN
// ==========================================
export interface ValidationError {
  field: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
}

// ==========================================
// VALIDACIÓN DE PLACA
// ==========================================
export function validatePlaca(placa: string | undefined, categoria: VehicleCategory): ValidationResult {
  const errors: ValidationError[] = [];

  // Las bicicletas no requieren placa
  if (categoria === 'bicicleta') {
    return { valid: true, errors: [] };
  }

  // Para otras categorías, la placa es obligatoria
  if (!placa || placa.trim() === '') {
    errors.push({
      field: 'placa',
      message: 'La placa es obligatoria',
    });
    return { valid: false, errors };
  }

  // Validar formato de placa
  if (!isValidPlaca(placa)) {
    errors.push({
      field: 'placa',
      message: 'Formato de placa inválido. Use el formato ABC123 o ABC12D',
    });
  }

  return { valid: errors.length === 0, errors };
}

// ==========================================
// VALIDACIÓN DE DESCRIPCIÓN
// ==========================================
export function validateDescripcion(descripcion: string | undefined, categoria: VehicleCategory): ValidationResult {
  const errors: ValidationError[] = [];

  // Las bicicletas requieren descripción en lugar de placa
  if (categoria === 'bicicleta') {
    if (!descripcion || descripcion.trim() === '') {
      errors.push({
        field: 'descripcion',
        message: 'La descripción es obligatoria para bicicletas',
      });
    } else if (descripcion.trim().length < 3) {
      errors.push({
        field: 'descripcion',
        message: 'La descripción debe tener al menos 3 caracteres',
      });
    }
  }

  return { valid: errors.length === 0, errors };
}

// ==========================================
// VALIDACIÓN DE ENTRADA DE VEHÍCULO
// ==========================================
export function validateVehicleEntry(data: {
  placa?: string;
  descripcion?: string;
  categoria: VehicleCategory;
}): ValidationResult {
  const errors: ValidationError[] = [];

  // Validar categoría
  if (!data.categoria) {
    errors.push({
      field: 'categoria',
      message: 'La categoría es obligatoria',
    });
  }

  // Validar placa o descripción según categoría
  const placaValidation = validatePlaca(data.placa, data.categoria);
  const descripcionValidation = validateDescripcion(data.descripcion, data.categoria);

  errors.push(...placaValidation.errors);
  errors.push(...descripcionValidation.errors);

  return { valid: errors.length === 0, errors };
}

// ==========================================
// VALIDACIÓN DE MENSUALIDAD
// ==========================================
export function validateMensualidad(data: {
  placa?: string;
  descripcion?: string;
  categoria: VehicleCategory;
  cliente: string;
  telefono: string;
  email?: string;
  fechaInicio: string;
  fechaFin: string;
  precio: number;
}): ValidationResult {
  const errors: ValidationError[] = [];

  // Validar placa o descripción
  const placaValidation = validatePlaca(data.placa, data.categoria);
  const descripcionValidation = validateDescripcion(data.descripcion, data.categoria);
  errors.push(...placaValidation.errors);
  errors.push(...descripcionValidation.errors);

  // Validar cliente
  if (!data.cliente || data.cliente.trim() === '') {
    errors.push({
      field: 'cliente',
      message: 'El nombre del cliente es obligatorio',
    });
  } else if (data.cliente.trim().length < 3) {
    errors.push({
      field: 'cliente',
      message: 'El nombre del cliente debe tener al menos 3 caracteres',
    });
  }

  // Validar teléfono
  if (!data.telefono || data.telefono.trim() === '') {
    errors.push({
      field: 'telefono',
      message: 'El teléfono es obligatorio',
    });
  } else if (!/^\d{7,10}$/.test(data.telefono.replace(/\s+/g, ''))) {
    errors.push({
      field: 'telefono',
      message: 'El teléfono debe tener entre 7 y 10 dígitos',
    });
  }

  // Validar fechas
  if (!data.fechaInicio) {
    errors.push({
      field: 'fechaInicio',
      message: 'La fecha de inicio es obligatoria',
    });
  }

  if (!data.fechaFin) {
    errors.push({
      field: 'fechaFin',
      message: 'La fecha de fin es obligatoria',
    });
  }

  if (data.fechaInicio && data.fechaFin) {
    const inicio = new Date(data.fechaInicio);
    const fin = new Date(data.fechaFin);

    if (fin <= inicio) {
      errors.push({
        field: 'fechaFin',
        message: 'La fecha de fin debe ser posterior a la fecha de inicio',
      });
    }
  }

  // Validar precio
  if (!data.precio || data.precio <= 0) {
    errors.push({
      field: 'precio',
      message: 'El precio debe ser mayor a 0',
    });
  }

  return { valid: errors.length === 0, errors };
}

// ==========================================
// VALIDACIÓN DE TARIFA
// ==========================================
export function validateTarifa(data: {
  categoria: VehicleCategory;
  precioPorFraccion: number;
  minutosPorFraccion: number;
}): ValidationResult {
  const errors: ValidationError[] = [];

  // Validar categoría
  if (!data.categoria) {
    errors.push({
      field: 'categoria',
      message: 'La categoría es obligatoria',
    });
  }

  // Validar precio
  if (!data.precioPorFraccion || data.precioPorFraccion <= 0) {
    errors.push({
      field: 'precioPorFraccion',
      message: 'El precio por fracción debe ser mayor a 0',
    });
  }

  // Validar minutos
  if (!data.minutosPorFraccion || data.minutosPorFraccion <= 0) {
    errors.push({
      field: 'minutosPorFraccion',
      message: 'Los minutos por fracción deben ser mayores a 0',
    });
  }

  return { valid: errors.length === 0, errors };
}

// ==========================================
// VALIDACIÓN DE USUARIO
// ==========================================
export function validateUser(data: {
  nombre: string;
  email: string;
  password: string;
  rol: string;
}): ValidationResult {
  const errors: ValidationError[] = [];

  // Validar nombre
  if (!data.nombre || data.nombre.trim() === '') {
    errors.push({
      field: 'nombre',
      message: 'El nombre es obligatorio',
    });
  } else if (data.nombre.trim().length < 3) {
    errors.push({
      field: 'nombre',
      message: 'El nombre debe tener al menos 3 caracteres',
    });
  }

  // Validar email
  if (!data.email || data.email.trim() === '') {
    errors.push({
      field: 'email',
      message: 'El email es obligatorio',
    });
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.push({
      field: 'email',
      message: 'El email no es válido',
    });
  }

  // Validar password
  if (!data.password || data.password.trim() === '') {
    errors.push({
      field: 'password',
      message: 'La contraseña es obligatoria',
    });
  } else if (data.password.length < 6) {
    errors.push({
      field: 'password',
      message: 'La contraseña debe tener al menos 6 caracteres',
    });
  }

  // Validar rol
  if (!data.rol || (data.rol !== 'admin' && data.rol !== 'empleado')) {
    errors.push({
      field: 'rol',
      message: 'El rol debe ser admin o empleado',
    });
  }

  return { valid: errors.length === 0, errors };
}

// ==========================================
// VALIDACIÓN DE LOGIN
// ==========================================
export function validateLogin(data: {
  email: string;
  password: string;
}): ValidationResult {
  const errors: ValidationError[] = [];

  // Validar email
  if (!data.email || data.email.trim() === '') {
    errors.push({
      field: 'email',
      message: 'El email es obligatorio',
    });
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.push({
      field: 'email',
      message: 'El email no es válido',
    });
  }

  // Validar password
  if (!data.password || data.password.trim() === '') {
    errors.push({
      field: 'password',
      message: 'La contraseña es obligatoria',
    });
  }

  return { valid: errors.length === 0, errors };
}

// ==========================================
// VALIDACIÓN DE RANGO DE FECHAS
// ==========================================
export function validateDateRange(desde: string, hasta: string): ValidationResult {
  const errors: ValidationError[] = [];

  if (!desde) {
    errors.push({
      field: 'desde',
      message: 'La fecha desde es obligatoria',
    });
  }

  if (!hasta) {
    errors.push({
      field: 'hasta',
      message: 'La fecha hasta es obligatoria',
    });
  }

  if (desde && hasta) {
    const start = new Date(desde);
    const end = new Date(hasta);

    if (end < start) {
      errors.push({
        field: 'hasta',
        message: 'La fecha hasta debe ser posterior a la fecha desde',
      });
    }
  }

  return { valid: errors.length === 0, errors };
}

// ==========================================
// OBTENER PRIMER ERROR
// ==========================================
export function getFirstError(result: ValidationResult): string | null {
  return result.errors.length > 0 ? result.errors[0].message : null;
}

// ==========================================
// OBTENER ERRORES POR CAMPO
// ==========================================
export function getErrorsByField(result: ValidationResult): Record<string, string[]> {
  const errorsByField: Record<string, string[]> = {};

  result.errors.forEach(error => {
    if (!errorsByField[error.field]) {
      errorsByField[error.field] = [];
    }
    errorsByField[error.field].push(error.message);
  });

  return errorsByField;
}
