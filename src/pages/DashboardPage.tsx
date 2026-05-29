import { BarChart3, MapPinned, MessageCircleWarning, Route, Truck } from 'lucide-react';
import ComplaintsDoughnutChart from '../charts/ComplaintsDoughnutChart';
import TotalsBarChart from '../charts/TotalsBarChart';
import { ErrorState, StatusBadge } from '../components/Status';
import { useDashboardSummary, useQuejas, useRutas, useVehiculos } from '../api/queries';

function statTone(label: string) {
  if (label === 'Pendientes') return 'amber';
  if (label === 'Resueltas') return 'green';
  if (label === 'En proceso') return 'sky';
  return 'slate';
}

export default function DashboardPage() {
  const dashboard = useDashboardSummary();
  const rutas = useRutas();
  const vehiculos = useVehiculos();
  const quejas = useQuejas();

  const stats = dashboard.data;

  return (
    <div className="page-stack">
      <section className="section-heading">
        <p className="eyebrow">Administracion</p>
        <h2>Dashboard</h2>
        <span>Indicadores reales consultados desde el backend de EcoRuta.</span>
      </section>

      {dashboard.error && <ErrorState message={(dashboard.error as Error).message} />}

      <section className="metric-grid">
        <div className="metric">
          <Route size={22} />
          <span>Rutas</span>
          <strong>{stats?.rutas ?? 0}</strong>
        </div>
        <div className="metric">
          <MapPinned size={22} />
          <span>Barrios</span>
          <strong>{stats?.barrios ?? 0}</strong>
        </div>
        <div className="metric">
          <Truck size={22} />
          <span>Vehiculos</span>
          <strong>{stats?.vehiculos ?? 0}</strong>
        </div>
        <div className="metric">
          <MessageCircleWarning size={22} />
          <span>Quejas</span>
          <strong>{stats?.quejas ?? 0}</strong>
        </div>
      </section>

      {stats && (
        <section className="chart-grid">
          <div className="panel">
            <div className="panel-header">
              <div>
                <h3>Registros por modulo</h3>
                <span>Rutas, barrios, vehiculos y quejas.</span>
              </div>
              <BarChart3 size={22} />
            </div>
            <div className="chart-box">
              <TotalsBarChart stats={stats} />
            </div>
          </div>

          <div className="panel">
            <div className="panel-header">
              <div>
                <h3>Estado de quejas</h3>
                <span>Distribucion administrativa de solicitudes.</span>
              </div>
            </div>
            <div className="chart-box">
              <ComplaintsDoughnutChart stats={stats} />
            </div>
          </div>
        </section>
      )}

      <section className="two-column">
        <div className="panel">
          <div className="panel-header">
            <div>
              <h3>Rutas recientes</h3>
              <span>Ultimos recorridos registrados.</span>
            </div>
          </div>
          <div className="list-stack">
            {(rutas.data ?? []).slice(0, 5).map((ruta) => (
              <div className="list-row" key={ruta.id}>
                <div>
                  <strong>
                    {ruta.origen} a {ruta.destino}
                  </strong>
                  <span>{ruta.barrios?.length ?? 0} barrios asociados</span>
                </div>
                <StatusBadge tone={ruta.estado === 'Activa' ? 'green' : 'slate'}>{ruta.estado}</StatusBadge>
              </div>
            ))}
          </div>
        </div>

        <div className="panel">
          <div className="panel-header">
            <div>
              <h3>Solicitudes recientes</h3>
              <span>Quejas que requieren seguimiento.</span>
            </div>
          </div>
          <div className="list-stack">
            {(quejas.data ?? []).slice(0, 5).map((queja) => (
              <div className="list-row" key={queja.id}>
                <div>
                  <strong>{queja.titulo}</strong>
                  <span>{queja.codigoSeguimiento}</span>
                </div>
                <StatusBadge tone={statTone(queja.estado)}>{queja.estado}</StatusBadge>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="panel-header">
          <div>
            <h3>Asignacion de vehiculos</h3>
            <span>Vehiculos con su ruta actual.</span>
          </div>
        </div>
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
              {(vehiculos.data ?? []).slice(0, 6).map((vehiculo) => (
                <tr key={vehiculo.id}>
                  <td>{vehiculo.placa}</td>
                  <td>{vehiculo.tipo}</td>
                  <td>{vehiculo.conductor}</td>
                  <td>{vehiculo.ruta ? `${vehiculo.ruta.origen} - ${vehiculo.ruta.destino}` : 'Sin ruta'}</td>
                  <td>
                    <StatusBadge tone={vehiculo.estado === 'Disponible' ? 'green' : 'amber'}>
                      {vehiculo.estado}
                    </StatusBadge>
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
