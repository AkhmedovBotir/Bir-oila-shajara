const API_BASE_URL = 'https://octo.mixmall.uz/api';

export type Gender = 'erkak' | 'ayol';

interface BaseResponse {
  xato: boolean;
  muvaffaqiyat: boolean;
  xabar: string;
}

export interface Person {
  id: number;
  ismi: string;
  familiyasi: string;
  tugilgan_sanasi: string;
  jinsi: Gender;
  ota_id: number | null;
  ona_id: number | null;
  turmush_ortogi_id: number | null;
  vafot_sanasi: string | null;
  rasm_url: string | null;
  yaratilgan_sana: string;
  yangilangan_sana: string;
  // Additional fields from API response
  ota_ismi?: string | null;
  ota_familiyasi?: string | null;
  ona_ismi?: string | null;
  ona_familiyasi?: string | null;
  turmush_ortogi_ismi?: string | null;
  turmush_ortogi_familiyasi?: string | null;
}

interface ListResponse extends BaseResponse {
  malumot: Person[];
}

interface SingleResponse extends BaseResponse {
  malumot?: Person;
}

interface CreateResponse extends BaseResponse {
  malumot?: { id: number };
}

interface UploadResponse extends BaseResponse {
  malumot?: { rasm_url: string };
}

interface StatisticsResponse extends BaseResponse {
  malumot: {
    jami_oila_azolari: number;
    erkaklar_soni: number;
    ayollar_soni: number;
    vafot_etganlar: number;
    tiriklar_soni: number;
  };
}

export class ApiError extends Error {
  status: number;
  
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
    this.name = 'ApiError';
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  const data = await response.json();
  
  if (!response.ok || data.xato) {
    throw new ApiError(
      data.xabar || 'Xatolik yuz berdi',
      response.status
    );
  }
  
  return data;
}

export const api = {
  /**
   * Barcha oila a'zolarini olish
   */
  async getAllPersons(): Promise<Person[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/read.php`);
      const data: ListResponse = await handleResponse(response);
      return data.malumot || [];
    } catch (error) {
      console.error('Oila a\'zolarini olishda xatolik:', error);
      if (error instanceof ApiError && error.message.includes('topilmadi')) {
        return [];
      }
      throw error;
    }
  },

  /**
   * ID bo'yicha bitta oila a'zosini olish
   */
  async getPersonById(id: number): Promise<Person | null> {
    try {
      const response = await fetch(`${API_BASE_URL}/read.php?id=${id}`);
      const data: SingleResponse = await handleResponse(response);
      return data.malumot || null;
    } catch (error) {
      console.error(`ID ${id} bilan oila a'zosini olishda xatolik:`, error);
      return null;
    }
  },

  /**
   * Yangi oila a'zosini yaratish
   */
  async createPerson(personData: Omit<Person, 'id' | 'yaratilgan_sana' | 'yangilangan_sana'>): Promise<number> {
    try {
      const response = await fetch(`${API_BASE_URL}/create.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(personData)
      });
      
      const data: CreateResponse = await handleResponse(response);
      return data.malumot?.id || 0;
    } catch (error) {
      console.error('Oila a\'zosini yaratishda xatolik:', error);
      throw error;
    }
  },

  /**
   * Oila a'zosini yangilash
   */
  async updatePerson(id: number, personData: Partial<Omit<Person, 'id' | 'yaratilgan_sana' | 'yangilangan_sana'>>): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/update.php?id=${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(personData)
      });
      
      const data: BaseResponse = await handleResponse(response);
      return data.muvaffaqiyat;
    } catch (error) {
      console.error('Oila a\'zosini yangilashda xatolik:', error);
      throw error;
    }
  },

  /**
   * Oila a'zosini o'chirish
   */
  async deletePerson(id: number): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/delete.php?id=${id}`, {
        method: 'DELETE'
      });
      
      const data: BaseResponse = await handleResponse(response);
      return data.muvaffaqiyat;
    } catch (error) {
      console.error('Oila a\'zosini o\'chirishda xatolik:', error);
      throw error;
    }
  },

  /**
   * Rasm yuklash
   */
  async uploadPhoto(file: File): Promise<string> {
    try {
      const formData = new FormData();
      formData.append('rasm', file);

      const response = await fetch(`${API_BASE_URL}/upload.php`, {
        method: 'POST',
        body: formData
      });
      
      const data: UploadResponse = await handleResponse(response);
      return data.malumot?.rasm_url || '';
    } catch (error) {
      console.error('Rasm yuklashda xatolik:', error);
      throw error;
    }
  },

  /**
   * Rasmni o'chirish
   */
  async deleteImage(personId: number): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/delete_image.php?id=${personId}`, {
        method: 'DELETE'
      });
      
      const data: BaseResponse = await handleResponse(response);
      return data.muvaffaqiyat;
    } catch (error) {
      console.error('Rasmni o\'chirishda xatolik:', error);
      throw error;
    }
  },

  /**
   * Statistika olish
   */
  async getStatistics(): Promise<StatisticsResponse['malumot']> {
    try {
      const response = await fetch(`${API_BASE_URL}/statistics.php`);
      const data: StatisticsResponse = await handleResponse(response);
      return data.malumot;
    } catch (error) {
      console.error('Statistika olishda xatolik:', error);
      throw error;
    }
  },

  /**
   * Qidiruv
   */
  async searchPersons(query: string): Promise<Person[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/search.php?q=${encodeURIComponent(query)}`);
      const data: ListResponse = await handleResponse(response);
      return data.malumot || [];
    } catch (error) {
      console.error('Qidiruvda xatolik:', error);
      return [];
    }
  }
};