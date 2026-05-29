import { useState, type FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Clock, MapPinned, Pencil, Plus, Trash2 } from 'lucide-react';
import { ecorutaApi, type BarrioDto, type HorarioDto, type RutaDto } from '../api/ecoruta';
import { queryKeys, useBarrios, useHorarios, useRutas } from '../api/queries';
import type { Barrio, Horario, Ruta } from '../api/types';
import { ErrorState, StatusBadge } from '../components/Status';

const routeInitial: RutaDto = {
  origen: '',
  destino: '',
  estado: 'Activa',
};

const barrioInitial: BarrioDto = {
  nombre: '',
  rutaId: 0,
};

const horarioInitial: HorarioDto = {
  dia: 'Lunes',
  hora: '',
  rutaId: 0,
};

const days = ['Lunes', 'Martes', 'Miercoles', 'Jueves', 'Viernes', 'Sabado', 'Domingo'];
const routeStatuses = ['Activa', 'Inactiva', 'En mantenimiento'];

function routeLabel(ruta?: Ruta) {
  return ruta ? `${ruta.origen} - ${ruta.destino}` : 'Sin ruta';
}

export default function AdminRoutesPage() {
  const queryClient = useQueryClient();
  const rutas = useRutas();
  const barrios = useBarrios();
  const horarios = useHorarios();

  const [rutaForm, setRutaForm] = useState(routeInitial);
  const [barrioForm, setBarrioForm] = useState(barrioInitial);
  const [horarioForm, setHorarioForm] = useState(horarioInitial);
  const [editingRuta, setEditingRuta] = useState<number | null>(null);
  const [editingBarrio, setEditingBarrio] = useState<number | null>(null);
  const [editingHorario, setEditingHorario] = useState<number | null>(null);

  function refreshRoutes() {
    queryClient.invalidateQueries({ queryKey: queryKeys.rutas });
    queryClient.invalidateQueries({ queryKey: queryKeys.barrios });
    queryClient.invalidateQueries({ queryKey: queryKeys.horarios });
    queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
  }

  const saveRuta = useMutation({
    mutationFn: (dto: RutaDto) =>
      editingRuta ? ecorutaApi.updateRuta(editingRuta, dto) : ecorutaApi.createRuta(dto),
    onSuccess: () => {
      setRutaForm(routeInitial);
      setEditingRuta(null);
      refreshRoutes();
    },
  });

  const deleteRuta = useMutation({
    mutationFn: ecorutaApi.deleteRuta,
    onSuccess: refreshRoutes,
  });

  const saveBarrio = useMutation({
    mutationFn: (dto: BarrioDto) =>
      editingBarrio ? ecorutaApi.updateBarrio(editingBarrio, dto) : ecorutaApi.createBarrio(dto),
    onSuccess: () => {
      setBarrioForm(barrioInitial);
      setEditingBarrio(null);
      refreshRoutes();
    },
  });

  const deleteBarrio = useMutation({
    mutationFn: ecorutaApi.deleteBarrio,
    onSuccess: refreshRoutes,
  });

  const saveHorario = useMutation({
    mutationFn: (dto: HorarioDto) =>
      editingHorario
        ? ecorutaApi.updateHorario(editingHorario, dto)
        : ecorutaApi.createHorario(dto),
    onSuccess: () => {
      setHorarioForm(horarioInitial);
      setEditingHorario(null);
      refreshRoutes();
    },
  });

  const deleteHorario = useMutation({
    mutationFn: ecorutaApi.deleteHorario,
    onSuccess: refreshRoutes,
  });

  function submitRuta(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    saveRuta.mutate({
      origen: rutaForm.origen.trim(),
      destino: rutaForm.destino.trim(),
      estado: rutaForm.estado,
    });
  }

  function submitBarrio(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    saveBarrio.mutate({
      nombre: barrioForm.nombre.trim(),
      rutaId: Number(barrioForm.rutaId),
    });
  }

  function submitHorario(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    saveHorario.mutate({
      dia: horarioForm.dia,
      hora: horarioForm.hora,
      rutaId: Number(horarioForm.rutaId),
    });
  }

  function editRuta(ruta: Ruta) {
    setEditingRuta(ruta.id);
    setRutaForm({
      origen: ruta.origen,
      destino: ruta.destino,
      estado: ruta.estado,
    });
  }

  function editBarrio(barrio: Barrio) {
    setEditingBarrio(barrio.id);
    setBarrioForm({
      nombre: barrio.nombre,
      rutaId: barrio.rutaId,
    });
  }

  function editHorario(horario: Horario) {
    setEditingHorario(horario.id);
    setHorarioForm({
      dia: horario.dia,
      hora: horario.hora,
      rutaId: horario.rutaId,
    });
  }

  return (
    <div className="page-stack">
      <section className="section-heading">
        <p className="eyebrow">Administracion</p>
        <h2>Rutas, barrios y horarios</h2>
        <span>CRUD conectado a los controladores de rutas, barrios y horarios.</span>
      </section>

      {(rutas.error || barrios.error || horarios.error) && (
        <ErrorState
          message={
            ((rutas.error || barrios.error || horarios.error) as Error | null)?.message ??
            'Error consultando datos.'
          }
        />
      )}

      <section className="three-column">
        <form className="panel form-grid" onSubmit={submitRuta}>
          <div className="panel-header">
            <div>
              <h3>{editingRuta ? 'Editar ruta' : 'Nueva ruta'}</h3>
              <span>Origen, destino y estado operativo.</span>
            </div>
            <MapPinned size={22} />
          </div>
          {saveRuta.error && <div className="form-error">{(saveRuta.error as Error).message}</div>}
          <label>
            Origen
            <input
              required
              value={rutaForm.origen}
              onChange={(event) => setRutaForm({ ...rutaForm, origen: event.target.value })}
            />
          </label>
          <label>
            Destino
            <input
              required
              value={rutaForm.destino}
              onChange={(event) => setRutaForm({ ...rutaForm, destino: event.target.value })}
            />
          </label>
          <label>
            Estado
            <select
              value={rutaForm.estado}
              onChange={(event) => setRutaForm({ ...rutaForm, estado: event.target.value })}
            >
              {routeStatuses.map((status) => (
                <option value={status} key={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>
          <button className="primary-action wide" type="submit" disabled={saveRuta.isPending}>
            <Plus size={18} />
            {editingRuta ? 'Guardar ruta' : 'Crear ruta'}
          </button>
        </form>

        <form className="panel form-grid" onSubmit={submitBarrio}>
          <div className="panel-header">
            <div>
              <h3>{editingBarrio ? 'Editar barrio' : 'Nuevo barrio'}</h3>
              <span>Relaciona cada barrio con una ruta.</span>
            </div>
          </div>
          {saveBarrio.error && <div className="form-error">{(saveBarrio.error as Error).message}</div>}
          <label>
            Nombre
            <input
              required
              value={barrioForm.nombre}
              onChange={(event) => setBarrioForm({ ...barrioForm, nombre: event.target.value })}
            />
          </label>
          <label>
            Ruta
            <select
              required
              value={barrioForm.rutaId || ''}
              onChange={(event) =>
                setBarrioForm({ ...barrioForm, rutaId: Number(event.target.value) })
              }
            >
              <option value="">Selecciona una ruta</option>
              {(rutas.data ?? []).map((ruta) => (
                <option value={ruta.id} key={ruta.id}>
                  {routeLabel(ruta)}
                </option>
              ))}
            </select>
          </label>
          <button className="primary-action wide" type="submit" disabled={saveBarrio.isPending}>
            <Plus size={18} />
            {editingBarrio ? 'Guardar barrio' : 'Crear barrio'}
          </button>
        </form>

        <form className="panel form-grid" onSubmit={submitHorario}>
          <div className="panel-header">
            <div>
              <h3>{editingHorario ? 'Editar horario' : 'Nuevo horario'}</h3>
              <span>Dia y hora por ruta.</span>
            </div>
            <Clock size={22} />
          </div>
          {saveHorario.error && <div className="form-error">{(saveHorario.error as Error).message}</div>}
          <label>
            Dia
            <select
              value={horarioForm.dia}
              onChange={(event) => setHorarioForm({ ...horarioForm, dia: event.target.value })}
            >
              {days.map((day) => (
                <option value={day} key={day}>
                  {day}
                </option>
              ))}
            </select>
          </label>
          <label>
            Hora
            <input
              required
              type="time"
              value={horarioForm.hora}
              onChange={(event) => setHorarioForm({ ...horarioForm, hora: event.target.value })}
            />
          </label>
          <label>
            Ruta
            <select
              required
              value={horarioForm.rutaId || ''}
              onChange={(event) =>
                setHorarioForm({ ...horarioForm, rutaId: Number(event.target.value) })
              }
            >
              <option value="">Selecciona una ruta</option>
              {(rutas.data ?? []).map((ruta) => (
                <option value={ruta.id} key={ruta.id}>
                  {routeLabel(ruta)}
                </option>
              ))}
            </select>
          </label>
          <button className="primary-action wide" type="submit" disabled={saveHorario.isPending}>
            <Plus size={18} />
            {editingHorario ? 'Guardar horario' : 'Crear horario'}
          </button>
        </form>
      </section>

      <section className="panel">
        <div className="panel-header">
          <div>
            <h3>Rutas registradas</h3>
            <span>{rutas.data?.length ?? 0} rutas en el sistema.</span>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Origen</th>
                <th>Destino</th>
                <th>Barrios</th>
                <th>Horarios</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {(rutas.data ?? []).map((ruta) => (
                <tr key={ruta.id}>
                  <td>{ruta.origen}</td>
                  <td>{ruta.destino}</td>
                  <td>{ruta.barrios?.length ?? 0}</td>
                  <td>{ruta.horarios?.length ?? 0}</td>
                  <td>
                    <StatusBadge tone={ruta.estado === 'Activa' ? 'green' : 'slate'}>
                      {ruta.estado}
                    </StatusBadge>
                  </td>
                  <td>
                    <div className="row-actions">
                      <button className="icon-button" type="button" title="Editar" onClick={() => editRuta(ruta)}>
                        <Pencil size={16} />
                      </button>
                      <button
                        className="icon-button danger"
                        type="button"
                        title="Eliminar"
                        onClick={() => {
                          if (window.confirm('Eliminar esta ruta?')) deleteRuta.mutate(ruta.id);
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

      <section className="two-column">
        <div className="panel">
          <div className="panel-header">
            <div>
              <h3>Barrios</h3>
              <span>Relacion barrio-ruta.</span>
            </div>
          </div>
          <div className="table-wrap compact">
            <table>
              <thead>
                <tr>
                  <th>Barrio</th>
                  <th>Ruta</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {(barrios.data ?? []).map((barrio) => (
                  <tr key={barrio.id}>
                    <td>{barrio.nombre}</td>
                    <td>{routeLabel(barrio.ruta)}</td>
                    <td>
                      <div className="row-actions">
                        <button className="icon-button" type="button" title="Editar" onClick={() => editBarrio(barrio)}>
                          <Pencil size={16} />
                        </button>
                        <button
                          className="icon-button danger"
                          type="button"
                          title="Eliminar"
                          onClick={() => deleteBarrio.mutate(barrio.id)}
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
        </div>

        <div className="panel">
          <div className="panel-header">
            <div>
              <h3>Horarios</h3>
              <span>Programacion por ruta.</span>
            </div>
          </div>
          <div className="table-wrap compact">
            <table>
              <thead>
                <tr>
                  <th>Dia</th>
                  <th>Hora</th>
                  <th>Ruta</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {(horarios.data ?? []).map((horario) => (
                  <tr key={horario.id}>
                    <td>{horario.dia}</td>
                    <td>{horario.hora}</td>
                    <td>{routeLabel(horario.ruta)}</td>
                    <td>
                      <div className="row-actions">
                        <button className="icon-button" type="button" title="Editar" onClick={() => editHorario(horario)}>
                          <Pencil size={16} />
                        </button>
                        <button
                          className="icon-button danger"
                          type="button"
                          title="Eliminar"
                          onClick={() => deleteHorario.mutate(horario.id)}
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
        </div>
      </section>
    </div>
  );
}
