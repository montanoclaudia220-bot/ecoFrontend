import { useMemo, useState, type FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import { BusFront, Clock, MessageSquareText, Search, Truck } from 'lucide-react';
import { ecorutaApi, type QuejaDto } from '../api/ecoruta';
import { useRutas, useVehiculos } from '../api/queries';
import type { Queja } from '../api/types';
import { EmptyState, ErrorState, StatusBadge } from '../components/Status';

const initialQueja: QuejaDto = {
  nombre: '',
  correo: '',
  telefono: '',
  titulo: '',
  descripcion: '',
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat('es-CO', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

function estadoTone(estado: string) {
  const normalized = estado.toLowerCase();
  if (normalized.includes('resuelta') || normalized.includes('activa')) return 'green';
  if (normalized.includes('proceso')) return 'sky';
  if (normalized.includes('pendiente')) return 'amber';
  if (normalized.includes('inactiva') || normalized.includes('fuera')) return 'rose';
  return 'slate';
}

export default function PublicPortal() {
  const rutasQuery = useRutas();
  const vehiculosQuery = useVehiculos();
  const [search, setSearch] = useState('');
  const [queja, setQueja] = useState(initialQueja);
  const [codigo, setCodigo] = useState('');
  const [tracking, setTracking] = useState<Queja | null>(null);
  const [createdCode, setCreatedCode] = useState<string | null>(null);

  const filteredRoutes = useMemo(() => {
    const term = search.trim().toLowerCase();
    const rutas = rutasQuery.data ?? [];
    if (!term) return rutas;

    return rutas.filter((ruta) => {
      const barrios = ruta.barrios?.map((barrio) => barrio.nombre).join(' ') ?? '';
      return `${ruta.origen} ${ruta.destino} ${ruta.estado} ${barrios}`
        .toLowerCase()
        .includes(term);
    });
  }, [rutasQuery.data, search]);

  const createQueja = useMutation({
    mutationFn: ecorutaApi.createQueja,
    onSuccess: (data) => {
      setCreatedCode(data.codigoSeguimiento);
      setQueja(initialQueja);
    },
  });

  const trackQueja = useMutation({
    mutationFn: ecorutaApi.quejaSeguimiento,
    onSuccess: (data) => setTracking(data),
  });

  function updateQueja(field: keyof QuejaDto, value: string) {
    setQueja((current) => ({ ...current, [field]: value }));
  }

  function handleComplaintSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCreatedCode(null);

    createQueja.mutate({
      nombre: queja.nombre.trim(),
      correo: queja.correo?.trim() || undefined,
      telefono: queja.telefono?.trim() || undefined,
      titulo: queja.titulo.trim(),
      descripcion: queja.descripcion.trim(),
    });
  }

  function handleTracking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTracking(null);
    trackQueja.mutate(codigo.trim());
  }

  return (
    <div className="page-stack">
      <section className="public-summary">
        <div className="section-heading">
          <p className="eyebrow">Consulta ciudadana</p>
          <h2>Rutas, horarios y reportes del servicio</h2>
          <span>Informacion publica del backend EcoRuta sin iniciar sesion.</span>
        </div>
        <div className="quick-stats">
          <div>
            <BusFront size={22} />
            <strong>{rutasQuery.data?.length ?? 0}</strong>
            <span>Rutas registradas</span>
          </div>
          <div>
            <Truck size={22} />
            <strong>{vehiculosQuery.data?.length ?? 0}</strong>
            <span>Vehiculos disponibles</span>
          </div>
          <div>
            <Clock size={22} />
            <strong>
              {(rutasQuery.data ?? []).reduce(
                (total, ruta) => total + (ruta.horarios?.length ?? 0),
                0,
              )}
            </strong>
            <span>Horarios publicados</span>
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="panel-header">
          <div>
            <h3>Consulta de recorridos</h3>
            <span>Busca por origen, destino, estado o barrio.</span>
          </div>
          <label className="search-box">
            <Search size={18} />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Ej. centro, norte, barrio..."
            />
          </label>
        </div>

        {rutasQuery.isLoading && <EmptyState title="Cargando rutas" body="Consultando el backend..." />}
        {rutasQuery.error && <ErrorState message={(rutasQuery.error as Error).message} />}

        <div className="route-grid">
          {filteredRoutes.map((ruta) => (
            <article className="route-card" key={ruta.id}>
              <div className="route-card-header">
                <div>
                  <span>Ruta #{ruta.id}</span>
                  <h4>
                    {ruta.origen} a {ruta.destino}
                  </h4>
                </div>
                <StatusBadge tone={estadoTone(ruta.estado)}>{ruta.estado}</StatusBadge>
              </div>

              <div className="chip-row">
                {(ruta.barrios ?? []).length > 0 ? (
                  ruta.barrios?.map((barrio) => <span key={barrio.id}>{barrio.nombre}</span>)
                ) : (
                  <span>Sin barrios asociados</span>
                )}
              </div>

              <div className="schedule-list">
                {(ruta.horarios ?? []).length > 0 ? (
                  ruta.horarios?.map((horario) => (
                    <div key={horario.id}>
                      <Clock size={16} />
                      <span>{horario.dia}</span>
                      <strong>{horario.hora}</strong>
                    </div>
                  ))
                ) : (
                  <small>Sin horarios publicados.</small>
                )}
              </div>
            </article>
          ))}
        </div>

        {!rutasQuery.isLoading && filteredRoutes.length === 0 && (
          <EmptyState title="Sin coincidencias" body="Prueba con otro barrio, origen o destino." />
        )}
      </section>

      <section className="panel">
        <div className="panel-header">
          <div>
            <h3>Vehiculos de recoleccion</h3>
            <span>Listado publico de vehiculos asignados o disponibles.</span>
          </div>
        </div>

        {vehiculosQuery.error && <ErrorState message={(vehiculosQuery.error as Error).message} />}
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Placa</th>
                <th>Tipo</th>
                <th>Conductor</th>
                <th>Ruta</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {(vehiculosQuery.data ?? []).map((vehiculo) => (
                <tr key={vehiculo.id}>
                  <td>{vehiculo.placa}</td>
                  <td>{vehiculo.tipo}</td>
                  <td>{vehiculo.conductor}</td>
                  <td>{vehiculo.ruta ? `${vehiculo.ruta.origen} - ${vehiculo.ruta.destino}` : 'Sin ruta'}</td>
                  <td>
                    <StatusBadge tone={estadoTone(vehiculo.estado)}>{vehiculo.estado}</StatusBadge>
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
              <h3>Registrar queja o reclamo</h3>
              <span>El sistema genera un codigo de seguimiento automaticamente.</span>
            </div>
            <MessageSquareText size={22} />
          </div>

          {createdCode && (
            <div className="success-state">
              Solicitud creada. Codigo de seguimiento: <strong>{createdCode}</strong>
            </div>
          )}
          {createQueja.error && <div className="form-error">{(createQueja.error as Error).message}</div>}

          <form className="form-grid" onSubmit={handleComplaintSubmit}>
            <label>
              Nombre
              <input
                required
                value={queja.nombre}
                onChange={(event) => updateQueja('nombre', event.target.value)}
              />
            </label>
            <label>
              Correo
              <input
                type="email"
                value={queja.correo}
                onChange={(event) => updateQueja('correo', event.target.value)}
              />
            </label>
            <label>
              Telefono
              <input
                value={queja.telefono}
                onChange={(event) => updateQueja('telefono', event.target.value)}
              />
            </label>
            <label>
              Titulo
              <input
                required
                value={queja.titulo}
                onChange={(event) => updateQueja('titulo', event.target.value)}
              />
            </label>
            <label className="full-field">
              Descripcion
              <textarea
                required
                rows={4}
                value={queja.descripcion}
                onChange={(event) => updateQueja('descripcion', event.target.value)}
              />
            </label>
            <button className="primary-action wide" type="submit" disabled={createQueja.isPending}>
              {createQueja.isPending ? 'Enviando...' : 'Enviar queja'}
            </button>
          </form>
        </div>

        <div className="panel">
          <div className="panel-header">
            <div>
              <h3>Seguimiento</h3>
              <span>Consulta el estado de tu queja con el codigo generado.</span>
            </div>
          </div>

          <form className="inline-form" onSubmit={handleTracking}>
            <input
              value={codigo}
              onChange={(event) => setCodigo(event.target.value)}
              placeholder="ECO-..."
              required
            />
            <button className="secondary-action" type="submit" disabled={trackQueja.isPending}>
              Consultar
            </button>
          </form>

          {trackQueja.error && <div className="form-error">{(trackQueja.error as Error).message}</div>}

          {tracking && (
            <article className="tracking-result">
              <div>
                <span>{tracking.codigoSeguimiento}</span>
                <h4>{tracking.titulo}</h4>
              </div>
              <StatusBadge tone={estadoTone(tracking.estado)}>{tracking.estado}</StatusBadge>
              <p>{tracking.descripcion}</p>
              <small>Creada: {formatDate(tracking.createdAt)}</small>
              <div className="response-list">
                {(tracking.respuestas ?? []).length > 0 ? (
                  tracking.respuestas?.map((respuesta) => (
                    <div key={respuesta.id}>
                      <strong>Respuesta</strong>
                      <span>{respuesta.mensaje}</span>
                    </div>
                  ))
                ) : (
                  <small>Aun no hay respuestas registradas.</small>
                )}
              </div>
            </article>
          )}
        </div>
      </section>
    </div>
  );
}
