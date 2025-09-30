import bassApi from '../services/bassApi';
import { handleReAuth, handleRenew, handleAuth } from '../services/bassApi';

const sessionTimeoutIntervalMs = 20 * 1000;
const confirmActivityLimitSec = 3600;

export async function monitorSessionTimeout() {
	const status = await bassApi.getSessionStatus();

	if (status.hard === 0) {
		handleAuth();
	} else if (status['re-auth'] === 0) {
		handleReAuth(status['hard']);
	} else if (status['re-auth'] === null && status['hard'] < confirmActivityLimitSec) {
		handleRenew(status['hard']);
	}

	setTimeout(monitorSessionTimeout, sessionTimeoutIntervalMs);
}
