import { useMemo, useState, type FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { MessageSquareReply, Trash2 } from 'lucide-react';
import { ecorutaApi } from '../api/ecoruta';
import { queryKeys, useQuejas } from '../api/queries';
import type { Queja } from '../api/types';
import { ErrorState, StatusBadge } from '../components/Status';

const complaintStatuses = ['Pendiente', 'En proceso', 'Resuelta'];

function formatDate(value: string) {
  return new Intl.DateTimeFormat('es-CO', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

function statusTone(status: string): 'green' | 'amber' | 'rose' | 'slate' | 'sky' {
  if (status === 'Resuelta') return 'green';
  if (status === 'En proceso') return 'sky';
  if (status === 'Pendiente') return 'amber';
  return 'slate';
}

export default function AdminComplaintsPage() {
  const queryClient = useQueryClient();
  const quejas = useQuejas();
  const [statusFilter, setStatusFilter] = useState('Todas');
  const [responses, setResponses] = useState<Record<number, string>>({});

  function refresh() {
    queryClient.invalidateQueries({ queryKey: queryKeys.quejas });
    queryClient.invalidateQueries({ queryKey: queryKeys.respuestas });
    queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
  }

  const updateStatus = useMutation({
    mutationFn: ({ id, estado }: { id: number; estado: string }) =>
      ecorutaApi.updateQueja(id, { estado }),
    onSuccess: refresh,
  });

  const createResponse = useMutation({
    mutationFn: ({ quejaId, mensaje }: { quejaId: number; mensaje: string }) =>
      ecorutaApi.createRespuesta({ quejaId, mensaje }),

    onSuccess: async (_data, variables) => {
      setResponses((current) => ({
        ...current,
        [variables.quejaId]: '',
      }));

      await queryClient.invalidateQueries({
        queryKey: queryKeys.quejas,
      });
    },
  });

  const deleteComplaint = useMutation({
    mutationFn: ecorutaApi.deleteQueja,
    onSuccess: refresh,
  });

  const filteredComplaints = useMemo(() => {
    const data = quejas.data ?? [];
    if (statusFilter === 'Todas') return data;
    return data.filter((queja) => queja.estado === statusFilter);
  }, [quejas.data, statusFilter]);

  function handleResponse(event: FormEvent<HTMLFormElement>, queja: Queja) {
    event.preventDefault();
    const mensaje = responses[queja.id]?.trim();
    if (!mensaje) return;
    createResponse.mutate({ quejaId: queja.id, mensaje });
  }

  return (
    <div className="page-stack">
      <section className="section-heading">
        <p className="eyebrow">Administracion</p>
        <h2>Quejas y respuestas</h2>
        <span>Gestiona estado, seguimiento y respuestas para los usuarios.</span>
      </section>

      {quejas.error && <ErrorState message={(quejas.error as Error).message} />}

      <section className="panel">
        <div className="panel-header">
          <div>
            <h3>Solicitudes ciudadanas</h3>
            <span>{filteredComplaints.length} registros visibles.</span>
          </div>
          <label className="small-select">
            Estado
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
              <option value="Todas">Todas</option>
              {complaintStatuses.map((status) => (
                <option value={status} key={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="complaint-grid">
          {filteredComplaints.map((queja) => (
            <article className="complaint-card" key={queja.id}>
              <div className="complaint-top">
                <div>
                  <span>{queja.codigoSeguimiento}</span>
                  <h3>{queja.titulo}</h3>
                  <small>
                    {queja.nombre} - {formatDate(queja.createdAt)}
                  </small>
                </div>
                <StatusBadge tone={statusTone(queja.estado)}>{queja.estado}</StatusBadge>
              </div>

              <p>{queja.descripcion}</p>

              <div className="complaint-meta">
                <span>{queja.correo || 'Sin correo'}</span>
                <span>{queja.telefono || 'Sin telefono'}</span>
              </div>

              <div className="inline-form">
                <select
                  value={queja.estado}
                  onChange={(event) =>
                    updateStatus.mutate({
                      id: queja.id,
                      estado: event.target.value,
                    })
                  }
                >
                  {complaintStatuses.map((status) => (
                    <option value={status} key={status}>
                      {status}
                    </option>
                  ))}
                </select>
                <button
                  className="icon-button danger"
                  type="button"
                  title="Eliminar queja"
                  onClick={() => {
                    if (window.confirm('Eliminar esta queja?')) deleteComplaint.mutate(queja.id);
                  }}
                >
                  <Trash2 size={17} />
                </button>
              </div>

              <div className="response-list">
                {(queja.respuestas ?? []).map((respuesta) => (
                  <div key={respuesta.id}>
                    <strong>Respuesta del administrador</strong>
                    <span>{respuesta.mensaje}</span>
                    <small>{formatDate(respuesta.createdAt)}</small>
                  </div>
                ))}
              </div>

              <form className="reply-form" onSubmit={(event) => handleResponse(event, queja)}>
                <textarea
                  rows={3}
                  placeholder="Escribe una respuesta para el ciudadano"
                  value={responses[queja.id] ?? ''}
                  onChange={(event) =>
                    setResponses((current) => ({
                      ...current,
                      [queja.id]: event.target.value,
                    }))
                  }
                />
                <button className="secondary-action" type="submit" disabled={createResponse.isPending}>
                  <MessageSquareReply size={17} />
                  Responder
                </button>
              </form>
            </article>
          ))}
        </div>

        {!quejas.isLoading && filteredComplaints.length === 0 && (
          <div className="empty-state">
            <strong>Sin quejas en este filtro</strong>
            <span>Cuando lleguen solicitudes, apareceran aqui.</span>
          </div>
        )}
      </section>
    </div>
  );
}
