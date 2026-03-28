export interface Tank {
  gradeName: string;
  capacityGallons: number;
  levelGallons: number;
  ullageGallons: number;
  lastUpdatedTime: string;
  levelPercent: number;
}

export interface StoreAddress {
  state: string;
  city: string;
}

export interface Store {
  storeId: string;
  brand: string;
  status: string;
  totalPumps: number;
  activePumps: number;
  offlinePumps: number;
  hyperCare: boolean;
  lastUpdatedTime: string;
  storeAddress: StoreAddress;
  latitude: string;
  longitude: string;
  anomalyCount: number;
  tanks: Tank[];
}

export interface Transaction {
  transactionId: string;
  storeId: string;
  gradeName: string;
  transactionAmnt: string;
  volume: string;
  dispenserId: number;
  transactionStartTime: string;
  transactionEndTime: string;
}

export interface Incident {
  incidentId: string;
  storeId: string;
  timestamp: string;
  severity: string;
  category: string;
  description: string;
  status: string;
}

export interface StoreDetail {
  store: Store;
  transactions: Transaction[];
  incidents: Incident[];
}

export interface Citation {
  storeId: string;
  recordType: string;
  recordId: string;
  timestamp: string;
}

export interface ChatRequest {
  question: string;
  storeId?: string;
}

export interface ChatResponse {
  answer: string;
  citations: Citation[];
  retrievedContextSummary: string;
}

export interface InsightsOverview {
  topStoresByOfflinePumps: any[];
  lowTankLevelStores: any[];
  incidentCountsBySeverity: Record<string, number>;
  hyperCareStores: any[];
}
