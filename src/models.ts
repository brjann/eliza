import { TranslationLanguage, Translations } from "./models/translation";

export const FormDataPrefix = 'formData-';

export interface APIContent {
	[key: string]: APIContentValues;
}

export interface APIContentValues {
	[key: string]: string;
}

export interface APIPUTContent {
	'data': APIContent;
}

export interface Module {
	id: number;
	name: string;
	worksheets: WorksheetOverview[];
}

export interface RawFormData {
	[key: string]: string;
}

export interface WorksheetData {
	[key: string]: RawFormData;
}

export interface WorksheetDetails {
	id: number;
	name: string;
	moduleId: number;
	namespace: string;
	tags: string[];
	text: string;
}

export interface WorksheetOverview {
	id: number;
	name: string;
	namespace: string;
	accessed?: boolean;
	tags: string[];
	completed: boolean;
	unlocked: boolean;
	moduleId: number;
	instances: InstanceProgressData[];
}

export interface InstanceProgressData {
	instanceId: string,
	instanceName: string,
	complete: boolean,
}

export type InstanceData = Record<string, string> & {
	complete?: boolean,
	currentSectionIndex?: number,
	instanceName?: string,
};

export interface NamespaceProgressData {
	instanceCounter?: number, // Always incremented when new instance is created, not reduced when instance is removed
	worksheetId: number,
	instances: InstanceProgressData[],
}
export interface ModuleProgressData {
	[namespace: string]: NamespaceProgressData[],
}

export interface ModulesProgressData {
	[moduleId: string]: ModuleProgressData
}

export type SectionFooterMenuItemId = string | number;

export type SectionFooterMenuItem = {
	id: SectionFooterMenuItemId,
	displayText: string,
	displayIcon: string,
};

export type ReviewInfo = {
	treatmentAccessId: string,
	userId: string,
};

export type SpecialContent = {
	myPage: WorksheetOverview | null,
};

export type TreatmentInfo = {
	startDate: string,
	endDate: string,
	lastLoginDate: string,
	limitedAccess: boolean,
	limitedAccessEndDate?: string,
	newMessage?: boolean,
	messaging?: boolean,
	sendMessages?: boolean,
};

export type Message = {
	messageId: number,
	unread?: boolean,
	message: string,
	senderName: string,
	sendDateTime: string,
	senderType: string,
};

export enum AppMode {
	Normal,
	Review,
};

export type Settings = {
	language: TranslationLanguage,
	translations: Translations,
};

export type AppState = {
	loaded: boolean,
	mode: AppMode,
	activeExerciseType: string,
	specialContent: SpecialContent,
	treatmentInfo: TreatmentInfo,
	privacyNoticeHtml: string,
	fakeNow: string,
	useFakeNow: boolean,
	isProfileMenuActive: boolean,
	numberOfNewMessages: number,
	settings: Settings,
	assessmentFeedbacks: AssessmentFeedback[],
	currentNamespace: string,
};

export type ActionData = {
	popupid?: string,
};

export type DateDisplay = {
	date: string,
	display: string
};

export type AssessmentFeedbackResponse = {
	[assessmentLabel: string]: {
		[index: string]: {
			[instrumentId: string]: {
				'answers/sums': {
					sum: number,
				} & { [key: string]: number },
				'answers/items-by-name': {
					[question: string]: string,
				},
			},
		}
	}
};


export type AssessmentFeedbackMapping = {
	name: string,
	assessmentLabel: string,
	assessmentIndex?: string,
	instrumentId: string,
	questions: ({
		id: string,
		text: string,
	} & { [key: string]: string | number })[],
};

export type AssessmentFeedbackQuestion = {
	id: string,
	text: string,
	answer: number,
} & { [key: string]: string | number };

export type AssessmentFeedback = {
	name: string,
	assessmentLabel: string,
	assessmentIndex: string,
	instrumentId: string,
	questions: AssessmentFeedbackQuestion[],
}

