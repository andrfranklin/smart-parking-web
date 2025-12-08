'use client';

import { useEffect, useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';

import { useAuth } from '@/context/AuthContext';
import { getSmartParkingApi } from '@/lib/api/smartParkingApi';
import type {
  VehicleResponseDto,
  CreateVehicleDto,
  UpdateVehicleDto,
  VehicleType,
} from '@/types/api';
import { BottomNav } from '@/components/BottomNav';

const VEHICLE_TYPES: VehicleType[] = ['CAR', 'MOTORCYCLE', 'TRUCK', 'VAN'];

type Mode = 'create' | 'edit';

export default function VehiclesPage() {
  const { isAuthenticated, loading } = useAuth();
  const router = useRouter();

  const [vehicles, setVehicles] = useState<VehicleResponseDto[]>([]);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [mode, setMode] = useState<Mode>('create');
  const [editingId, setEditingId] = useState<string | null>(null);

  const [form, setForm] = useState<CreateVehicleDto & Partial<UpdateVehicleDto>>({
    plate: '',
    brand: '',
    model: '',
    color: '',
    type: 'CAR',
  });

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.replace('/');
    }
  }, [loading, isAuthenticated, router]);

  useEffect(() => {
    if (loading || !isAuthenticated) return;

    const api = getSmartParkingApi();

    async function fetchVehicles() {
      setFetching(true);
      setError(null);

      try {
        const list = await api.listVehicles();
        setVehicles(list);
      } catch (err) {
        console.error(err);
        setError('Erro ao carregar veículos.');
      } finally {
        setFetching(false);
      }
    }

    fetchVehicles();
  }, [loading, isAuthenticated]);

  function resetForm() {
    setMode('create');
    setEditingId(null);
    setForm({
      plate: '',
      brand: '',
      model: '',
      color: '',
      type: 'CAR',
    });
  }

  function handleChange<E extends HTMLInputElement | HTMLSelectElement>(
    e: React.ChangeEvent<E>,
  ) {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const api = getSmartParkingApi();

      if (mode === 'create') {
        const created = await api.createVehicle({
          plate: form.plate,
          brand: form.brand,
          model: form.model,
          color: form.color,
          type: form.type as VehicleType,
        });
        setVehicles((prev) => [...prev, created]);
        resetForm();
      } else if (mode === 'edit' && editingId) {
        const updated = await api.updateVehicle(editingId, {
          brand: form.brand,
          model: form.model,
          color: form.color,
          type: form.type as VehicleType,
        });
        setVehicles((prev) =>
          prev.map((v) => (v.id === editingId ? updated : v)),
        );
        resetForm();
      }
    } catch (err) {
      console.error(err);
      setError('Erro ao salvar veículo.');
    } finally {
      setSaving(false);
    }
  }

  function handleEdit(vehicle: VehicleResponseDto) {
    setMode('edit');
    setEditingId(vehicle.id);
    setForm({
      plate: vehicle.plate,
      brand: vehicle.brand,
      model: vehicle.model,
      color: vehicle.color,
      type: vehicle.type,
    });
  }

  async function handleDelete(id: string) {
    if (!confirm('Deseja realmente remover este veículo?')) return;

    setError(null);

    try {
      const api = getSmartParkingApi();
      await api.deleteVehicle(id);
      setVehicles((prev) => prev.filter((v) => v.id !== id));
      if (editingId === id) resetForm();
    } catch (err) {
      console.error(err);
      setError('Erro ao remover veículo.');
    }
  }

  if (!isAuthenticated && !loading) return null;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      <main className="mx-auto flex min-h-screen max-w-md flex-col px-4 pt-6 pb-24">
        <h1 className="mb-4 text-center text-lg font-semibold">Veículos</h1>

        {error && (
          <p className="mb-3 rounded-xl border border-rose-900 bg-rose-950/40 px-3 py-2 text-xs text-rose-300">
            {error}
          </p>
        )}

        {/* cards de veículos */}
        <section className="mb-4 flex-1 space-y-3">
          {fetching ? (
            <p className="text-sm text-slate-300">Carregando veículos...</p>
          ) : vehicles.length === 0 ? (
            <p className="text-sm text-slate-400">
              Nenhum veículo cadastrado ainda. Use o formulário abaixo para adicionar.
            </p>
          ) : (
            vehicles.map((v) => (
              <div
                key={v.id}
                className="flex flex-col rounded-3xl border border-slate-800 bg-slate-900/80 px-4 py-4 text-sm"
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-base font-semibold">{v.plate}</span>
                  <span className="text-[11px] text-slate-400">{v.type}</span>
                </div>
                <p className="text-xs text-slate-300">
                  {v.brand} {v.model} · {v.color}
                </p>
                <div className="mt-3 flex gap-2 text-[11px]">
                  <button
                    onClick={() => handleEdit(v)}
                    className="rounded-full border border-slate-700 px-3 py-1 hover:border-emerald-500 hover:text-emerald-400"
                  >
                    editar
                  </button>
                  <button
                    onClick={() => handleDelete(v.id)}
                    className="rounded-full border border-rose-900 px-3 py-1 text-rose-400 hover:bg-rose-900/30"
                  >
                    excluir
                  </button>
                </div>
              </div>
            ))
          )}
        </section>

        {/* formulário, estilo mobile */}
        <section className="mb-2 rounded-3xl border border-slate-800 bg-slate-900/80 p-4 text-sm">
          <h2 className="mb-2 text-sm font-semibold">
            {mode === 'create' ? 'Adicionar veículo' : 'Editar veículo'}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="flex flex-col gap-1">
              <label htmlFor="plate">Placa</label>
              <input
                id="plate"
                name="plate"
                value={form.plate}
                onChange={handleChange}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm outline-none focus:border-emerald-500"
                placeholder="ABC1234"
                disabled={mode === 'edit'}
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="brand">Marca</label>
              <input
                id="brand"
                name="brand"
                value={form.brand}
                onChange={handleChange}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm outline-none focus:border-emerald-500"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="model">Modelo</label>
              <input
                id="model"
                name="model"
                value={form.model}
                onChange={handleChange}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm outline-none focus:border-emerald-500"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="color">Cor</label>
              <input
                id="color"
                name="color"
                value={form.color}
                onChange={handleChange}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm outline-none focus:border-emerald-500"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="type">Tipo</label>
              <select
                id="type"
                name="type"
                value={form.type}
                onChange={handleChange}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm outline-none focus:border-emerald-500"
              >
                {VEHICLE_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={saving}
                className="rounded-full bg-emerald-500 px-4 py-2 text-sm font-medium text-slate-950 hover:bg-emerald-400 disabled:opacity-60"
              >
                {saving
                  ? mode === 'create'
                    ? 'Salvando...'
                    : 'Atualizando...'
                  : mode === 'create'
                  ? 'Cadastrar'
                  : 'Salvar alterações'}
              </button>

              {mode === 'edit' && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-xs text-slate-400 hover:text-slate-200"
                >
                  cancelar edição
                </button>
              )}
            </div>
          </form>
        </section>
      </main>

      <BottomNav />
    </div>
  );
}
