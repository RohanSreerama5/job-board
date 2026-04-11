import type { CreateJobInput } from './jobs';

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

function trimString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function optionalInteger(value: unknown, field: string): number | null {
  if (value === undefined || value === null || value === '') return null;
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(n) || !Number.isInteger(n)) {
    throw new ValidationError(`${field} must be an integer`);
  }
  if (n < 0) {
    throw new ValidationError(`${field} must be non-negative`);
  }
  return n;
}

export function parseCreateJobInput(raw: unknown): CreateJobInput {
  if (raw === null || typeof raw !== 'object') {
    throw new ValidationError('request body must be a JSON object');
  }
  const obj = raw as Record<string, unknown>;

  const title = trimString(obj.title);
  const company = trimString(obj.company);
  const location = trimString(obj.location);
  const description = trimString(obj.description);

  if (title.length === 0 || title.length > 200) {
    throw new ValidationError('title is required and must be 1-200 characters');
  }
  if (company.length === 0 || company.length > 200) {
    throw new ValidationError('company is required and must be 1-200 characters');
  }
  if (location.length === 0 || location.length > 200) {
    throw new ValidationError('location is required and must be 1-200 characters');
  }
  if (description.length === 0 || description.length > 10_000) {
    throw new ValidationError('description is required and must be 1-10000 characters');
  }

  const salaryMin = optionalInteger(obj.salary_min, 'salary_min');
  const salaryMax = optionalInteger(obj.salary_max, 'salary_max');
  if (salaryMin !== null && salaryMax !== null && salaryMin > salaryMax) {
    throw new ValidationError('salary_min cannot exceed salary_max');
  }

  return { title, company, location, description, salaryMin, salaryMax };
}
