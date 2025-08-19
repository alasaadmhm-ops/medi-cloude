import { CrudRepository } from "./crud.repository";

interface Doctor {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string;
  license_number: string;
  specialization: string;
  address: string;
  consultation_fee: string;
  status: string;
  notes?: string;
  created_at?: string;
  updated_at?: string;
}

export class DoctorsRepository extends CrudRepository<Doctor> {
  constructor() {
    super("/doctors");
  }

  async getAllDoctors(): Promise<Doctor[]> {
    const result = await this.findMany();
    return Array.isArray(result) ? result : result.data;
  }
}

export const doctorsRepository = new DoctorsRepository();
