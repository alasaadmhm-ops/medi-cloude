import { CrudRepository } from "./crud.repository";

interface Clinic {
  id: number;
  title: string;
  description?: string;
  address?: string;
  phone?: string;
  created_at?: string;
  updated_at?: string;
}

export class ClinicsRepository extends CrudRepository<Clinic> {
  constructor() {
    super("backoffice/clinics");
  }

  async getAllClinics(): Promise<Clinic[]> {
    const result = await this.findMany();
    return Array.isArray(result) ? result : result.data;
  }
}

export const clinicsRepository = new ClinicsRepository();
