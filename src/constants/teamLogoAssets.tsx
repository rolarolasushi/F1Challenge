import type { FC } from 'react';
import type { SvgProps } from 'react-native-svg';
import Alpine from '../../assets/alpine-f1-team-1.svg';
import AstonMartin from '../../assets/aston-martin-2.svg';
import Audi from '../../assets/bmw-sauber-f1-team-logo-1.svg';
import Cadillac from '../../assets/cadillac-automobiles-2.svg';
import Ferrari from '../../assets/ferrari-ges.svg';
import Haas from '../../assets/haas-f1-team-logo.svg';
import McLaren from '../../assets/mclaren-10.svg';
import Mercedes from '../../assets/mercedes-amg-petronas-f1-logo.svg';
import RedBull from '../../assets/oracle-red-bull-racing-logo-1.svg';
import RB from '../../assets/scuderia-alpha-tauri-1.svg';
import Williams from '../../assets/williams-racing-1.svg';

export type TeamLogoComponent = FC<SvgProps>;

export const TEAM_LOGO_COMPONENTS: Partial<Record<string, TeamLogoComponent>> = {
  mercedes: Mercedes,
  ferrari: Ferrari,
  mclaren: McLaren,
  red_bull: RedBull,
  alpine: Alpine,
  haas: Haas,
  williams: Williams,
  aston_martin: AstonMartin,
  cadillac: Cadillac,
  audi: Audi,
  rb: RB,
};
