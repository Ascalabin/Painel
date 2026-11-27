export type PlanType = 'trial_7d' | 'mensal' | 'trimestral' | 'anual' | 'vitalicio';
export type AccountStatus = 'active' | 'blocked';

export interface AccountDevice {
  id: string;
  account_id: string;
  machine_id: string;
  pc_name: string;
  os_info: string;
  app_version: string;
  first_seen_at: string;
  last_seen_at: string;
  login_count: number;
}

export interface AccountRecord {
  id: string;
  email: string;
  client_name: string;
  phone: string;
  plan_type: PlanType;
  status: AccountStatus;
  expires_at: string;
  max_pcs: number;
  notes: string;
  created_at: string;
  updated_at: string;
  account_devices?: AccountDevice[];
}

export interface AppRelease {
  id: string;
  version: string;
  download_url: string;
  release_notes: string;
  mandatory: boolean;
  active: boolean;
  published_at: string;
}
