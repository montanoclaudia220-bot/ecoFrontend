import { useQuery } from '@tanstack/react-query';
import { ecorutaApi } from './ecoruta';

export const queryKeys = {
  dashboard: ['dashboard'] as const,
  rutas: ['rutas'] as const,
  horarios: ['horarios'] as const,
  barrios: ['barrios'] as const,
  vehiculos: ['vehiculos'] as const,
  quejas: ['quejas'] as const,
  respuestas: ['respuestas'] as const,
};

export function useDashboardSummary(enabled = true) {
  return useQuery({
    queryKey: queryKeys.dashboard,
    queryFn: ecorutaApi.dashboard,
    enabled,
  });
}

export function useRutas() {
  return useQuery({
    queryKey: queryKeys.rutas,
    queryFn: ecorutaApi.rutas,
  });
}

export function useHorarios() {
  return useQuery({
    queryKey: queryKeys.horarios,
    queryFn: ecorutaApi.horarios,
  });
}

export function useBarrios() {
  return useQuery({
    queryKey: queryKeys.barrios,
    queryFn: ecorutaApi.barrios,
  });
}

export function useVehiculos() {
  return useQuery({
    queryKey: queryKeys.vehiculos,
    queryFn: ecorutaApi.vehiculos,
  });
}

export function useQuejas(enabled = true) {
  return useQuery({
    queryKey: queryKeys.quejas,
    queryFn: ecorutaApi.quejas,
    enabled,
  });
}

export function useRespuestas(enabled = true) {
  return useQuery({
    queryKey: queryKeys.respuestas,
    queryFn: ecorutaApi.respuestas,
    enabled,
  });
}
