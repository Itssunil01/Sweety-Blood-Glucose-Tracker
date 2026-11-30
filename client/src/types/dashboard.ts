import type { ReactNode } from "react";

export interface Reading {
  id: number;
  date: string;
  slot: string;
  value: number;
}

export interface BackendReading {
  id: number;
  reading_date: string;
  slot: string;
  glucose_value: number;
}

export interface ReadingsResponse {
  message: string;
  count: number;
  readings: BackendReading[];
}

export interface ReportStatistics {
  total_readings: number;
  highest: number | null;
  lowest: number | null;
  average: number | string | null;
}

export interface ReportResponse {
  message: string;
  date?: string;
  start_date?: string;
  end_date?: string;
  statistics: ReportStatistics;
  readings: BackendReading[];
}

export interface ReadingFormData {
  date: string;
  slot: string;
  value: string;
}

export type ReportType = "daily" | "mtd" | "monthly";

export interface StatCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
}
