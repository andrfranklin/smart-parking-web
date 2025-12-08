'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

import { useAuth } from '@/context/AuthContext';
import { getSmartParkingApi } from '@/lib/api/smartParkingApi';
import type {
  DriverProfileResponseDto,
  VehicleResponseDto,
  NearbyEnterpriseResponse,
  ParkingSuggestionResponse,
} from '@/types/api';
import { BottomNav } from '@/components/BottomNav';

export default function DashboardPage() {
  const { isAuthenticated, loading } = useAuth();
  const router = useRouter();

  const [profile, setProfile] = useState<DriverProfileResponseDto | null>(null);
  const [vehicles, setVehicles] = useState<VehicleResponseDto[]>([]);
  const [enterprises, setEnterprises] = useState<NearbyEnterpriseResponse[]>([]);
  const [suggestions, setSuggestions] = useState<ParkingSuggestionResponse[]>([]);

  const [selectedEnterpriseId, setSelectedEnterpriseId] = useState<number | null>(null);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null);

  const [fetching, setFetching] = useState(true);
  const [checkingIn, setCheckingIn] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // protege rota
  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.replace('/');
    }
  }, [loading, isAuthenticated, router]);

  // carrega perfil, veículos e locais
  useEffect(() => {
    if (loading || !isAuthenticated) return;

    const api = getSmartParkingApi();

    async function fetchData() {
      setFetching(true);
      setError(null);

      try {
        const [prof, vehs, ents] = await Promise.all([
          api.getProfile(),
          api.listVehicles(),
          api.getNearbyEnterprises({
            latitude: -5.0,
            longitude: -35.0,
          }),
        ]);

        setProfile(prof);
        setVehicles(vehs);
        setEnterprises(ents);

        if (ents.length > 0) setSelectedEnterpriseId(ents[0].id);
        if (vehs.length > 0) setSelectedVehicleId(vehs[0].id);
      } catch (err) {
        console.error(err);
        setError('Erro ao carregar dados de check-in.');
      } finally {
        setFetching(false);
      }
    }

    fetchData();
  }, [loading, isAuthenticated]);

  async function handleCheckIn() {
    setError(null);
    setSuggestions([]);

    if (!selectedEnterpriseId || enterprises.length === 0) {
      setError('Selecione um local para fazer check-in.');
      return;
    }

    if (!selectedVehicleId || vehicles.length === 0) {
      setError('Selecione um veículo para fazer check-in.');
      return;
    }

    const enterprise = enterprises.find((e) => e.id === selectedEnterpriseId);
    const vehicle = vehicles.find((v) => v.id === selectedVehicleId);

    if (!enterprise || !vehicle) {
      setError('Dados inconsistentes de local ou veículo.');
      return;
    }

    setCheckingIn(true);

    try {
      const api = getSmartParkingApi();
      const result = await api.suggestParking({
        enterpriseId: enterprise.id,
        vehicleId: vehicle.id,
        latitude: enterprise.latitude,
        longitude: enterprise.longitude,
      });

      setSuggestions(result);
    } catch (err) {
      console.error(err);
      setError('Erro ao sugerir vagas após o check-in.');
    } finally {
      setCheckingIn(false);
    }
  }

  if (!isAuthenticated && !loading) return null;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      <main className="mx-auto flex min-h-screen max-w-md flex-col px-4 pt-6 pb-24">
        <h1 className="mb-4 text-center text-lg font-semibold">Check-in</h1>

        {fetching && (
          <p className="mb-3 text-sm text-slate-300">Carregando informações...</p>
        )}

        {error && (
          <p className="mb-3 rounded-xl border border-rose-900 bg-rose-950/40 px-3 py-2 text-xs text-rose-300">
            {error}
          </p>
        )}

        {/* PERFIL RESUMIDO */}
        {profile && (
          <section className="mb-3 rounded-3xl border border-slate-800 bg-slate-900/80 p-3 text-xs text-slate-300">
            <p>
              Usuário idoso:{' '}
              <span className="font-semibold">
                {profile.hasElderlyCredential ? 'Sim' : 'Não'}
              </span>{' '}
              · PCD:{' '}
              <span className="font-semibold">
                {profile.hasPcdCredential ? 'Sim' : 'Não'}
              </span>
            </p>
            {profile.birthDate && (
              <p className="mt-1 text-[11px] text-slate-500">
                Data de nascimento: {profile.birthDate}
              </p>
            )}
          </section>
        )}

        {/* CARDS DE VEÍCULOS */}
        <section className="mb-4 flex gap-3 overflow-x-auto pb-1">
          {vehicles.length === 0 ? (
            <p className="text-xs text-slate-400">
              Nenhum veículo cadastrado. Cadastre em &quot;Veículos&quot;.
            </p>
          ) : (
            vehicles.map((v) => {
              const selected = v.id === selectedVehicleId;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelectedVehicleId(v.id)}
                  className={`flex min-w-[140px] flex-1 flex-col rounded-3xl border px-4 py-4 text-left text-sm transition
                    ${
                      selected
                        ? 'border-emerald-400 bg-emerald-500/10'
                        : 'border-slate-800 bg-slate-900/80'
                    }`}
                >
                  <span className="text-base font-semibold">{v.plate}</span>
                  <span className="text-xs text-slate-300">
                    {v.brand} {v.model}
                  </span>
                  <span className="text-[11px] text-slate-500">{v.color}</span>
                </button>
              );
            })
          )}
        </section>

        {/* CARDS DE LOCAIS */}
        <section className="mb-4 flex gap-3 overflow-x-auto pb-1">
          {enterprises.length === 0 && !fetching ? (
            <p className="text-xs text-slate-400">
              Nenhum local encontrado. Verifique sua localização.
            </p>
          ) : (
            enterprises.map((e) => {
              const selected = e.id === selectedEnterpriseId;
              return (
                <button
                  key={e.id}
                  type="button"
                  onClick={() => setSelectedEnterpriseId(e.id)}
                  className={`flex min-w-[140px] flex-1 flex-col rounded-3xl border px-4 py-5 text-left text-sm transition
                    ${
                      selected
                        ? 'border-emerald-400 bg-emerald-500/10'
                        : 'border-slate-800 bg-slate-900/80'
                    }`}
                >
                  <span className="mb-1 font-semibold">{e.name}</span>
                  <span className="text-[11px] text-slate-400">{e.address}</span>
                  <span className="mt-2 text-[11px] text-slate-500">
                    {e.distanceInMeters.toFixed(0)} m
                  </span>
                </button>
              );
            })
          )}
        </section>

        {/* CAIXA DE INSTRUÇÃO */}
        <section className="mb-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-3 text-xs text-slate-300">
          <p>
            Selecione o <span className="font-semibold">local</span> e o{' '}
            <span className="font-semibold">veículo</span> que você está usando agora.
            Depois toque em <span className="font-semibold">check-in</span> para receber
            a sugestão de vaga.
          </p>
        </section>

        {/* SUGESTÕES APÓS CHECK-IN */}
        <section className="flex-1 rounded-2xl border border-slate-800 bg-slate-900/80 p-3">
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
            Vagas sugeridas
          </h2>

          {suggestions.length === 0 ? (
            <p className="text-xs text-slate-500">
              Nenhuma sugestão ainda. Toque no botão de check-in para receber uma vaga.
            </p>
          ) : (
            <div className="grid gap-3">
              {suggestions.map((s) => (
                <div
                  key={s.id}
                  className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs"
                >
                  <div className="mb-1 flex items-center justify-between">
                    <span className="font-semibold">{s.code}</span>
                    <span className="text-[10px] uppercase tracking-wide text-slate-400">
                      {s.type}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">Andar: {s.level}</p>
                  <p className="text-[11px] text-slate-400">
                    Distância: {s.distanceInMeters.toFixed(1)} m
                  </p>
                  <p className="mt-1 text-[11px]">
                    Permitida:{' '}
                    <span
                      className={
                        s.allowedForUser ? 'text-emerald-400' : 'text-rose-400'
                      }
                    >
                      {s.allowedForUser ? 'Sim' : 'Não'}
                    </span>
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* BOTÃO DE CHECK-IN */}
        <button
          type="button"
          onClick={handleCheckIn}
          disabled={checkingIn}
          className="mt-3 rounded-2xl bg-emerald-500 py-3 text-sm font-semibold text-slate-950 shadow-lg hover:bg-emerald-400 disabled:opacity-60"
        >
          {checkingIn ? 'Realizando check-in...' : 'Fazer check-in e receber vaga'}
        </button>
      </main>

      <BottomNav />
    </div>
  );
}
