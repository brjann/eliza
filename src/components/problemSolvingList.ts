//@ts-ignore
import { mapMultiRowFields } from 'vuex-map-fields';

import eventBus from '../other/eventBus';
import popup from './popup';
import popupPage from './popupPage';
import { ProblemSolvingFooterMenuItem, ProblemSolvingSolution, ProblemSolvingFooterMenuItemId } from '../models/problemSolvingModels';

enum FooterMenuItem {
	List,
	Pick,
};

type Data = {
	selectedFooterMenuItemId: ProblemSolvingFooterMenuItemId,
	showPopup: string,
	solutionToDelete: ProblemSolvingSolution | null,
	footerMenuItems: ProblemSolvingFooterMenuItem[],
	visibilityRoot: Element | null,
};

function createFooterMenuItems(labelList: string, labelPick: string): ProblemSolvingFooterMenuItem[] {
	return [
		{
			id: FooterMenuItem.List,
			displayText: labelList,
			displayIcon: 'icons/listBlack.svg'
		},
		{
			id: FooterMenuItem.Pick,
			displayText: labelPick,
			displayIcon: 'icons/checkBlack.svg'
		}
	];
}

function createTemplate() : string {
	const problemSovlingTemplate = /*html*/`
		<div :id="id" class="problemsolving" v-observe-visibility="{
			callback: visibilityChanged,
			intersection: {
				root: visibilityRoot,
				rootMargin: '-20% 0%',
				threshold: 0,
			}
		}">
			<p v-if="isListSelected()">
				{{ labelListIntro }}

				<input ref="addSolutionInput" class="mb-2 mt-3" type="text" :placeholder="labelSolutionInput" v-on:keypress.enter="addSolution"/>
			</p>
			<p v-else>
				{{ labelPickIntro }}
			</p>

			<div class="solution" :class="{ expanded: !isListSelected() }" v-for="solution in solutions">
				<div class="solution-inner-div">
					<span class="solution-summary py-2 px-4">{{ solution.summary }}</span>
				</div>

				<div v-if="!isListSelected()" class="solution-content mt-3">
					<div class="problemsolving-plan-div">
						<label>
							<p>{{ labelSolutionPros }}</p>
						</label>
						<input :placeholder="labelSolutionProsInput" v-model="solution.pros"/>

						<label>
							<p>{{ labelSolutionCons }}</p>
						</label>
						<input :placeholder="labelSolutionConsInput" v-model="solution.cons"/>

						<button v-if="hasSolutionChanged(solution)" class="btn btn-block btn-primary mt-4" @click="save()">Spara</button>
					</div>
				</div>
			</div>

			<!-- Confirm delete popup -->
			<popup id="confirmDelete" collapsable v-if="showPopup === 'confirmDelete'">
				<popup-page id="popup-page-0" slot=popupPageSlot>
					<p><strong>Ta bort lösning</strong></p>
					<p>
						Vill du verkligen ta bort din lösning?
					</p>
					<p>
						<button class="btn btn-block btn-primary" @click="confirmDeleteSolution">Ja</button>
						<button class="btn btn-block btn-primary" @click="onHidePopups">Nej</button>
					</p>
				</popup-page>
			</popup>
		</div>`;

	return problemSovlingTemplate;
}

export default {
	template: createTemplate(),
	props: {
		id: String,
		namespace: String,
		instanceId: String,
		sectionIndex: String,
		labelListIntro: {
			type: String,
			default: 'Skriv ned så många förslag du bara kan på lösningar till ditt problem.'
		},
		labelPickIntro: {
			type: String,
			default: 'Lista fördelar och nackdelar med de lösningar du har föreslagit, välj sen vilka du vill jobba vidare med!'
		},
		labelSolutionInput: {
			type: String,
			default: 'Skriv en lösning här'
		},
		labelSolutionPros: {
			type: String,
			default: 'Fördelar'
		},
		labelSolutionCons: {
			type: String,
			default: 'Fördelar'
		},
		labelSolutionProsInput: {
			type: String,
			default: 'Skriv fördelar här'
		},
		labelSolutionConsInput: {
			type: String,
			default: 'Skriv nackdelar här'
		},
		labelMenuList: {
			type: String,
			defaule: 'Lista'
		},
		labelMenuPick: {
			type: String,
			defaule: 'Välj'
		}
	},
	components: {
		popup,
		popupPage,
	},
	computed: {
		...mapMultiRowFields('problemSolving', [
			'solutions'
		]),
	},
	data: () : Data => {
		return {
			selectedFooterMenuItemId: FooterMenuItem.List,
			showPopup: '',
			solutionToDelete: null,
			footerMenuItems: [],
			visibilityRoot: document.getElementById('app'),
		};
	},
	methods: {
		async addSolution(event: any) {
			const summary = event.srcElement.value;
			if (!summary || !summary.trim()) return;

			// @ts-ignore
			this.$store.commit('problemSolving/addSolution', summary);
			await this.saveState();

			event.srcElement.value = '';
		},
		async deleteSolution(solution: any) {
			const that = this as any;
			const solutionIndex = that.solutions.indexOf(solution);
			if (solutionIndex === -1) return;

			that.solutionToDelete = solution;
			that.showPopup = 'confirmDelete';
		},
		async confirmDeleteSolution() {
			const that = this as any;

			if (!that.solutionToDelete) return;

			// @ts-ignore
			this.$store.commit('problemSolving/deleteSolution', that.solutionToDelete);
			await this.saveState();
			that.solutionToDelete = null;

			that.hideAllSolutions();
			that.onHidePopups();
		},
		async save() {
			await this.saveState();
		},
		onEnterNewSolution() {
			const that = this as any;

			eventBus.$emit('scrollToSection', that.sectionIndex);
			that.$refs.addSolutionInput.focus();
		},
		onHidePopups() {
			// @ts-ignore
			this.showPopup = '';
		},
		onFooterMenuSelected(menuItemId: ProblemSolvingFooterMenuItemId) {
			const that = this as unknown as Data;
			that.selectedFooterMenuItemId = menuItemId;
		},
		async saveState() {
			// @ts-ignore
			await this.$store.dispatch('problemSolving/save', { namespace: this.namespace, instanceId: this.instanceId });
		},
		isListSelected(): boolean {
			// Cannot check this in template for some reason
			const that = this as unknown as Data;
			return that.selectedFooterMenuItemId === FooterMenuItem.List;
		},
		hasSolutionChanged(solution: any): boolean {
			//return (solution.volatileData.solutionHash !== solutionHash(solution));
			return true;
		},
		visibilityChanged(isVisible: boolean, entry: any) {
			const that = this as unknown as Data;

			if (isVisible) {
				eventBus.$emit('problemSolvingFooterMenuSet', that.footerMenuItems, that.selectedFooterMenuItemId);
			} else {
				eventBus.$emit('problemSolvingFooterMenuSet', []);
			}
		},
	},
	async mounted() {
		const that = this as any;

		eventBus.$on('action_problemsolving_enter_new_solution', that.onEnterNewSolution);
		eventBus.$on('problemSolvingFooterMenuSelected', that.onFooterMenuSelected);
		eventBus.$on('hidepopups', that.onHidePopups);
	},

	async created() {
		const that = this as unknown as Data;

		// @ts-ignore
		that.footerMenuItems = createFooterMenuItems(this.labelMenuList, this.labelMenuPick);
	},

	destroyed() {
		const that = this as any;

		eventBus.$off('action_problemsolving_enter_new_solution', that.onEnterNewSolution);
		eventBus.$off('problemSolvingFooterMenuSelected', that.onFooterMenuSelected);
		eventBus.$off('hidepopups', that.onHidePopups);
	}
};
