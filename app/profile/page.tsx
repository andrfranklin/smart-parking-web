'use client';

import { useEffect, useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';

import { useAuth } from '@/context/AuthContext';
import { getSmartParkingApi } from '@/lib/api/smartParkingApi';
import type { DriverProfileResponseDto, UpdateDriverProfileDto } from '@/types/api';
import { BottomNav } from '@/components/BottomNav';

export default function ProfilePage() {
  const { isAuthenticated, loading } = useAuth();
  const router = useRouter();

  const [form, setForm] = useState<UpdateDriverProfileDto>({
    hasElderlyCredential: false,
    hasPcdCredential: false,
    birthDate: null,
  });

  const [fetching, setFetching] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.replace('/');
    }
  }, [loading, isAuthenticated, router]);

  useEffect(() => {
    if (loading || !isAuthenticated) return;

    const api = getSmartParkingApi();

    async function fetchProfile() {
      setFetching(true);
      setError(null);

      try {
        const profile = await api.getProfile();
        if (profile) setForm(profile);
      } catch (err) {
        console.error(err);
        setError('Erro ao carregar perfil.');
      } finally {
        setFetching(false);
      }
    }

    fetchProfile();
  }, [loading, isAuthenticated]);

  function handleChange<E extends HTMLInputElement | HTMLSelectElement>(
    e: React.ChangeEvent<E>,
  ) {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;

    if (name === 'hasElderlyCredential') {
      // usuário não pode se dar credencial de idoso
      return;
    }
    
    setForm((prev) => ({
      ...prev,
      [name]: // eslint-disable-next-line no-extra-boolean-cast
        type === 'checkbox'
          ? checked
          : value === '' && name === 'birthDate'
          ? null
          : value,
    }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const api = getSmartParkingApi();
      await api.updateProfile(form);
      setSuccess('Perfil atualizado com sucesso.');
    } catch (err) {
      console.error(err);
      setError('Erro ao salvar perfil.');
    } finally {
      setSaving(false);
    }
  }

  if (!isAuthenticated && !loading) return null;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      <main className="mx-auto flex min-h-screen max-w-md flex-col px-4 pt-6 pb-24">
        <h1 className="mb-4 text-center text-lg font-semibold">Perfil</h1>

        {error && (
          <p className="mb-3 rounded-xl border border-rose-900 bg-rose-950/40 px-3 py-2 text-xs text-rose-300">
            {error}
          </p>
        )}

        {/* “avatar” circular + status idoso */}
        <section className="mb-4 rounded-3xl border border-slate-800 bg-slate-900/80 p-4">
          <div className="mb-3 flex items-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-slate-700 bg-slate-950 text-xs text-slate-500">
              foto
            </div>
            <div className="text-sm">
              <p className="font-semibold">Usuário</p>
              <p className="text-xs text-slate-400">
                Idoso:{' '}
                <span className="font-semibold">
                  {form.hasElderlyCredential ? 'Sim' : 'Não'}
                </span>
              </p>
              <p className="text-xs text-slate-400">
                PCD:{' '}
                <span className="font-semibold">
                  {form.hasPcdCredential ? 'Sim' : 'Não'}
                </span>
              </p>
            </div>
          </div>

          <p className="text-[11px] text-slate-500">
            A credencial de idoso é gerenciada pelo sistema/órgão responsável. Você
            pode informar sua data de nascimento e credencial PCD para ajudar nas
            regras de sugestão de vagas.
          </p>
        </section>

        {/* outros dados (form) */}
        <section className="rounded-3xl border border-slate-800 bg-slate-900/80 p-4 text-sm">
          {fetching ? (
            <p className="text-sm text-slate-300">Carregando...</p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-sm">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="hasElderlyCredential"
                  checked={!!form.hasElderlyCredential}
                  onChange={handleChange}
                  disabled
                  className="h-4 w-4 rounded border-slate-700 bg-slate-950"
                />
                <span className="text-xs text-slate-400">
                  Credencial de idoso (somente leitura)
                </span>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="hasPcdCredential"
                  checked={!!form.hasPcdCredential}
                  onChange={handleChange}
                  className="h-4 w-4 rounded border-slate-700 bg-slate-950"
                />
                <span className="text-xs text-slate-300">Possui credencial PCD</span>
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="birthDate">Data de nascimento</label>
                <input
                  id="birthDate"
                  name="birthDate"
                  type="date"
                  value={form.birthDate ?? ''}
                  onChange={handleChange}
                  className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm outline-none focus:border-emerald-500"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="mt-2 rounded-full bg-emerald-500 px-4 py-2 text-sm font-medium text-slate-950 hover:bg-emerald-400 disabled:opacity-60"
              >
                {saving ? 'Salvando...' : 'Salvar alterações'}
              </button>

              {success && (
                <p className="mt-2 text-xs text-emerald-400">{success}</p>
              )}
            </form>
          )}
        </section>
      </main>

      <BottomNav />
    </div>
  );
}
