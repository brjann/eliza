import eventBus from '../other/eventBus';
import { SectionFooterMenuItem, SectionFooterMenuItemId } from '../models';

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
	selectedId: SectionFooterMenuItemId | null,
	menuItems: SectionFooterMenuItem[],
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
		eventBus.$on('sectionFooterMenuSet', that.onSet);
	},
	destroyed() {
		const that = this as any;
		eventBus.$off('sectionFooterMenuSet', that.onSet);
	},
	methods: {
		onSet(menuItems: SectionFooterMenuItem[], selectedId: SectionFooterMenuItemId) {
			const that = this as unknown as Data;
			that.menuItems = menuItems;
			that.selectedId = selectedId;
		},
		onMenuItemClicked(menuItem: SectionFooterMenuItem) {
			const that = this as unknown as Data;

			if (that.selectedId !== menuItem.id) {
				that.selectedId = menuItem.id;
				eventBus.$emit('sectionFooterMenuSelected', menuItem.id);
			}
		},
		isSelected(menuItem: SectionFooterMenuItem): boolean {
			const that = this as unknown as Data;
			return that.selectedId === menuItem.id;
		},
		menuItemClasses(menuItem: SectionFooterMenuItem): string[] {
			if (this.isSelected(menuItem)) {
				return ['bg-c-blue-dark']
			} else {
				return ['bg-c-blue-medium'];
			}
		},
		displayIconClasses(menuItem: SectionFooterMenuItem): string[] {
			if (this.isSelected(menuItem)) {
				return ['filter-white']
			} else {
				return ['filter-blue-dark', 'opacity-65'];
			}
		},
		displayTextClasses(menuItem: SectionFooterMenuItem): string[] {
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
