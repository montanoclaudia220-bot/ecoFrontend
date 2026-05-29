import { http } from './http';
import type {
  Barrio,
  DashboardStats,
  Horario,
  Queja,
  Respuesta,
  Ruta,
  Vehiculo,
} from './types';

export type RutaDto = {
  origen: string;
  destino: string;
  estado?: string;
};

export type HorarioDto = {
  dia: string;
  hora: string;
  rutaId: number;
};

export type BarrioDto = {
  nombre: string;
  rutaId: number;
};

export type VehiculoDto = {
  placa: string;
  tipo: string;
  conductor: string;
  capacidad?: string;
  estado?: string;
  rutaId?: number;
};

export type QuejaDto = {
  nombre: string;
  correo?: string;
  telefono?: string;
  titulo: string;
  descripcion: string;
  estado?: string;
};

export type RespuestaDto = {
  mensaje: string;
  quejaId: number;
};

const jsonBody = (data: unknown) => JSON.stringify(data);

export const ecorutaApi = {
  dashboard: () => http<DashboardStats>('/dashboard'),

  rutas: () => http<Ruta[]>('/rutas'),
  createRuta: (dto: RutaDto) =>
    http<Ruta>('/rutas', { method: 'POST', body: jsonBody(dto) }),
  updateRuta: (id: number, dto: Partial<RutaDto>) =>
    http<Ruta>(`/rutas/${id}`, { method: 'PATCH', body: jsonBody(dto) }),
  deleteRuta: (id: number) => http<Ruta>(`/rutas/${id}`, { method: 'DELETE' }),

  horarios: () => http<Horario[]>('/horarios'),
  createHorario: (dto: HorarioDto) =>
    http<Horario>('/horarios', { method: 'POST', body: jsonBody(dto) }),
  updateHorario: (id: number, dto: Partial<HorarioDto>) =>
    http<Horario>(`/horarios/${id}`, { method: 'PATCH', body: jsonBody(dto) }),
  deleteHorario: (id: number) =>
    http<Horario>(`/horarios/${id}`, { method: 'DELETE' }),

  barrios: () => http<Barrio[]>('/barrios'),
  createBarrio: (dto: BarrioDto) =>
    http<Barrio>('/barrios', { method: 'POST', body: jsonBody(dto) }),
  updateBarrio: (id: number, dto: Partial<BarrioDto>) =>
    http<Barrio>(`/barrios/${id}`, { method: 'PATCH', body: jsonBody(dto) }),
  deleteBarrio: (id: number) =>
    http<Barrio>(`/barrios/${id}`, { method: 'DELETE' }),

  vehiculos: () => http<Vehiculo[]>('/vehiculos'),
  createVehiculo: (dto: VehiculoDto) =>
    http<Vehiculo>('/vehiculos', { method: 'POST', body: jsonBody(dto) }),
  updateVehiculo: (id: number, dto: Partial<VehiculoDto>) =>
    http<Vehiculo>(`/vehiculos/${id}`, {
      method: 'PATCH',
      body: jsonBody(dto),
    }),
  deleteVehiculo: (id: number) =>
    http<Vehiculo>(`/vehiculos/${id}`, { method: 'DELETE' }),

  createQueja: (dto: QuejaDto) =>
    http<Queja>('/quejas', { method: 'POST', body: jsonBody(dto) }),
  quejas: () => http<Queja[]>('/quejas'),
  quejaSeguimiento: (codigo: string) =>
    http<Queja>(`/quejas/seguimiento/${encodeURIComponent(codigo)}`),
  updateQueja: (id: number, dto: Partial<QuejaDto>) =>
    http<Queja>(`/quejas/${id}`, { method: 'PATCH', body: jsonBody(dto) }),
  deleteQueja: (id: number) =>
    http<Queja>(`/quejas/${id}`, { method: 'DELETE' }),

  respuestas: () => http<Respuesta[]>('/respuestas'),
  createRespuesta: (dto: RespuestaDto) =>
    http<Respuesta>('/respuestas', { method: 'POST', body: jsonBody(dto) }),
  updateRespuesta: (id: number, dto: Partial<RespuestaDto>) =>
    http<Respuesta>(`/respuestas/${id}`, {
      method: 'PATCH',
      body: jsonBody(dto),
    }),
  deleteRespuesta: (id: number) =>
    http<Respuesta>(`/respuestas/${id}`, { method: 'DELETE' }),
};
