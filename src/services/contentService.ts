/**
 * Get and set data to the API for content
 */

class ContentService {
	public async getContent(namespaces: string[]): Promise<any> {
		const response = await fetch('/api/user/tx/content-data?namespaces=' + namespaces.join('&namespaces='));
		return await response.json();
	}

	public async putContent(data: any): Promise<void> {
		// Get CSRF token
		const tokenResponse = await fetch(`/api/user/csrf`);
		const token = await tokenResponse.text();

		await fetch('/api/user/tx/content-data', {
			body: JSON.stringify({data}),
			headers: {
				'Content-Type': 'application/json',
				'X-CSRF-Token': token,
			},
			method: 'PUT',
		});
	}
}

export default new ContentService();
