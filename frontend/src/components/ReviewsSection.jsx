import React from 'react';
import { Plus, Star, Pencil, Trash2 } from 'lucide-react';

export default function ReviewsSection({
  reviews = [],
  user,
  onAddReview,
  onEditReview,
  onDeleteReview,
}) {
  const isGerente = user?.role === 'gerente';

  return (
    <section className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-emerald-400">
            Reseñas / Clientes
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Opiniones y valoraciones de la comunidad sobre productos y compras
          </p>
        </div>

        {onAddReview && (
          <button
            type="button"
            onClick={onAddReview}
            className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Agregar Reseña</span>
          </button>
        )}
      </div>

      {reviews.length === 0 ? (
        <div className="text-center py-8 text-sm text-slate-400 bg-slate-950/60 rounded-2xl border border-slate-800/80">
          Aún no hay reseñas registradas. ¡Sé el primero en dejar una!
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <th className="py-3 px-4">Cliente</th>
                <th className="py-3 px-4">Calificación</th>
                <th className="py-3 px-4">Comentario</th>
                <th className="py-3 px-4">Estado</th>
                {isGerente && <th className="py-3 px-4 text-right">Acciones</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 text-sm">
              {reviews.map((rev, idx) => (
                <tr key={rev.id || idx} className="hover:bg-slate-800/30 transition">
                  <td className="py-3.5 px-4 font-bold text-white whitespace-nowrap">
                    {rev.customer_name || rev.client_name || 'Cliente'}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1 text-amber-400 font-bold">
                      <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                      {rev.rating ?? 5}/5
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-300">
                    {rev.comment || ''}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-300 text-xs font-semibold">
                      {rev.status || 'Publicado'}
                    </span>
                  </td>
                  {isGerente && (
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        {onEditReview && (
                          <button
                            type="button"
                            onClick={() => onEditReview(rev)}
                            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition cursor-pointer"
                            title="Editar reseña"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                        )}
                        {onDeleteReview && (
                          <button
                            type="button"
                            onClick={() => onDeleteReview(rev.id)}
                            className="p-2 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 transition cursor-pointer"
                            title="Eliminar reseña"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}