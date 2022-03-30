export type TranslationLanguage = string; // ISO 639-1
export type TranslationEntry = Record<TranslationLanguage, string>;

export enum TranslationKey {
	mainMenu_mainMenuLabel = 'mainMenu_mainMenuLabel',
	mainMenu_toolsLabel = 'mainMenu_toolsLabel',
	mainMenu_myPageLabel = 'mainMenu_myPageLabel',
}

export type Translations = Record<TranslationKey, TranslationEntry>;
