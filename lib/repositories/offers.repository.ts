import { CrudRepository } from "./crud.repository";
import {Offer, CreateOfferData, UpdateOfferData, CreatePayrollTransactionData, PayrollTransaction} from "@/types";
import { apiClient } from "../api";

export class OffersRepository extends CrudRepository<Offer> {
  constructor() {
    super("offers");
  }

  async getAllOffers(): Promise<Offer[]> {
    const result = await this.findMany();
    return Array.isArray(result) ? result : result.data;
  }

  async getOfferById(id: number): Promise<Offer> {
    return this.findOne(id);
  }

  async createOffer(data: CreateOfferData): Promise<Offer> {
    return this.create(data);
  }

  async updateOffer(id: number, data: UpdateOfferData): Promise<Offer> {
    return this.update(id, data);
  }

  async deleteOffer(id: number): Promise<void> {
    return this.delete(id);
  }

  async toggleOfferStatus(id: number, active: boolean): Promise<Offer> {
    // return this.update(id, { active });
    const response = await apiClient.put<Offer>(
        `offers/${id}/update-status`,
        { active }
    );
    return response.data;
  }
}

export const offersRepository = new OffersRepository();
