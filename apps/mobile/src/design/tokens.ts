export type ThemeId = 'midnight' | 'aurora' | 'sunset' | 'sakura' | 'ocean' | 'forest' | 'daylight';

export const themes: Record<ThemeId, {
  label: string;
  background: string;
  surface: string;
  surfaceRaised: string;
  border: string;
  text: string;
  muted: string;
  mutedSoft: string;
  accent: string;
  accentSoft: string;
  accentText: string;
  yellow: string;
  green: string;
}> = {
  midnight: {
    label: 'Midnight', background: '#0A0811', surface: '#15121D', surfaceRaised: '#211B2C',
    border: '#30283E', text: '#F8F5FF', muted: '#A49BAF', mutedSoft: '#777083',
    accent: '#A477FF', accentSoft: '#302044', accentText: '#D5BCFF',
    yellow: '#FFD36B', green: '#82DDB7',
  },
  aurora: {
    label: 'Aurora', background: '#081017', surface: '#101D27', surfaceRaised: '#172A35',
    border: '#29404A', text: '#F3FBFF', muted: '#A1B6BE', mutedSoft: '#718991',
    accent: '#64D5CE', accentSoft: '#143D40', accentText: '#A7F2E9',
    yellow: '#F7D77D', green: '#82DDB7',
  },
  sunset: {
    label: 'Sunset', background: '#140B12', surface: '#21131D', surfaceRaised: '#311A29',
    border: '#493043', text: '#FFF5F6', muted: '#C4A5B2', mutedSoft: '#907583',
    accent: '#FF8EAC', accentSoft: '#442337', accentText: '#FFC2D1',
    yellow: '#FFD27A', green: '#93D9B6',
  },
  sakura: {
    label: 'Sakura', background: '#120D16', surface: '#201725', surfaceRaised: '#2D2033',
    border: '#48364F', text: '#FFF7FF', muted: '#C1AFC7', mutedSoft: '#8F7D98',
    accent: '#E8A6D0', accentSoft: '#472B43', accentText: '#FFD0EB',
    yellow: '#F8D38B', green: '#9ADBB7',
  },
  ocean: {
    label: 'Ocean', background: '#071019', surface: '#101B29', surfaceRaised: '#19283A',
    border: '#2A4157', text: '#F3F8FF', muted: '#A4B5CB', mutedSoft: '#71849A',
    accent: '#6DAEFF', accentSoft: '#1C3555', accentText: '#B9D7FF',
    yellow: '#F4D27F', green: '#86DABD',
  },
  forest: {
    label: 'Forest', background: '#08110E', surface: '#121F1A', surfaceRaised: '#1A3027',
    border: '#2D493D', text: '#F3FBF5', muted: '#A5BBAE', mutedSoft: '#738A7D',
    accent: '#7DD4A1', accentSoft: '#1C3C2D', accentText: '#B7F0CB',
    yellow: '#EBD58B', green: '#82DDB7',
  },
  daylight: {
    label: 'Daylight', background: '#F6F3FA', surface: '#FFFFFF', surfaceRaised: '#F0EAF8',
    border: '#E2D9EC', text: '#1D1726', muted: '#6C6278', mutedSoft: '#91879D',
    accent: '#7445CF', accentSoft: '#EDE4FC', accentText: '#5E34B6',
    yellow: '#A87922', green: '#2F8C69',
  },
};

export const getTheme = (theme: ThemeId) => themes[theme] || themes.midnight;
export const spacing = { xs: 6, sm: 10, md: 16, lg: 22, xl: 30, xxl: 40 };
export const radius = { sm: 12, md: 18, lg: 26, pill: 999 };
