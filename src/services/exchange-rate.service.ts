import axios, { AxiosInstance } from 'axios';

interface LatestRatesResponse {
  conversion_rates?: Record<string, number>;
}

interface PairResponse {
  conversion_result?: number;
}

export class ExchangeRateService {
  private readonly client: AxiosInstance;

  constructor(private readonly apiKey: string) {
    this.client = axios.create({
      baseURL: `https://v6.exchangerate-api.com/v6/${this.apiKey}`,
      timeout: 8000
    });
  }

  async getLatestRates(base: string): Promise<Record<string, number>> {
    const response = await this.client.get<LatestRatesResponse>(`/latest/${base}`);
    const rates = response.data.conversion_rates;

    if (!rates) {
      throw new Error('Rates payload was not returned from API');
    }

    return rates;
  }

  async convert(from: string, to: string, amount: number): Promise<number> {
    const response = await this.client.get<PairResponse>(`/pair/${from}/${to}/${amount}`);
    const result = response.data.conversion_result;

    if (typeof result !== 'number') {
      throw new Error('Conversion result payload is invalid');
    }

    return result;
  }
}
