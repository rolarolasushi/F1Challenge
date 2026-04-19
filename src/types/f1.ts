export type Team = {
  teamId: string;
  teamName: string;
  teamNationality: string;
  firstAppeareance: number | null;
  constructorsChampionships: number | null;
  driversChampionships: number | null;
  url: string;
};

export type DriverCore = {
  driverId: string;
  name: string;
  surname: string;
  nationality: string;
  birthday: string;
  number: number | null;
  shortName: string | null;
  url: string;
};

export type TeamDriverEntry = {
  driver: DriverCore & {
    points?: number | null;
    position?: number | null;
    wins?: number | null;
  };
};

export type DriverStandingRow = {
  driverId: string;
  teamId: string;
  position: number;
  points: number;
  wins: number;
  driver: DriverCore;
  team: {
    teamId: string;
    teamName: string;
    country: string;
    url: string;
  };
};

export type ConstructorStandingRow = {
  position: number;
  points: number;
  wins: number;
  teamId: string;
  team: {
    teamName: string;
    country: string;
    firstAppareance: number;
    constructorsChampionships: number | null;
    driversChampionships: number | null;
    url: string;
  };
};
