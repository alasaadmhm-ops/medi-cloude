import { Entity } from "@/types";
import { RawData } from "@/types";
import { Doctor } from "@/types/auth";
import { CrudRepository } from "./crud.repository";
import { apiClient } from "../api";

export class DoctorsRepository extends CrudRepository<Doctor> {
  constructor() {
    super("/doctors");
  }

  public async create(data: RawData<Doctor>): Promise<Entity<Doctor>> {
    const response = await apiClient.post<Entity<Doctor>>('doctor/register', data);
    return response.data;
  }

  async getAllDoctors(): Promise<Doctor[]> {
    const result = await this.findMany();
    return Array.isArray(result) ? result : result.data;
  }
}

export const doctorsRepository = new DoctorsRepository();
