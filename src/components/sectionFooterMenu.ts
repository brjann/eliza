import eventBus from '../other/eventBus';
import { SectionFooterMenuItem, SectionFooterMenuItemId } from '../models';

const template = `
	<div v-if="menuItems.length" class="section-footer-menu">
		<div class="menu-items d-flex cursor-pointer bg-c-blue-medium">
			<div
				v-for="menuItem in menuItems"
				class="menu-item flex-grow-1 text-center m-2 font-weight-bold d-flex justify-content-center align-items-center"
				@click="onMenuItemClicked(menuItem)"
			>
				<button class="menu-item-button no-button d-flex align-items-center justify-content-center" :class="[ ...menuItemButtonClasses(menuItem) ]">
					<img
						:src="menuItem.displayIcon"
						class="mr-2"
						:class="[ ...displayIconClasses(menuItem) ]"
						style="width: 1.6rem; height: 1.6rem;"
					/>
					<span
						:class="[ ...displayTextClasses(menuItem) ]"
					>
						{{ menuItem.displayText }}
					</span>
				</button>
			</div>

			<div class="background" :style="{ width: calcBackgroundWidth(), left: calcBackgroundLeft() }"></div>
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
			const thatAny = this as any;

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
		menuItemButtonClasses(menuItem: SectionFooterMenuItem): string[] {
			if (this.isSelected(menuItem)) {
				return ['selected'];
			} else {
				return [];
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
		},
		calcBackgroundWidth(): string {
			const that = this as unknown as Data;
			if (!that.menuItems.length) return '0';

			const percentage = 100 / that.menuItems.length;
			return `${percentage}%`;
		},
		calcBackgroundLeft(): string {
			const that = this as unknown as Data;
			if (!that.menuItems.length || !that.selectedId) return '0';

			const index = that.menuItems.findIndex(m => m.id === that.selectedId);
			const percentage = that.menuItems.length ? 100 * ((index) / that.menuItems.length) : 0;
			return `${percentage}%`;
		}
	},
	computed: {
	},
	components: {
	},
};
