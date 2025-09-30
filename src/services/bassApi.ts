// @ts-ignore
import { mapFields } from 'vuex-map-fields';
import axios, { AxiosError } from 'axios';
import { AxiosResponse } from 'axios';
import Url from 'url-parse';

import { StatusResponse, ReAuthResponse, ModulesResponse, WorksheetResponse, TreatmentInfoResponse, MessagesResponse } from './bassApiMessages'
import { APIContent, TreatmentInfo, ReviewInfo, Message, AssessmentFeedbackResponse } from '../models';
import eventBus from '../other/eventBus';

const PollRequestQueryParams = { 'poll-request': true };

let reAuthNeeded = false;

// Handle re-auth, throttle it so that there is no race between re-auth:ing and getting an old response indicating that
// re-auth is required (it will be resent without invoking re-auth)
let lastReAuthTimestampMs: number = 0;
export function handleReAuth(hardTimeoutSec: number) {
	const nowTimestampMs = Date.now();
	const limitMs = 10 * 1000;

	reAuthNeeded = true;

	if (!lastReAuthTimestampMs || (nowTimestampMs - lastReAuthTimestampMs) > limitMs) {
		lastReAuthTimestampMs = nowTimestampMs;
		eventBus.$emit('sessionTimeoutReAuth', hardTimeoutSec);
	}
}

export function handleRenew(hardTimeoutSec: number) {
	eventBus.$emit('sessionTimeoutRenew', hardTimeoutSec);
}

export function handleAuth(): void {
	location.replace('/login');
}

let hasNetworkConnectivityIssues = false;
export function handleNetworkConnectivityIssues() {
	if (hasNetworkConnectivityIssues) return;

	hasNetworkConnectivityIssues = true;
	eventBus.$emit('networkConnectivityIssues');
}

export class BassApi {
	csrfToken: string = '';
	axiosConfig = {
		transformResponse: [(data: any) => data], // To avoid automatically parsing JSON
		validateStatus: (status: number) => status >= 200 && status < 500,
	};
	reviewInfo: ReviewInfo | null = null;

	constructor() { }

	enableReviewMode(reviewInfo: ReviewInfo) {
		this.reviewInfo = reviewInfo;
	}

	modifyUrl(url: string) {
		let newUrlStr = this.reviewInfo ? `/api5/admin/interop/review-tx${url}` : url;
		const newUrl = new Url(newUrlStr, '', true);

		if (this.reviewInfo) {
			newUrl.query['user-id'] = this.reviewInfo.userId;
			newUrl.query['treatment-access-id'] = this.reviewInfo.treatmentAccessId;
		}

		return newUrl.toString();
	}

	async httpRequest(url: string, config: any): Promise<AxiosResponse | undefined> {
		let response;

		// Set headers
		const staticHeaders = {
			'Content-Type': 'application/json',
		};
		const configHeaders = config.headers || {};
		const mergedHeaders = {
			...staticHeaders,
			...configHeaders,
		};
		config.headers = mergedHeaders;

		const modifiedUrl = this.modifyUrl(url);

		try {
			// @ts-ignore
			response = await axios(modifiedUrl, {
				...config,
				...this.axiosConfig
			});

			// Special handling for BASS 440 and 403 responses (440 indicates re-auth needed and 403 hard timeout)
			if (response.status === 440) {
				handleReAuth(-1); // Resend req when reauthed, we don't know timeout value here
				return undefined;
			} else if (response.status === 403) {
				handleAuth();
				return undefined;
			}
		} catch (_err) {
			const err = _err as AxiosError;
			if (err.response) {
				// The request was made and the server responded with an invalid status code
				const response = err.response;
				console.log(`Got error response from: ${response.config.url}, status: ${response.status}, data: ${response.data}`);
				handleNetworkConnectivityIssues();
			} else if (err.request) {
				// The request was made but no response was received
				console.log(`Got no response from: ${url}`);
				handleNetworkConnectivityIssues(); // Resend req when back
			} else {
				// Something happened in setting up the request that triggered an Error
				throw new Error(`Error when creating request for: ${url}, err: ${JSON.stringify(err)}`);
			}
		}

		return response;
	}

	async httpRequestResendWrapper(url: string, config: any): Promise<AxiosResponse> {
		let response = undefined;
		let attempt = 0;
		const maxResends = 3;
		const resendIntervalMs = 1000;

		while (!response && attempt < maxResends) {
			// Don't send any requests if re-auth is needed, except for the re-auth request itself
			if (!reAuthNeeded || url.includes('/api/re-auth')) {
				response = await this.httpRequest(url, config);
			}

			if (!response) {
				await new Promise(resolve => setTimeout(resolve, resendIntervalMs * (attempt + 1)));
				attempt++;
			}
		}

		if (!response) {
			throw new Error(`Failed to get response from: ${url} after ${maxResends} attempts`);
		}

		if (hasNetworkConnectivityIssues) {
			hasNetworkConnectivityIssues = false;
			eventBus.$emit('networkConnectivityRestored');
		}
		return response;
	}

	async get(url: string, config: any = {}): Promise<AxiosResponse> {
		return this.httpRequestResendWrapper(url, {
			method: 'get',
			...config
		});
	}

	async post(url: string, config: any = {}): Promise<AxiosResponse> {
		return this.httpRequestResendWrapper(url, {
			method: 'post',
			...config
		});
	}

	async put(url: string, config: any = {}): Promise<AxiosResponse> {
		return this.httpRequestResendWrapper(url, {
			method: 'put',
			...config
		});
	}

	async getCsrfToken(): Promise<string> {
		if (!this.csrfToken) {
			const url = '/api/user/csrf';
			const response = await this.get(url);
			const token = response.data || '';

			this.csrfToken = token;
		}

		return this.csrfToken;
	}

	async getSessionStatus(): Promise<StatusResponse> {
		const url = '/api/session/status';
		let response = await this.get(url, {
			params: {
				...PollRequestQueryParams,
			}
		});

		const body = response.data;

		// Empty body is sent in case new login is needed (bug in BASS?)
		if (!body) {
			return { hard: 0, 're-auth': 0 };
		}

		let status = {} as any;
		try {
			status = JSON.parse(body);
		} catch (_err) {
			const err = _err as Error;
			throw new Error(`Failed to parse JSON response from: ${url}, err: ${err.message}`);
		}

		return status;
	}

	async reAuth(password: string): Promise<ReAuthResponse> {
		if (!password.trim()) {
			return {
				successful: false,
				error: '422'
			};
		}

		const url = '/api/re-auth'
		const data = { password };

		const response = await this.post(url, {
			data,
		});

		if (response.status === 422) {
			return {
				successful: false,
				error: '422'
			};
		} else if (response.status === 429) {
			return {
				successful: false,
				error: '429',
				retryCooldownSec: response.data,
			};
		}

		reAuthNeeded = false;

		return { successful: true };
	}

	async renew(): Promise<boolean> {
		const url = '/api/session/renew'

		const response = await this.post(url);

		if (response.status !== 200) {
			return false;
		}

		return true;
	}

	async getContent(namespaces: string[]): Promise<APIContent> {
		const url = `/api/user/tx/content-data?namespaces=${namespaces.join('&namespaces=')}`;
		const response = await this.get(url);

		try {
			return JSON.parse(response.data);
		} catch (_err) {
			const err = _err as AxiosError;
			throw new Error(`Failed to parse content data in response from url: ${url}, err: ${err.message}`);
		}
	}

	async putContent(data: APIContent) {
		const url = '/api/user/tx/content-data';
		const headers = {
			'X-CSRF-Token': await this.getCsrfToken()
		}
		await this.put(url, {
			data: { data },
			headers,
		});
	}

	async getModules(): Promise<ModulesResponse[]> {
		const url = '/api/user/tx/modules';
		const response = await this.get(url);

		try {
			return JSON.parse(response.data);
		} catch (_err) {
			const err = _err as AxiosError;
			throw new Error(`Failed to parse module data in response from url: ${url}, err: ${err.message}`);
		}
	}

	async getWorksheet(moduleId: number, worksheetId: number): Promise<WorksheetResponse> {
		const url = `/api/user/tx/module-worksheet/${moduleId}/${worksheetId}`;
		const response = await this.get(url);

		try {
			return JSON.parse(response.data);
		} catch (_err) {
			const err = _err as AxiosError;
			throw new Error(`Failed to parse worksheet data in response from url: ${url}, err: ${err.message}`);
		}
	}

	async getTreatmentInfo(options?: { isPoll: boolean }): Promise<TreatmentInfo> {
		let url = '/api/user/tx/treatment-info';
		const isPoll = options?.isPoll ?? false;

		const config = {} as any;
		if (isPoll) config.params = { ...PollRequestQueryParams };

		const response = await this.get(url, config);

		try {
			const parsedResponse: TreatmentInfoResponse = JSON.parse(response.data);
			const treatmentInfo: TreatmentInfo = {
				startDate: parsedResponse['start-date'],
				endDate: parsedResponse['end-date'],
				lastLoginDate: parsedResponse['last-login-time'],
				limitedAccess: parsedResponse['limited-access?'],
				limitedAccessEndDate: parsedResponse['limited-access-end-date'],
				messaging: parsedResponse['messaging?'],
				newMessage: parsedResponse['new-message?'],
				sendMessages: parsedResponse['send-messages?'],
			}

			return treatmentInfo;
		} catch (_err) {
			const err = _err as AxiosError;
			throw new Error(`Failed to parse treatment info data in response from url: ${url}, err: ${err.message}`);
		}
	}

	async getPrivacyNoticeHtml(): Promise<string> {
		if (this.reviewInfo) {
			// This api does not exist in review mode
			return '';
		}

		const url = '/api/user/privacy-notice-html';
		const response = await this.get(url);

		return response.data;
	}

	async getMessages(options?: { isPoll: boolean }): Promise<Message[]> {
		let url = '/api/user/tx/messages';
		const isPoll = options?.isPoll ?? false;

		const config = {} as any;
		if (isPoll) config.params = { ...PollRequestQueryParams };

		const response = await this.get(url, config);

		if (response.status !== 200) {
			console.log(`Got non-200 status from ${url}, status: ${response.status}`);

			return [];
		}

		try {
			const parsedResponse: MessagesResponse[] = JSON.parse(response.data);
			const messages: Message[] = parsedResponse.map(parsedMessage => ({
				messageId: parsedMessage['message-id'],
				unread: parsedMessage['unread?'],
				message: parsedMessage['message'],
				senderName: parsedMessage['sender-name'],
				sendDateTime: parsedMessage['send-datetime'],
				senderType: parsedMessage['sender-type'],
			}));

			return messages;
		} catch (_err) {
			const err = _err as AxiosError;
			throw new Error(`Failed to parse messages response from url: ${url}, err: ${err.message}`);
		}
	}

	async getAssessmentFeedback(assesmentLabel: string, instrumentId: string): Promise<AssessmentFeedbackResponse | null> {
		const url = `/api5/participant/tx/assessment-feedback?assessment%2Flabel=${assesmentLabel}&instrument%2Fid=${instrumentId}`;
		const response = await this.get(url);
		if (response.status !== 200) {
			console.log(`Got non-200 status from ${url}, status: ${response.status}`);
			return null;
		}

		try {
			const parsed: AssessmentFeedbackResponse = JSON.parse(response.data);

			return parsed;
		} catch (_err) {
			const err = _err as AxiosError;
			throw new Error(`Failed to parse assessment feedback response from url: ${url}, err: ${err.message}`);
		}
	}

	async postMessage(message: string) {
		const url = '/api/user/tx/message';
		const data = {
			message
		};

		const headers = {
			'X-CSRF-Token': await this.getCsrfToken()
		}

		await this.post(url, {
			data,
			headers
		});
	}

	async putMessageRead(messageId: number) {
		const url = '/api/user/tx/message-read';
		const data = {
			'message-id': messageId
		};

		const headers = {
			'X-CSRF-Token': await this.getCsrfToken()
		}

		await this.put(url, {
			data,
			headers
		});
	}

	async postErrorReport(message: string) {
		const url = '/api/user/error-report';
		const data = {
			description: message
		};

		const headers = {
			'X-CSRF-Token': await this.getCsrfToken()
		}

		await this.post(url, {
			data,
			headers
		});
	}
}

export default new BassApi();
