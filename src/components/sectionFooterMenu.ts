import eventBus from '../other/eventBus';
import { SectionFooterMenuItem, SectionFooterMenuItemId } from '../models';

const template = `
	<div v-if="menuItems.length" class="section-footer-menu">
		<div class="menu-items d-flex cursor-pointer">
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
	sectionIndex: number,
	selectedId: SectionFooterMenuItemId | null,
	menuItems: SectionFooterMenuItem[],
};

export default {
    props: {
		index: Number,
	},
	template,
	data: (): Data => {
		return {
			sectionIndex: 0,
			selectedId: null,
			menuItems: [],
		}
	},
	created() {
		const that = this as unknown as Data;
		const thatAny = this as any;
		that.sectionIndex = thatAny.index;

		eventBus.$on('sectionFooterMenuSet', thatAny.onSet);
	},
	mounted() {
	},
	destroyed() {
		const that = this as any;
		eventBus.$off('sectionFooterMenuSet', that.onSet);
	},
	methods: {
		onSet(sectionIndex: number, menuItems: SectionFooterMenuItem[], selectedId: SectionFooterMenuItemId) {
			const that = this as unknown as Data;

			if (String(sectionIndex) !== String(that.sectionIndex)) return;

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
