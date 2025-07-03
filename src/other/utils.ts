import { DateTime } from "luxon";
import * as uuidLib from 'uuid';
import marked from 'marked';
import { AppState, FormDataPrefix, InstanceData } from "../models";
import { TranslationKey } from "../models/translation";
import { Store } from "vuex";

let storeRef: Store<AppState>;

export function setStore(store: any) {
	storeRef = store;
}

export const defaultInstanceId = '00000000-0000-0000-0000-000000000000';
export const instanceDataContentKeyPrefix = 'instanceData_';

export function delay(timeoutMs: number) {
	return new Promise(resolve => setTimeout(resolve, timeoutMs));
}

export function parseMarkdown(root: HTMLElement): string {
	let result = '';

	for (const node of root.childNodes) {
		if (node.nodeType === 1) {
			const element = node as HTMLElement;
			element.innerHTML = parseMarkdown(element);
			result += element.outerHTML;
		} else if (node.nodeType === 3) {
			const element = node as Text;

			if (element.textContent) {
				const parsed = marked(removeIndentation(element.textContent));
				result += parsed;
			}
		}
	}

	return result;
}

/**
 * Detect what indentation is used.
 * Will use first whitespace character(s) on the first line
 * that includes other characters than just whitespaces
 *
 * @param content The text block to detect indentation on
 * @param [defaultIndentation='	'] The character(s) to use as indentation of one level
 * @return string - one level of indent
 */
export function detectIndentation(content: string, defaultIndentation = '	'): string {
	// Loop through all rows and break on the first row with non-whitespace characters
	const contentLines = content.split(/\r|\n/);

	for (let i = 0; contentLines.length !== i; i++) {
		const contentLine = contentLines[i];

		if (contentLine.trim() === '') {
			continue;
		}

		let indentStr = '';

		for (let i2 = 0; contentLine[i2] !== undefined; i2++) {
			const character = contentLine[i2];

			if (character.trim() === '') {
				indentStr += character;
			} else {
				return indentStr;
			}
		}
	}

	return defaultIndentation;
}

/**
 * Remove first level of indent from content
 *
 * @param content Content to have its indentation removed
 * @return string
 */
export function removeIndentation(content: string): string {
	const indentStr = detectIndentation(content);
	const contentLines = content.split(/\r|\n/);
	let returnStr = '';

	for (let i = 0; contentLines.length !== i; i++) {
		const contentLine = contentLines[i];

		if (contentLine.substring(0, indentStr.length) === indentStr) {
			returnStr += contentLine.substring(indentStr.length) + '\n';
		} else {
			returnStr += contentLine + '\n';
		}
	}

	return returnStr;
}

export function isMobile(): boolean {
	if (/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)) {
		return true
	} else {
		return false
	}
}

export async function logout() {
	await fetch('/api/logout', { method: 'POST', credentials: 'include' });
	window.location.href = '/';
}

export function createWorksheetContentKey(instanceId: string) {
	return `${instanceDataContentKeyPrefix}${instanceId}`;
}

export function isoToShortMonth(date: string, options?: { lowerCase: boolean }) {
	options = options ?? { lowerCase: true };

	const monthsThreeLetterSe = [
		storeRef.getters.getTranslation(TranslationKey.general_monthJan),
		storeRef.getters.getTranslation(TranslationKey.general_monthFeb),
		storeRef.getters.getTranslation(TranslationKey.general_monthMar),
		storeRef.getters.getTranslation(TranslationKey.general_monthApr),
		storeRef.getters.getTranslation(TranslationKey.general_monthMay),
		storeRef.getters.getTranslation(TranslationKey.general_monthJun),
		storeRef.getters.getTranslation(TranslationKey.general_monthJul),
		storeRef.getters.getTranslation(TranslationKey.general_monthAug),
		storeRef.getters.getTranslation(TranslationKey.general_monthSep),
		storeRef.getters.getTranslation(TranslationKey.general_monthOct),
		storeRef.getters.getTranslation(TranslationKey.general_monthNov),
		storeRef.getters.getTranslation(TranslationKey.general_monthDec),
	];
	const dateObj = DateTime.fromISO(date);

	const monthStr = monthsThreeLetterSe[dateObj.month - 1];

	return options.lowerCase ? monthStr.toLowerCase() : monthStr;
}

export function isoToShortWeekday(date: string) {
	const weekdays = [
		storeRef.getters.getTranslation(TranslationKey.general_MondayShort2),
		storeRef.getters.getTranslation(TranslationKey.general_TuesdayShort2),
		storeRef.getters.getTranslation(TranslationKey.general_WednesdayShort2),
		storeRef.getters.getTranslation(TranslationKey.general_ThursdayShort2),
		storeRef.getters.getTranslation(TranslationKey.general_FridayShort2),
		storeRef.getters.getTranslation(TranslationKey.general_SaturdayShort2),
		storeRef.getters.getTranslation(TranslationKey.general_SundayShort2),
	];
	const dateObj = DateTime.fromISO(date);

	return weekdays[dateObj.weekday - 1];
}

export function isoToShortWeekdayDateShortMonth(date: string) {
	const dateObj = DateTime.fromISO(date);

	return `${isoToShortWeekday(date)} ${dateObj.day} ${isoToShortMonth(date)}`;
}

export function isoToDateShortMonth(date: string) {
	const dateObj = DateTime.fromISO(date);

	return `${dateObj.day} ${isoToShortMonth(date)}`;
}

export function isoToWeekdayDateMonth(date: string) {
	const dateObj = DateTime.fromISO(date);
	const locale = storeRef.getters.getLocale();
	const result = dateObj.toLocaleString({ locale, weekday: 'long', day: 'numeric', month: 'long' });
	const resultFirstUppercase = result[0].toUpperCase() + result.slice(1);

	return resultFirstUppercase;
}

export function isoToDayOfMonthShortMonth(date: string) {
	const dateObj = DateTime.fromISO(date);

	return `${dateObj.day} ${isoToShortMonth(date)}`;
}

export function isSectionEditable(htmlElement: HTMLElement): boolean {
	const hasEditableAttribute = htmlElement.hasAttribute('editable');
	const hasElizaElementThatRequiresEditable = !!htmlElement.querySelectorAll([
		'problem-solving-list',
		'problem-solving',
		'alcohol-list',
		'exposure-list',
	].join(',')).length;

	return hasEditableAttribute || hasElizaElementThatRequiresEditable;
}

export function isSectionEditableNoToggle(htmlElement: HTMLElement): boolean {
	// const hasElizaElementThatRequiresEditableNoToggle = !!htmlElement.querySelectorAll([
	// 	''
	// ].join(',')).length;

	// return hasElizaElementThatRequiresEditableNoToggle;

	return false;
}

export function isNativeInput(element: HTMLElement) {
	return ['INPUT', 'TEXTAREA', 'SELECT'].includes(element.nodeName);
}

export function getName(htmlElement: HTMLElement): string | null {
	let name;
	if (isNativeInput(htmlElement)) {
		const nativeInputElement = htmlElement as HTMLInputElement;
		name = nativeInputElement.name;
	} else {
		name = htmlElement.getAttribute('name');
	}

	return name;
}

export function getTagValue(tagKey: string, tags: string[]): string | undefined {
	for (const tag of tags) {
		if (tag === tagKey) return '';

		const equalSignIndex = tag.indexOf('=');

		if (equalSignIndex === -1) continue;

		const key = tag.substr(0, equalSignIndex);
		const value = tag.substr(equalSignIndex + 1);

		if (key === tagKey) {
			return value.replace('-', ' ');
		}
	}

	return undefined;
}

export function readFileAsText(file: Blob): Promise<string> {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = e => resolve(e.target?.result as string);
		reader.onerror = e => reject(e.target?.error);
		reader.readAsText(file);
	});
}

export class FileLineReader {
	private file: Blob;
	private fileReader?: ReadableStreamDefaultReader;
	private buffer: string = '';
	private linesBuffer: string[] = [];
	private eof: boolean = false;

	constructor(file: Blob) {
		this.file = file;
	}

	async next(): Promise<{ eof: boolean, line?: string }> {
		if (!this.fileReader) this.fileReader = this.file.stream().getReader();

		if (this.eof) {
			return { eof: this.eof };
		}

		if (this.linesBuffer.length) {
			return { eof: false, line: this.linesBuffer.splice(0, 1)[0] };
		}

		try {
			const { done, value } = await this.fileReader?.read();

			if (done) {
				const line = this.buffer;
				this.buffer = '';
				this.eof = true;

				return { eof: false, line };
			}

			const lines = (new TextDecoder())
				.decode(value)
				.replace(/\r\n/g, '\n')
				.split('\n');

			// console.log(`Read ${lines.length} from file`);

			// Append first line (or part of line) to buffer
			this.buffer += lines.splice(0, 1)[0];

			// Check if we got a \n, in that case the buffer is a complete line
			if (lines.length) {
				const line = this.buffer;
				this.buffer = '';

				for (let i = 0; i < lines.length; i++) {
					// Last part is not a complete line, set in buffer
					if (i === lines.length - 1) {
						this.buffer = lines[i];
						break;
					}

					// Add complete lines to line buffer
					this.linesBuffer.push(lines[i]);

					// Yeild
					if (i % 1000 === 0) await new Promise(res => setTimeout(res, 0));
				}

				return { eof: this.eof, line };
			}

			// Did not get a \n, we need to read more from stream
			return await this.next();
		} catch (_err) {
			const err = _err as Error;
			console.log('Got error while reading file stream, err: ' + err.message)
			this.eof = true;
			return { eof: this.eof };
		}
	}
}

/**
 * NOTE: Expects file to be read line by line and have to form.
 * ndjson would be a better format but not possible to export that from db
 * [
 *   {
 *     "key": "value"
 *   },
 *   {
 *     "key": "value"
 *   }
 * ]
 */
export class DbJsonReader {
	private lineReader: FileLineReader;

	constructor(file: Blob) {
		this.lineReader = new FileLineReader(file);
	}

	async next(): Promise<{ eof: boolean, jsonObj?: unknown }> {
		let eof = false;
		let line: string | undefined;
		let jsonStr = '';

		({ eof, line } = await this.lineReader.next());
		while (!eof) {
			const trimmedLine = line?.trim();

			if (trimmedLine === '}' || trimmedLine === '},' || trimmedLine === '} ,') {
				jsonStr += '}';

				const jsonObj = JSON.parse(jsonStr);
				jsonStr = '';

				return { eof: false, jsonObj };
			} else if (trimmedLine === '{' || trimmedLine === ', {') {
				jsonStr += '{';
			} else if (jsonStr) {
				jsonStr += trimmedLine;
			}

			({ eof, line } = await this.lineReader.next());
		}

		return { eof: true };
	}
}

export function parseContentKey(key: string): { prefix: string, uuid: string } {
	const uuidLength = 36; // eg: '4f23e4e8-12da-4899-9b8b-649737c839ea';
	const uuidIndex = key.length - uuidLength;
	let uuid: string = key.substring(uuidIndex);
	let prefix = key.substring(0, uuidIndex);

	if (!uuidLib.validate(uuid)) {
		prefix = '';
		uuid = '';
	}

	return { prefix, uuid };
}

export function parseFormData(instanceData: InstanceData): Record<string, string> {
	const result: Record<string, string> = {};

	for (const [key, value] of Object.entries(instanceData)) {
		if (key.startsWith(FormDataPrefix)) {
			const newKey = key.replace(FormDataPrefix, '');
			result[newKey] = value as string;
		}
	}

	return result;
}
