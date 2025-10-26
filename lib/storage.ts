import {
  User,
  VehicleRecord,
  MonthlySubscription,
  Tarifa,
  Turno,
  AppConfig,
  LocalStorageData,
} from '@/types';

export type { AppConfig };
import { generateId, getCurrentISOString } from './utils';

// ==========================================
// KEYS DE LOCAL STORAGE
// ==========================================
const STORAGE_KEYS = {
  USERS: 'parking_users',
  VEHICLES: 'parking_vehicles',
  MENSUALIDADES: 'parking_mensualidades',
  TARIFAS: 'parking_tarifas',
  TURNOS: 'parking_turnos',
  CONFIG: 'parking_config',
  CURRENT_USER: 'parking_current_user',
  CURRENT_TURNO: 'parking_current_turno',
} as const;

// ==========================================
// CONFIGURACIÓN POR DEFECTO
// ==========================================
const DEFAULT_CONFIG: AppConfig = {
  fraccionMinutos: 30,
  nombreParqueadero: 'Parqueadero ParkingIA',
  direccion: 'Calle 123 #45-67, Bogotá',
  telefono: '(601) 234-5678',
  nit: '900.123.456-7',
};

// ==========================================
// TARIFAS POR DEFECTO
// ==========================================
const DEFAULT_TARIFAS: Tarifa[] = [
  {
    id: generateId('tarifa'),
    categoria: 'carro',
    precioPorFraccion: 3000,
    minutosPorFraccion: 30,
    activa: true,
    createdAt: getCurrentISOString(),
    updatedAt: getCurrentISOString(),
  },
  {
    id: generateId('tarifa'),
    categoria: 'moto',
    precioPorFraccion: 2000,
    minutosPorFraccion: 30,
    activa: true,
    createdAt: getCurrentISOString(),
    updatedAt: getCurrentISOString(),
  },
  {
    id: generateId('tarifa'),
    categoria: 'bicicleta',
    precioPorFraccion: 1000,
    minutosPorFraccion: 30,
    activa: true,
    createdAt: getCurrentISOString(),
    updatedAt: getCurrentISOString(),
  },
  {
    id: generateId('tarifa'),
    categoria: 'otro',
    precioPorFraccion: 2500,
    minutosPorFraccion: 30,
    activa: true,
    createdAt: getCurrentISOString(),
    updatedAt: getCurrentISOString(),
  },
];

// ==========================================
// USUARIOS DEMO
// ==========================================
const DEFAULT_USERS: User[] = [
  {
    id: generateId('user'),
    nombre: 'Administrador',
    email: 'admin@parking.com',
    password: 'admin123',
    rol: 'admin',
    activo: true,
    createdAt: getCurrentISOString(),
  },
  {
    id: generateId('user'),
    nombre: 'Juan Portero',
    email: 'juan@parking.com',
    password: 'empleado123',
    rol: 'empleado',
    activo: true,
    createdAt: getCurrentISOString(),
  },
  {
    id: generateId('user'),
    nombre: 'María García',
    email: 'maria@parking.com',
    password: 'empleado123',
    rol: 'empleado',
    activo: true,
    createdAt: getCurrentISOString(),
  },
];

// ==========================================
// MIGRACIÓN DE DATOS
// ==========================================
interface LegacyUser extends Omit<User, 'rol'> {
  rol: 'admin' | 'empleado' | 'portero';
}

function migratePorteroToEmpleado(): void {
  if (typeof window === 'undefined') return;

  try {
    // Migrar usuarios
    const usersData = localStorage.getItem(STORAGE_KEYS.USERS);
    if (usersData) {
      const users = JSON.parse(usersData) as LegacyUser[];
      const migratedUsers: User[] = users.map((user) => ({
        ...user,
        rol: user.rol === 'portero' ? 'empleado' : user.rol,
      }));
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(migratedUsers));
    }

    // Migrar usuario actual
    const currentUserData = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    if (currentUserData) {
      const currentUser = JSON.parse(currentUserData) as LegacyUser;
      if (currentUser && currentUser.rol === 'portero') {
        const migratedUser: User = {
          ...currentUser,
          rol: 'empleado',
        };
        localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(migratedUser));
      }
    }
  } catch (error) {
    console.error('Error migrando datos:', error);
  }
}

// ==========================================
// INICIALIZAR DATOS
// ==========================================
export function initializeStorage(): void {
  if (typeof window === 'undefined') return;

  // Ejecutar migración de portero a empleado
  migratePorteroToEmpleado();

  // Inicializar usuarios si no existen
  if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(DEFAULT_USERS));
  }

  // Inicializar tarifas si no existen
  if (!localStorage.getItem(STORAGE_KEYS.TARIFAS)) {
    localStorage.setItem(STORAGE_KEYS.TARIFAS, JSON.stringify(DEFAULT_TARIFAS));
  }

  // Inicializar configuración si no existe
  if (!localStorage.getItem(STORAGE_KEYS.CONFIG)) {
    localStorage.setItem(STORAGE_KEYS.CONFIG, JSON.stringify(DEFAULT_CONFIG));
  }

  // Inicializar arrays vacíos si no existen
  if (!localStorage.getItem(STORAGE_KEYS.VEHICLES)) {
    localStorage.setItem(STORAGE_KEYS.VEHICLES, JSON.stringify([]));
  }

  if (!localStorage.getItem(STORAGE_KEYS.MENSUALIDADES)) {
    localStorage.setItem(STORAGE_KEYS.MENSUALIDADES, JSON.stringify([]));
  }

  if (!localStorage.getItem(STORAGE_KEYS.TURNOS)) {
    localStorage.setItem(STORAGE_KEYS.TURNOS, JSON.stringify([]));
  }
}

// ==========================================
// GENERIC STORAGE FUNCTIONS
// ==========================================
function getFromStorage<T>(key: string, defaultValue: T): T {
  if (typeof window === 'undefined') return defaultValue;

  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error(`Error reading from localStorage (${key}):`, error);
    return defaultValue;
  }
}

function saveToStorage<T>(key: string, data: T): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error(`Error saving to localStorage (${key}):`, error);
  }
}

// ==========================================
// USERS
// ==========================================
export function getUsers(): User[] {
  return getFromStorage(STORAGE_KEYS.USERS, DEFAULT_USERS);
}

export function saveUsers(users: User[]): void {
  saveToStorage(STORAGE_KEYS.USERS, users);
}

export function getUserById(id: string): User | undefined {
  const users = getUsers();
  return users.find(user => user.id === id);
}

export function addUser(user: User): void {
  const users = getUsers();
  users.push(user);
  saveUsers(users);
}

export function updateUser(id: string, updates: Partial<User>): void {
  const users = getUsers();
  const index = users.findIndex(u => u.id === id);
  if (index !== -1) {
    users[index] = { ...users[index], ...updates };
    saveUsers(users);
  }
}

export function deleteUser(id: string): void {
  const users = getUsers();
  const index = users.findIndex(u => u.id === id);
  if (index !== -1) {
    users[index] = { ...users[index], activo: false };
    saveUsers(users);
  }
}

// ==========================================
// CURRENT USER
// ==========================================
export function getCurrentUser(): User | null {
  return getFromStorage(STORAGE_KEYS.CURRENT_USER, null);
}

export function saveCurrentUser(user: User | null): void {
  saveToStorage(STORAGE_KEYS.CURRENT_USER, user);
}

// ==========================================
// VEHICLES
// ==========================================
export function getVehicles(): VehicleRecord[] {
  return getFromStorage(STORAGE_KEYS.VEHICLES, []);
}

export function saveVehicles(vehicles: VehicleRecord[]): void {
  saveToStorage(STORAGE_KEYS.VEHICLES, vehicles);
}

export function getVehicleById(id: string): VehicleRecord | undefined {
  const vehicles = getVehicles();
  return vehicles.find(vehicle => vehicle.id === id);
}

export function addVehicle(vehicle: VehicleRecord): void {
  const vehicles = getVehicles();
  vehicles.push(vehicle);
  saveVehicles(vehicles);
}

export function updateVehicle(id: string, updates: Partial<VehicleRecord>): void {
  const vehicles = getVehicles();
  const index = vehicles.findIndex(v => v.id === id);
  if (index !== -1) {
    vehicles[index] = { ...vehicles[index], ...updates };
    saveVehicles(vehicles);
  }
}

// ==========================================
// MENSUALIDADES
// ==========================================
export function getMensualidades(): MonthlySubscription[] {
  return getFromStorage(STORAGE_KEYS.MENSUALIDADES, []);
}

export function saveMensualidades(mensualidades: MonthlySubscription[]): void {
  saveToStorage(STORAGE_KEYS.MENSUALIDADES, mensualidades);
}

export function getMensualidadById(id: string): MonthlySubscription | undefined {
  const mensualidades = getMensualidades();
  return mensualidades.find(m => m.id === id);
}

export function addMensualidad(mensualidad: MonthlySubscription): void {
  const mensualidades = getMensualidades();
  mensualidades.push(mensualidad);
  saveMensualidades(mensualidades);
}

export function updateMensualidad(id: string, updates: Partial<MonthlySubscription>): void {
  const mensualidades = getMensualidades();
  const index = mensualidades.findIndex(m => m.id === id);
  if (index !== -1) {
    mensualidades[index] = { ...mensualidades[index], ...updates };
    saveMensualidades(mensualidades);
  }
}

// ==========================================
// TARIFAS
// ==========================================
export function getTarifas(): Tarifa[] {
  return getFromStorage(STORAGE_KEYS.TARIFAS, DEFAULT_TARIFAS);
}

export function saveTarifas(tarifas: Tarifa[]): void {
  saveToStorage(STORAGE_KEYS.TARIFAS, tarifas);
}

export function getTarifaByCategoria(categoria: string): Tarifa | undefined {
  const tarifas = getTarifas();
  return tarifas.find(t => t.categoria === categoria && t.activa);
}

export function updateTarifa(id: string, updates: Partial<Tarifa>): void {
  const tarifas = getTarifas();
  const index = tarifas.findIndex(t => t.id === id);
  if (index !== -1) {
    tarifas[index] = { ...tarifas[index], ...updates, updatedAt: getCurrentISOString() };
    saveTarifas(tarifas);
  }
}

// ==========================================
// TURNOS
// ==========================================
export function getTurnos(): Turno[] {
  return getFromStorage(STORAGE_KEYS.TURNOS, []);
}

export function saveTurnos(turnos: Turno[]): void {
  saveToStorage(STORAGE_KEYS.TURNOS, turnos);
}

export function getCurrentTurno(): Turno | null {
  return getFromStorage(STORAGE_KEYS.CURRENT_TURNO, null);
}

export function saveCurrentTurno(turno: Turno | null): void {
  saveToStorage(STORAGE_KEYS.CURRENT_TURNO, turno);
}

export function addTurno(turno: Turno): void {
  const turnos = getTurnos();
  turnos.push(turno);
  saveTurnos(turnos);
}

export function updateTurno(id: string, updates: Partial<Turno>): void {
  const turnos = getTurnos();
  const index = turnos.findIndex(t => t.id === id);
  if (index !== -1) {
    turnos[index] = { ...turnos[index], ...updates };
    saveTurnos(turnos);

    // Si el turno actualizado es el turno actual, también actualizar en current_turno
    const currentTurno = getCurrentTurno();
    if (currentTurno && currentTurno.id === id) {
      saveCurrentTurno(turnos[index]);
    }
  }
}

// ==========================================
// CONFIG
// ==========================================
export function getConfig(): AppConfig {
  return getFromStorage(STORAGE_KEYS.CONFIG, DEFAULT_CONFIG);
}

export function saveConfig(config: AppConfig): void {
  saveToStorage(STORAGE_KEYS.CONFIG, config);
}

export function updateConfig(updates: Partial<AppConfig>): void {
  const config = getConfig();
  saveConfig({ ...config, ...updates });
}

// ==========================================
// RESET / CLEAR
// ==========================================
export function clearAllData(): void {
  if (typeof window === 'undefined') return;

  Object.values(STORAGE_KEYS).forEach(key => {
    localStorage.removeItem(key);
  });

  initializeStorage();
}

export function exportAllData(): LocalStorageData {
  return {
    users: getUsers(),
    vehicles: getVehicles(),
    mensualidades: getMensualidades(),
    tarifas: getTarifas(),
    turnos: getTurnos(),
    config: getConfig(),
    currentUser: getCurrentUser(),
    currentTurno: getCurrentTurno(),
  };
}

export function importAllData(data: Partial<LocalStorageData>): void {
  if (data.users) saveUsers(data.users);
  if (data.vehicles) saveVehicles(data.vehicles);
  if (data.mensualidades) saveMensualidades(data.mensualidades);
  if (data.tarifas) saveTarifas(data.tarifas);
  if (data.turnos) saveTurnos(data.turnos);
  if (data.config) saveConfig(data.config);
  if (data.currentUser !== undefined) saveCurrentUser(data.currentUser);
  if (data.currentTurno !== undefined) saveCurrentTurno(data.currentTurno);
}
