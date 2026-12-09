import { APIRequestContext, APIResponse } from '@playwright/test';

export class ApiHelper {
    private readonly request: APIRequestContext;
    private readonly baseURL: string;

    constructor(request: APIRequestContext, baseURL: string) {
        this.request = request;
        this.baseURL = baseURL;
    }

    private buildUrl(endPoint: string): string {
        // Safely joins baseURL and endPoint without double/missing slash issues
        return new URL(endPoint, this.baseURL).toString();
    }

    private async parseResponse(response: APIResponse) {
        const contentType = response.headers()['content-type'] || '';
        const rawText = await response.text();

        if (contentType.includes('application/json') && rawText) {
            return {
                status: response.status(),
                body: JSON.parse(rawText),
            };
        }

        // Logs helpful debug info when HTML or plain text is returned
        console.warn(
            `Expected JSON from ${response.url()} (Status: ${response.status()}), got "${contentType}":\n${rawText.slice(0, 200)}`
        );

        return {
            status: response.status(),
            body: rawText,
        };
    }

    // GET
    async get(endPoint: string, headers?: Record<string, string>) {
        const response = await this.request.get(this.buildUrl(endPoint), {
            headers: { Accept: 'application/json', ...headers },
        });
        return this.parseResponse(response);
    }

    // POST
    async post(endPoint: string, data: object, headers?: Record<string, string>) {
        const response = await this.request.post(this.buildUrl(endPoint), {
            data,
            headers: { Accept: 'application/json', ...headers },
        });
        return this.parseResponse(response);
    }

    // PUT
    async put(endPoint: string, data: object, headers?: Record<string, string>) {
        const response = await this.request.put(this.buildUrl(endPoint), {
            data,
            headers: { Accept: 'application/json', ...headers },
        });
        return this.parseResponse(response);
    }

    // DELETE
    async delete(endPoint: string, headers?: Record<string, string>) {
        const response = await this.request.delete(this.buildUrl(endPoint), {
            headers: { Accept: 'application/json', ...headers },
        });
        return this.parseResponse(response);
    }
}
