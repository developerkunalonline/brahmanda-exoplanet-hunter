// src/types/index.ts

// ENHANCEMENT: Centralized type definitions for API responses.

export interface User {
  id: string;
  username: string;
  email: string;
}

export interface Annotation {
  id: string;
  user_id: string;
  dataset_id: string;
  dataset_type: string;
  notes: string;
  tags: string[];
}

export interface KeplerPlanet {
  _id: string;        // MongoDB ObjectId (stringified)
  kepid: number;
  kepoi_name: string; // real field name from NASA CSV / MongoDB
  kepler_name: string;
  koi_disposition: string;
  koi_period: number;
}

export interface TessObject {
  _id: string;        // MongoDB ObjectId (stringified)
  tic_id: string;
  disposition: string;
  orbital_period: number;
  planet_radius: number;
}

// For paginated API responses
export interface PaginatedKeplerResponse {
  data: KeplerPlanet[];
  pagination: {
    page: number;
    limit: number;
    total_items: number;
    total_pages: number;
    has_next: boolean;
    has_prev: boolean;
  };
}