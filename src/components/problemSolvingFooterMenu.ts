import eventBus from '../other/eventBus';
import { ProblemSolvingFooterMenuItem, ProblemSolvingFooterMenuItemId } from '../models/problemSolvingModels';

const template = `
	<div v-if="menuItems.length" class="problemsolving-footer-menu order-3 order-sm-3 order-md-3 order-lg-3 order-xl-3 mb-5">
		<div class="d-flex">
			<div
				v-for="menuItem in menuItems"
				class="flex-grow-1 text-center p-4 font-weight-bold d-flex justify-content-center align-items-center"
				:class="[ ...menuItemClasses(menuItem) ]"
				@click="onMenuItemClicked(menuItem)"
			>
				<img
					:src="menuItem.displayIcon"
					class="mr-2"
					:class="[ ...displayIconClasses(menuItem) ]"
					style="width:1.7rem; height: 1.7rem;"
				/>
				<span
					:class="[ ...displayTextClasses(menuItem) ]"
				>
					{{ menuItem.displayText }}
				</span>
			</div>
		</div>
	</div>
`;

type Data = {
	selectedId: ProblemSolvingFooterMenuItemId | null,
	menuItems: ProblemSolvingFooterMenuItem[],
};

export default {
    props: {
	},
	template,
	data: (): Data => {
		return {
			selectedId: null,
			menuItems: [],
		}
	},
	mounted() {
		const that = this as any;
		eventBus.$on('problemSolvingFooterMenuSet', that.onSet);
	},
	destroyed() {
		const that = this as any;
		eventBus.$off('problemSolvingFooterMenuSet', that.onSet);
	},
	methods: {
		onSet(menuItems: ProblemSolvingFooterMenuItem[], selectedId: ProblemSolvingFooterMenuItemId) {
			const that = this as unknown as Data;
			that.menuItems = menuItems;
			that.selectedId = selectedId;
		},
		onMenuItemClicked(menuItem: ProblemSolvingFooterMenuItem) {
			const that = this as unknown as Data;

			if (that.selectedId !== menuItem.id) {
				that.selectedId = menuItem.id;
				eventBus.$emit('problemSolvingFooterMenuSelected', menuItem.id);
			}
		},
		isSelected(menuItem: ProblemSolvingFooterMenuItem): boolean {
			const that = this as unknown as Data;
			return that.selectedId === menuItem.id;
		},
		menuItemClasses(menuItem: ProblemSolvingFooterMenuItem): string[] {
			if (this.isSelected(menuItem)) {
				return ['bg-c-blue-dark']
			} else {
				return ['bg-c-blue-medium'];
			}
		},
		displayIconClasses(menuItem: ProblemSolvingFooterMenuItem): string[] {
			if (this.isSelected(menuItem)) {
				return ['filter-white']
			} else {
				return ['filter-blue-dark', 'opacity-65'];
			}
		},
		displayTextClasses(menuItem: ProblemSolvingFooterMenuItem): string[] {
			if (this.isSelected(menuItem)) {
				return ['c-white']
			} else {
				return ['c-blue-dark', 'opacity-65'];
			}
		}
	},
	computed: {
	},
	components: {
	},
};
