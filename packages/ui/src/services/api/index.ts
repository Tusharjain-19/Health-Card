import { mockApi } from '../mock/mockApi';
import type { HealthCardApi } from './types';

export type { HealthCardApi, PublicScanResult } from './types';

// In V2, swap to httpApi when import.meta.env.VITE_DATA_MODE === 'api'
export const api: HealthCardApi = mockApi;
