import PaperclipColor from '@/assets/icons/paperclipColor.svg';
import PaperclipGray from '@/assets/icons/paperclipGrey.svg';
import SunGray from '@/assets/icons/sunGrey.svg';
import SunColor from '@/assets/icons/sunColor.svg';
import PenColor from '@/assets/icons/penColor.svg';
import PenGray from '@/assets/icons/penGrey.svg';
import ScissorColor from '@/assets/icons/scissorColor.svg';
import ScissorGray from '@/assets/icons/scissorGrey.svg';
import TapeColor from '@/assets/icons/tapeColor.svg';
import TapeGray from '@/assets/icons/tapeGrey.svg';
import PartyColor from '@/assets/icons/partyColor.svg';
import PartyGray from '@/assets/icons/partyGrey.svg';
import GlobeColor from '@/assets/icons/globeColor.svg';
import GlobeGray from '@/assets/icons/globeGrey.svg';
import KeyboardColor from '@/assets/icons/keyboardColor.svg';
import KeyboardGray from '@/assets/icons/keyboardGrey.svg';
import KeyColor from '@/assets/icons/keyColor.svg';
import KeyGray from '@/assets/icons/keyGrey.svg';

import { Module, WorksheetOverview, ProgressData } from '@/models';

/**
 * Get formatted modules
 *
 * At the moment only unlocked is added
 *
 * @param modules The modules to be formatted
 * @param progressData Progress data to determine unlocked status
 */
export function getFormattedModules(modules: Module[], progressData: ProgressData): Module[] {
	// Set unlocked status on worksheets
	let previousWorksheet: string;
	modules.forEach((module, moduleIdx) => {
		module.worksheets.forEach((worksheet, wsIdx) => {

			// First worksheet in first module is always unlocked
			if (moduleIdx === 0 && wsIdx === 0) {
				worksheet.unlocked = true;
			}

			// If the previous worksheet is unlocked in the progressData,
			// the current worksheet should also be unlocked here
			for (const moduleId of Object.keys(progressData.modules)) {
				const worksheets = progressData.modules[moduleId];

				if (worksheets.includes(previousWorksheet)) {
					worksheet.unlocked = true;
				}
			}

			// If it haven't been unlocked by now, it should not be
			if (worksheet.unlocked === undefined) {
				worksheet.unlocked = false;
			}

			previousWorksheet = worksheet.namespace;
		});
	});

	return modules;
}

export function getGroupedWorksheets(mod: Module): WorksheetOverview {
	// Make sure all worksheets belongs to a group
	return mod.worksheets.reduce((acc: any, curr) => {
		const group = curr.tags.find(t => t.startsWith('group=')) || 'nogroup';

		if (!(group in acc)) {
			acc[group] = [];
		}

		acc[group].push(curr);

		return acc;
	}, {});
}

export function getWsIcon(ws: WorksheetOverview): Vue.Component | null {
	// Get what icon is set in the tags section in the admin
	const icon = ws.tags.map(t => t.split('=')).find(t => t[0] === 'icon');

	if (!icon) {
		return null;
	}

	switch (icon[1]) {
		case 'paperclip': return ws.unlocked ? PaperclipColor : PaperclipGray;
		case 'sun': return ws.unlocked ? SunColor : SunGray;
		case 'pencil': return ws.unlocked ? PenColor : PenGray;
		case 'scissor': return ws.unlocked ? ScissorColor : ScissorGray;
		case 'tape': return ws.unlocked ? TapeColor : TapeGray;
		case 'scissor': return ws.unlocked ? ScissorColor : ScissorGray;
		case 'party': return ws.unlocked ? PartyColor : PartyGray;
		case 'globe': return ws.unlocked ? GlobeColor : GlobeGray;
		case 'keyboard': return ws.unlocked ? KeyboardColor : KeyboardGray;
		case 'key': return ws.unlocked ? KeyColor : KeyGray;
	}

	return null;
}

export const iconComponents = {
	PaperclipColor,
	PaperclipGray,
	SunGray,
	SunColor,
	PenColor,
	PenGray,
	ScissorColor,
	ScissorGray,
	TapeColor,
	TapeGray,
	PartyColor,
	PartyGray,
	GlobeColor,
	GlobeGray,
	KeyboardColor,
	KeyboardGray,
	KeyColor,
	KeyGray,
};
