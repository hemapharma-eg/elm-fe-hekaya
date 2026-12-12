import type { Asset } from './assets';

export const groups = {
  'الجسم والأعضاء': [
    'blood',
    'lungs',
    'heart',
    'iris',
    'elbow',
    'drum',
    'valve',
    'swallow',
    'pulse',
    'skin',
    'stomach',
    'blink',
    'fingerprint',
    'pain',
    'forelock',
  ],
  'الخلايا والجزيئات': [
    'helix',
    'division',
    'osmosis',
    'diffusion',
    'channel',
    'enzyme',
    'vesicle',
    'chromosomes',
  ],
  'الأعصاب والدماغ': ['synapse', 'bridge', 'reflex', 'eeg', 'dendrite', 'vision'],
  'الفلك والفضاء': ['eclipse', 'orbit', 'lunar', 'expansion', 'comet', 'redshift', 'starbirth', 'shield', 'sunpath'],
  الطبيعة: ['seed', 'bee', 'ant', 'butterfly', 'fish', 'flower'],
  الشخصيات: ['observer', 'walk', 'read', 'write', 'teach', 'potter'],
  'البحار والأرض': ['barrier', 'deepsea', 'mountain', 'plates'],
  'الطقس والرياح': ['rain', 'storm', 'pollen'],
  التاريخ: ['clock', 'wheel', 'sail', 'scroll', 'balance', 'astrolabe'],
} satisfies Record<string, Asset[]>;

export const models = ['blood', 'lungs', 'elbow', 'synapse', 'orbit'] as const;
export type Model = (typeof models)[number];
export const isModel = (asset: Asset): asset is Model => models.some((m) => m === asset);
export type AnimatedScene = { from: number; to: number; look?: never } & (
  | { animation: Asset; renderer?: 'svg' }
  | { animation: Model; renderer: 'blender' }
  | { animation: 'balance'; renderer: 'ink' }
);
