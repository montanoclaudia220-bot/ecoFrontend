export type Ruta = {
  id: number;
  origen: string;
  destino: string;
  estado: string;
  createdAt: string;
  horarios?: Horario[];
  barrios?: Barrio[];
  vehiculos?: Vehiculo[];
};

export type Horario = {
  id: number;
  dia: string;
  hora: string;
  rutaId: number;
  ruta?: Ruta;
};

export type Barrio = {
  id: number;
  nombre: string;
  rutaId: number;
  ruta?: Ruta;
};

export type Vehiculo = {
  id: number;
  placa: string;
  tipo: string;
  conductor: string;
  capacidad?: string | null;
  estado: string;
  createdAt: string;
  rutaId?: number | null;
  ruta?: Ruta | null;
};

export type Queja = {
  id: number;
  nombre: string;
  correo?: string | null;
  telefono?: string | null;
  titulo: string;
  descripcion: string;
  estado: string;
  codigoSeguimiento: string;
  createdAt: string;
  respuestas?: Respuesta[];
};

export type Respuesta = {
  id: number;
  mensaje: string;
  createdAt: string;
  quejaId: number;
  queja?: Queja;
};

export type DashboardStats = {
  rutas: number;
  barrios: number;
  vehiculos: number;
  quejas: number;
  pendientes: number;
  resueltas: number;
  enProceso: number;
};

export type AuthUser = {
  id?: number;
  nombre: string;
  correo: string;
  rol: string;
};
