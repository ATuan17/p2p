import stag from './staging.config';
import qa from './qa.config';
import prod from './prod.config';


export const ENV_PRESETS = { qa, stag, prod };
export type EnvName = keyof typeof ENV_PRESETS;