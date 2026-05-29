import { useState, type FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, Trash2, Truck } from 'lucide-react';
import { ecorutaApi, type VehiculoDto } from '../api/ecoruta';
import { queryKeys, useRutas, useVehiculos } from '../api/queries';
import type { Vehiculo } from '../api/types';
import { ErrorState, StatusBadge } from '../components/Status';

const initialVehicle: VehiculoDto = {
  placa: '',
  tipo: '',
  conductor: '',
  capacidad: '',
  estado: 'Disponible',
  rutaId: undefined,
};

const vehicleStatuses = ['Disponible', 'En ruta', 'En mantenimiento', 'Fuera de servicio'];
const vehicleTypes = ['Compactador', 'Camion', 'Volqueta', 'Moto carro', 'Otro'];

function routeName(vehiculo: Vehiculo) {
  return vehiculo.ruta ? `${vehiculo.ruta.origen} - ${vehiculo.ruta.destino}` : 'Sin ruta asignada';
}

export default function AdminVehiclesPage() {
  const queryClient = useQueryClient();
  const vehiculos = useVehiculos();
  const rutas = useRutas();
  const [form, setForm] = useState<VehiculoDto>(initialVehicle);
  const [editingId, setEditingId] = useState<number | null>(null);

  function refresh() {
    queryClient.invalidateQueries({ queryKey: queryKeys.vehiculos });
    queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
  }

  const saveVehicle = useMutation({
    mutationFn: (dto: VehiculoDto) =>
      editingId ? ecorutaApi.updateVehiculo(editingId, dto) : ecorutaApi.createVehiculo(dto),
    onSuccess: () => {
      setForm(initialVehicle);
      setEditingId(null);
      refresh();
    },
  });

  const deleteVehicle = useMutation({
    mutationFn: ecorutaApi.deleteVehiculo,
    onSuccess: refresh,
  });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    saveVehicle.mutate({
      placa: form.placa.trim().toUpperCase(),
      tipo: form.tipo,
      conductor: form.conductor.trim(),
      capacidad: form.capacidad?.trim() || undefined,
      estado: form.estado,
      rutaId: form.rutaId ? Number(form.rutaId) : undefined,
    });
  }

  function edit(vehiculo: Vehiculo) {
    setEditingId(vehiculo.id);
    setForm({
      placa: vehiculo.placa,
      tipo: vehiculo.tipo,
      conductor: vehiculo.conductor,
      capacidad: vehiculo.capacidad ?? '',
      estado: vehiculo.estado,
      rutaId: vehiculo.rutaId ?? undefined,
    });
  }

  return (
    <div className="page-stack">
      <section className="section-heading">
        <p className="eyebrow">Administracion</p>
        <h2>Vehiculos</h2>
        <span>Control de placas, conductores, estado y asignacion a rutas.</span>
      </section>

      {vehiculos.error && <ErrorState message={(vehiculos.error as Error).message} />}

      <section className="two-column">
        <form className="panel form-grid" onSubmit={submit}>
          <div className="panel-header">
            <div>
              <h3>{editingId ? 'Editar vehiculo' : 'Nuevo vehiculo'}</h3>
              <span>La placa debe ser unica.</span>
            </div>
            <Truck size={22} />
          </div>

          {saveVehicle.error && <div className="form-error">{(saveVehicle.error as Error).message}</div>}

          <label>
            Placa
            <input
              required
              value={form.placa}
              onChange={(event) => setForm({ ...form, placa: event.target.value })}
              placeholder="ABC123"
            />
          </label>
          <label>
            Tipo
            <select value={form.tipo} required onChange={(event) => setForm({ ...form, tipo: event.target.value })}>
              <option value="">Selecciona tipo</option>
              {vehicleTypes.map((tipo) => (
                <option value={tipo} key={tipo}>
                  {tipo}
                </option>
              ))}
            </select>
          </label>
          <label>
            Conductor
            <input
              required
              value={form.conductor}
              onChange={(event) => setForm({ ...form, conductor: event.target.value })}
            />
          </label>
          <label>
            Capacidad
            <input
              value={form.capacidad}
              onChange={(event) => setForm({ ...form, capacidad: event.target.value })}
              placeholder="Ej. 8 toneladas"
            />
          </label>
          <label>
            Estado
            <select value={form.estado} onChange={(event) => setForm({ ...form, estado: event.target.value })}>
              {vehicleStatuses.map((status) => (
                <option value={status} key={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>
          <label>
            Ruta
            <select
              value={form.rutaId ?? ''}
              onChange={(event) =>
                setForm({ ...form, rutaId: event.target.value ? Number(event.target.value) : undefined })
              }
            >
              <option value="">Sin ruta</option>
              {(rutas.data ?? []).map((ruta) => (
                <option value={ruta.id} key={ruta.id}>
                  {ruta.origen} - {ruta.destino}
                </option>
              ))}
            </select>
          </label>
          <button className="primary-action wide" type="submit" disabled={saveVehicle.isPending}>
            <Plus size={18} />
            {editingId ? 'Guardar vehiculo' : 'Crear vehiculo'}
          </button>
        </form>

        <div className="panel">
          <div className="panel-header">
            <div>
              <h3>Resumen</h3>
              <span>Estado actual de la flota.</span>
            </div>
          </div>
          <div className="fleet-summary">
            {vehicleStatuses.map((status) => {
              const total = (vehiculos.data ?? []).filter((vehiculo) => vehiculo.estado === status).length;
              return (
                <div key={status}>
                  <span>{status}</span>
                  <strong>{total}</strong>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="panel-header">
          <div>
            <h3>Flota registrada</h3>
            <span>{vehiculos.data?.length ?? 0} vehiculos en el backend.</span>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Placa</th>
                <th>Tipo</th>
                <th>Conductor</th>
                <th>Capacidad</th>
                <th>Ruta</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {(vehiculos.data ?? []).map((vehiculo) => (
                <tr key={vehiculo.id}>
                  <td>{vehiculo.placa}</td>
                  <td>{vehiculo.tipo}</td>
                  <td>{vehiculo.conductor}</td>
                  <td>{vehiculo.capacidad || 'Sin dato'}</td>
                  <td>{routeName(vehiculo)}</td>
                  <td>
                    <StatusBadge tone={vehiculo.estado === 'Disponible' ? 'green' : 'amber'}>
                      {vehiculo.estado}
                    </StatusBadge>
                  </td>
                  <td>
                    <div className="row-actions">
                      <button className="icon-button" type="button" title="Editar" onClick={() => edit(vehiculo)}>
                        <Pencil size={16} />
                      </button>
                      <button
                        className="icon-button danger"
                        type="button"
                        title="Eliminar"
                        onClick={() => {
                          if (window.confirm('Eliminar este vehiculo?')) deleteVehicle.mutate(vehiculo.id);
                        }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
