export type StatusResponse = {
	hard: number,
	're-auth': number,
}

export type ReAuthResponse = {
	successful: boolean,
	error?: string,
	retryCooldownSec?: string,
}

export type ModulesResponseWorksheet = {
	'content-id': number;
	'content-name': string;
	namespace: string;
	tags: string[];
}

export type ModulesResponse = {
	'module-id': number;
	'module-name': string;
	'active?': boolean;
	'tags': string[];
	worksheets: ModulesResponseWorksheet[];
}

export type WorksheetResponse = {
	tags: string[],
	'content-name': string,
	accessed?: boolean,
	'content-id': number,
	'file-path': string,
	'data-imports': string[],
	markdown?: boolean,
	namespace: string,
	text: string,
}

export type TreatmentInfoResponse = {
	'last-login-time': string,
	'limited-access?': boolean,
	'limited-access-end-date'?: string,
	'start-date': string,
	'end-date': string,
	'new-message?'?: boolean,
	'messaging?'?: boolean,
	'send-messages?'?: boolean,
}

export type MessagesResponse = {
	'message-id': number,
	'unread?'?: boolean,
	'message': string,
	'sender-name': string,
	'send-datetime': string,
	'sender-type': string,
}