/**
 * Get and set data to the API for content
 */

import handleLoginTimeout from '../other/handleLoginTimeout';
import { APIContent, APIPUTContent } from '../models';

class ContentService {
	public async getContent(namespaces: string[]): Promise<APIContent> {
		const response = await fetch('/api/user/tx/content-data?namespaces=' + namespaces.join('&namespaces='), { credentials: 'include' });

		if (response.status !== 200) {
			handleLoginTimeout(response);
		}

		return await response.json();
	}

	public async putContent(data: APIContent): Promise<void> {
		// Get CSRF token
		const tokenResponse = await fetch(`/api/user/csrf`, { credentials: 'include' });

		if (tokenResponse.status !== 200) {
			handleLoginTimeout(tokenResponse);
		}

		const token = await tokenResponse.text();

		await fetch('/api/user/tx/content-data', {
			body: JSON.stringify({data} as APIPUTContent),
			headers: {
				'Content-Type': 'application/json',
				'X-CSRF-Token': token,
			},
			method: 'PUT',
			credentials: 'include',
		});
	}
}

export default new ContentService();
