export type AmpStyle = 'combo' | 'head';
export interface AmpInfo { id: string; name: string; style: AmpStyle; cloth: 'weave' | 'diamond' | 'bars' | 'mesh'; /** Which of the amp's gain positions was captured. */ setting?: 'low' | 'high' }

/** Amps captured at their lowest and highest gain position. */
const pair = (a: AmpInfo): AmpInfo[] => [{ ...a, id: `${a.id}-lo`, setting: 'low' }, { ...a, id: `${a.id}-hi`, setting: 'high' }];
/** The amp behind a capture, whatever its gain position. */
export const family = (id: string) => id.replace(/-(lo|hi)$/, '');

export const AMPS: AmpInfo[] = [
  { id: 'deluxe', name: 'Fender Deluxe Reverb', style: 'combo', cloth: 'weave' },
  { id: 'ac10', name: 'Vox AC10', style: 'combo', cloth: 'diamond' },
  { id: 'jc120', name: 'Roland JC-120', style: 'combo', cloth: 'mesh' },
  { id: 'dumble', name: 'Dumble Overdrive Special', style: 'head', cloth: 'weave' },
  { id: 'jcm800', name: 'Marshall JCM800', style: 'head', cloth: 'bars' },
  { id: 'v2', name: 'Ampeg V-2', style: 'head', cloth: 'weave' },
  { id: 'evh5153', name: 'Boosted EVH 5153', style: 'head', cloth: 'mesh' },
  ...pair({ id: 'jmp2203', name: 'Marshall JMP 2203 1976', style: 'head', cloth: 'bars' }),
  ...pair({ id: 'm2204', name: 'Marshall 2204 1982', style: 'head', cloth: 'bars' }),
  ...pair({ id: 'jvm', name: 'Marshall JVM 210H', style: 'head', cloth: 'bars' }),
  ...pair({ id: 'od120', name: 'Orange OD120 1975', style: 'head', cloth: 'weave' }),
  ...pair({ id: 'ors100', name: 'Orange ORS100 1972', style: 'head', cloth: 'weave' }),
  ...pair({ id: 'slo100', name: 'Soldano SLO100', style: 'head', cloth: 'mesh' }),
  ...pair({ id: 'herbert', name: 'Diezel Herbert Mk1', style: 'head', cloth: 'mesh' }),
  ...pair({ id: 'triamp', name: 'Hughes & Kettner TriAmp Mk2', style: 'head', cloth: 'mesh' }),
  ...pair({ id: 'deliverance', name: 'Fryette Deliverance 120', style: 'head', cloth: 'bars' }),
  ...pair({ id: 'ampete', name: 'Ampete One', style: 'head', cloth: 'bars' }),
  ...pair({ id: 'brunetti', name: 'Brunetti XL 2', style: 'head', cloth: 'mesh' }),
  ...pair({ id: 'prometheus', name: 'Lichtlaerm Prometheus', style: 'head', cloth: 'mesh' }),
  ...pair({ id: 'sunset', name: 'THC Sunset', style: 'head', cloth: 'diamond' }),
  ...pair({ id: 'texasflood', name: 'Sebago Texas Flood', style: 'head', cloth: 'weave' }),
  ...pair({ id: 'badcat', name: 'Bad Cat Mini Cat', style: 'combo', cloth: 'diamond' }),
];
export const CABS = [
  { id: 'mesa', name: 'Mesa 4x12' },
  { id: 'celestion', name: 'Celestion G12 Vintage' },
  { id: 'eminence', name: 'Eminence Governor' },
  { id: 'ampeg', name: 'Ampeg 8x10' },
];
/** Recorded dry, straight into the interface. */
export const RIFFS = [
  { id: 'pop-punk', name: 'Pop Punk' },
  { id: 'mayer', name: 'Mayer' },
  { id: 'groove-thrash', name: 'Groove Thrash' },
  { id: 'cream', name: 'Cream' },
  { id: 'jazz-hop', name: 'Jazz Hop' },
  { id: 'slide-lead', name: 'Slide Lead' },
];
