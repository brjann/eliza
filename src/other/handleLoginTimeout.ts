import bassApi from '../services/bassApi';
import { handleReAuth, handleAuth } from '../services/bassApi';

const sessionTimeoutIntervalMs = 20 * 1000;

export async function monitorSessionTimeout() {
	const status = await bassApi.getSessionStatus();

	if (status.hard === 0) {
		handleAuth();
	} else if (status['re-auth'] === 0){
		handleReAuth();
	}

	setTimeout(monitorSessionTimeout, sessionTimeoutIntervalMs);
}
