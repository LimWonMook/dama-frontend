import { MockApiClient } from './mockApi';

export * from './storage';
export * from './mockApi';
export * from './httpApi';
export * from './semanticSearch';

/** 기본 Mock API 싱글톤 인스턴스 (추후 환경변수로 HttpApiClient 전환) */
export const damaApi = new MockApiClient();
