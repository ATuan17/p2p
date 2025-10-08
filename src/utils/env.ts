import 'dotenv/config';
import { z } from 'zod';
import { ENV_PRESETS, type EnvName } from '../../config/environments';

const PW_ENV = (process.env.PLAYWRIGHT_ENV as EnvName) || 'qa';
const preset = ENV_PRESETS[PW_ENV];

const schema = z.object({
  BASE_URL: z.string().url(),
  ADMIN_USER: z.string().min(1, 'ADMIN_USER is required'),
  ADMIN_PASS: z.string().min(1, 'ADMIN_PASS is required'),
});

// Thứ tự ưu tiên (thấp -> cao): preset code < .env < biến CI/runtime
const merged = {
  ...preset,
  BASE_URL: process.env.BASE_URL ?? preset.BASE_URL,
  ADMIN_USER: process.env.ADMIN_USER ?? preset['ADMIN_USER'],
  ADMIN_PASS: process.env.ADMIN_PASS ?? preset['ADMIN_PASS'],
};

export const env = schema.parse(merged);
export const runtime = { PLAYWRIGHT_ENV: PW_ENV };