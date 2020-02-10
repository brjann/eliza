const sessionTimeoutIntervalMs = 20 * 1000;

export default function handleLoginTimeout(response: any): void {
	const returnUrl = `${location.pathname}${location.search}${location.hash}`;
	const reAuthUrl = `${location.protocol}//${location.host}/re-auth?return-url=${encodeURIComponent(returnUrl)}`;
	location.replace(reAuthUrl);
}

export async function monitorSessionTimeout() {
	try {
		const response = await fetch('/api/session/status');
		if (response.status !== 200) {
			handleLoginTimeout(response);
		}

		const status = await response.json();
		if (status.hard === 0 || status['re-auth'] === 0) {
			handleLoginTimeout(response);
		}
	} catch (err) {
		// Error in accessing status or parsing json, not much to do
	}

	setTimeout(monitorSessionTimeout, sessionTimeoutIntervalMs);
}
