/**
 * API Client for Natural Remedies Database
 */

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

export interface SearchResult {
  id: number;
  type: 'remedy' | 'condition' | 'compound';
  name: string;
  scientific_name?: string;
  summary?: string;
  evidence_level?: number;
  evidence_certainty?: string;
  safety_profile?: string;
  indications?: Array<{
    indication_name: string;
    role?: string;
    evidence_strength?: string;
    typical_dose?: string;
  }>;
}

export interface SearchResponse {
  results: SearchResult[];
  total_results: number;
  page: number;
  pages_total: number;
  query: string;
}

export interface RemedyDetail {
  id: number;
  common_name_en: string;
  scientific_name?: string;
  taxonomy_genus?: string;
  taxonomy_species?: string;
  taxonomy_family?: string;
  organism_type?: string;
  organism_subtype?: string;
  description?: string;
  synonyms?: string[];
  traditional_systems?: string[];
  known_compounds?: Array<{
    name: string;
    concentration_range?: string;
    source?: string;
  }>;
  parts_used?: string[];
  iucn_conservation_status?: string;
  verification_status?: string;
  confidence_score?: number;
  remedy_indications?: RemedyIndication[];
  safety_profiles?: SafetyProfile[];
}

export interface RemedyIndication {
  id: number;
  organism_id: number;
  indication_id: number;
  organism_name?: string;
  indication_name?: string;
  evidence_level: number;
  evidence_certainty?: string;
  remedy_role?: string;
  safety_profile_assessment?: string;
  typical_dose_min_mg?: number;
  typical_dose_max_mg?: number;
  typical_dose_frequency?: string;
}

export interface SafetyProfile {
  id: number;
  adverse_events?: Array<{
    event: string;
    frequency: string;
    severity: string;
  }>;
  hepatotoxicity?: boolean;
  pregnancy_safety?: string;
  absolute_contraindications?: string[];
  herb_drug_interactions?: Array<{
    drug_name: string;
    mechanism?: string;
    severity?: string;
  }>;
  allergenic_potential?: string;
}

export interface IngestionResult {
  query: string;
  articles_found: number;
  articles_ingested: number;
  duplicates_skipped: number;
  errors: string[];
}

export interface Interaction {
  substance_1: string;
  substance_2: string;
  interaction_type: string;
  severity: string;
  mechanism?: string;
  clinical_significance?: string;
  advice?: string;
  evidence_quality?: string;
}

export interface InteractionCheckResponse {
  interactions_found: boolean;
  interaction_matrix: Interaction[];
  critical_warnings: string[];
  recommendations: string;
}

class ApiClient {
  private baseUrl: string;
  private token: string | null = null;

  constructor(baseUrl: string = API_BASE) {
    this.baseUrl = baseUrl;
    this.token = localStorage.getItem('auth_token');
  }

  setToken(token: string | null) {
    this.token = token;
    if (token) {
      localStorage.setItem('auth_token', token);
    } else {
      localStorage.removeItem('auth_token');
    }
  }

  getToken(): string | null {
    return this.token;
  }


  public async fetch<T>(endpoint: string, options?: RequestInit): Promise<T> {

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      headers,
      ...options,
    });


    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }
  // Authentication
  async login(formData: FormData): Promise<{ access_token: string; token_type: string }> {
    const response = await fetch(`${this.baseUrl}/auth/token`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error('Login failed: Invalid credentials');
    }

    const data = await response.json();
    this.setToken(data.access_token);
    return data;
  }

  logout() {
    this.setToken(null);
  }

  // Search
  async search(params: {
    q: string;
    type?: 'remedy' | 'condition' | 'compound' | 'all';
    evidence_level_min?: number;
    evidence_level_max?: number;
    page?: number;
    limit?: number;
  }): Promise<SearchResponse> {
    const searchParams = new URLSearchParams();
    searchParams.set('q', params.q);
    if (params.type) searchParams.set('type', params.type);
    if (params.evidence_level_min) searchParams.set('evidence_level_min', params.evidence_level_min.toString());
    if (params.evidence_level_max) searchParams.set('evidence_level_max', params.evidence_level_max.toString());
    if (params.page) searchParams.set('page', params.page.toString());
    if (params.limit) searchParams.set('limit', params.limit.toString());

    return this.fetch<SearchResponse>(`/search?${searchParams.toString()}`);
  }

  // Get suggestions
  async getSuggestions(q: string): Promise<{ suggestions: string[]; query: string }> {
    return this.fetch(`/search/suggestions?q=${encodeURIComponent(q)}`);
  }

  // List remedies
  async listRemedies(params?: { page?: number; limit?: number }): Promise<RemedyDetail[]> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set('page', params.page.toString());
    if (params?.limit) searchParams.set('limit', params.limit.toString());
    return this.fetch<RemedyDetail[]>(`/remedies?${searchParams.toString()}`);
  }

  // Get remedy details
  async getRemedy(id: number): Promise<RemedyDetail> {
    return this.fetch<RemedyDetail>(`/remedies/${id}`);
  }

  // Get remedy-indication detail
  async getRemedyIndication(id: number): Promise<RemedyIndication> {
    return this.fetch<RemedyIndication>(`/remedy-indications/${id}`);
  }

  // Ingest from PubMed
  async ingestFromPubMed(params: {
    query: string;
    max_results?: number;
  }): Promise<IngestionResult> {
    return this.fetch<IngestionResult>('/ingest/pubmed', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  }

  // Check drug/herb interactions
  async checkInteractions(params: {
    remedies: number[];
    drugs?: string[];
  }): Promise<InteractionCheckResponse> {
    return this.fetch<InteractionCheckResponse>('/interactions/check', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  }

  // Health check
  async healthCheck(): Promise<{ status: string; service: string; version: string }> {
    return this.fetch('/health');
  }

  // List conditions
  async listConditions(params?: { page?: number; limit?: number; category?: string }): Promise<ConditionDetail[]> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set('page', params.page.toString());
    if (params?.limit) searchParams.set('limit', params.limit.toString());
    if (params?.category) searchParams.set('category', params.category);
    return this.fetch<ConditionDetail[]>(`/conditions?${searchParams.toString()}`);
  }

  // Get condition details
  async getCondition(id: number): Promise<ConditionDetail> {
    return this.fetch<ConditionDetail>(`/conditions/${id}`);
  }

  // Get compound details
  async getCompound(id: number): Promise<CompoundDetail> {
    return this.fetch<CompoundDetail>(`/compounds/${id}`);
  }

  // Get evidence items
  async listEvidence(params?: { page?: number; limit?: number; study_design?: string }): Promise<any[]> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set('page', params.page.toString());
    if (params?.limit) searchParams.set('limit', params.limit.toString());
    if (params?.study_design) searchParams.set('study_design', params.study_design);
    return this.fetch<any[]>(`/evidence?${searchParams.toString()}`);
  }
}

// Condition interface
export interface ConditionDetail {
  id: number;
  condition_name: string;
  disease_category?: string;
  disease_subcategory?: string;
  description?: string;
  alternative_names?: string[];
  icd_11_code?: string;
  dsm_5_code?: string;
  snomed_ct_code?: string;
  mesh_code?: string;
  body_system?: string[];
  primary_symptoms?: string[];
  secondary_symptoms?: string[];
  prevalence_per_100k_global?: number;
  typical_age_of_onset?: string;
  quality_of_life_impact?: string;
  standard_of_care_primary?: string;
  standard_of_care_secondary?: string[];
  dietary_factors?: string[];
  lifestyle_factors?: string[];
  verification_status?: string;
}

export interface CompoundDetail {
  id: number;
  common_name: string;
  iupac_name?: string;
  molecular_formula?: string;
  molecular_weight?: number;
  description?: string;
  pharmacology_class?: string;
  solubility?: string;
  verification_status?: string;
  remedy_indications?: RemedyIndication[];
}

export const api = new ApiClient();
export default api;
