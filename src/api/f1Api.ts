const BASE = 'https://f1api.dev/api';

async function parseJson<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Error HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export async function fetchSeasonYears(): Promise<number[]> {
  const res = await fetch(`${BASE}/seasons?limit=100&offset=0`);
  const data = await parseJson<{
    championships: { year: number }[];
  }>(res);
  return data.championships.map((c) => c.year).sort((a, b) => b - a);
}

export async function fetchCurrentTeams() {
  const res = await fetch(`${BASE}/current/teams`);
  return parseJson<{
    season: number;
    teams: import('../types/f1').Team[];
  }>(res);
}

export async function fetchCurrentTeamDrivers(teamId: string) {
  const res = await fetch(`${BASE}/current/teams/${teamId}/drivers`);
  return parseJson<{
    season: number;
    team: import('../types/f1').Team & {
      points?: number | null;
      position?: number | null;
    };
    drivers: import('../types/f1').TeamDriverEntry[];
  }>(res);
}

export async function fetchSeasonDrivers(year: number) {
  const res = await fetch(`${BASE}/${year}/drivers`);
  return parseJson<{
    season: number;
    drivers: (import('../types/f1').DriverCore & { teamId: string })[];
  }>(res);
}

export async function fetchDriverStandings(year: number) {
  const res = await fetch(`${BASE}/${year}/drivers-championship`);
  return parseJson<{
    season: number;
    drivers_championship: import('../types/f1').DriverStandingRow[];
  }>(res);
}

export async function fetchConstructorStandings(year: number) {
  const res = await fetch(`${BASE}/${year}/constructors-championship`);
  return parseJson<{
    season: number;
    constructors_championship: import('../types/f1').ConstructorStandingRow[];
  }>(res);
}
