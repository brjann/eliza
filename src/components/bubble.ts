import bubblePage from './bubblePage';
import eventBus from '../other/eventBus';

const template = /*html*/`
<div class="bubble" :class="{collapsable: collapsable}">
	<div class="bubble-top d-flex justify-content-between align-items-baseline" v-on:click="toggle">
		<p v-html="topText"></p>
		<img class="collapse-link" :class="{ 'rotate-180': expanded }" src="icons/downArrowDarkBlue.svg"/>
	</div>
	<div v-if="showContent" class="pb-4" v-touch:swipe.left.stop="swipeLeftHandler" v-touch:swipe.right.stop="swipeRightHandler" v-touch:moving.stop="" v-touch:start.stop="" v-touch:end.stop="">
		<slot v-for="page in pages" v-if="currentPage === page" :name="page"></slot>

		<div v-if="pages.length > 1" class="bubble-page-navigation d-flex justify-content-center">
			<button v-for="page in pages" class="bubble-page-navigation-element card-chooser" :class="{'active': page === currentPage}" @click="gotoPage(page)">
				&bullet;
			</button>
		</div>
	</div>
</div>`;

export default {
	props: {
		id: String,
		collapsable: Boolean,
		topText: String
	},
	template,
	data: () => {
		return {
			expanded: false,
			currentPage: '',
			collapseImageUrl: 'url(icons/downArrowActive.svg)',
		};
	},
	computed: {
		showContent() {
			const that = this as any;
			if (!that.collapsable || (that.collapsable && that.expanded)) {
				return true;
			} else {
				return false;
			}
		},
		upArrow() {
			const that = this as any;
			if (that.collapsable && that.expanded) {
				return true;
			} else {
				return false;
			}
		},
		downArrow() {
			const that = this as any;
			if (that.collapsable && !that.expanded) {
				return true;
			} else {
				return false;
			}
		},
		pages() : string[] {
			// @ts-ignore
			return Object.keys(this.$slots);
		},
	},
	methods: {
		toggle() {
			// @ts-ignore
			const that = this as any;
			that.expanded = !that.expanded;
		},
		nextPage() {
			const that = this as any;

			const currentIndex = that.pages.indexOf(that.currentPage);
			if (currentIndex === -1) return;

			const nextIndex = Math.min(currentIndex + 1, that.pages.length - 1);
			that.currentPage = that.pages[nextIndex];
		},
		prevPage() {
			const that = this as any;

			const currentIndex = that.pages.indexOf(that.currentPage);
			if (currentIndex === -1) return;

			const prevIndex = Math.max(currentIndex - 1, 0);
			that.currentPage = that.pages[prevIndex];
		},
		gotoPage(page: string) {
			const that = this as any;

			// If page is a number, convert it to the page name
			if (!isNaN(Number(page))) {
				const pageIndex: number = Math.min(Number(page) - 1, that.pages.length - 1);
				page = that.pages[pageIndex];
			}

			if (!that.pages.includes(page)) return;
			that.currentPage = page;
		},
		swipeLeftHandler() {
			this.nextPage();
		},
		swipeRightHandler() {
			this.prevPage();
		},
	},
	components: {
		bubblePage,
	},
	mounted() {
		const that = this as any;

		that.currentPage = that.pages[0] || '';
		eventBus.$on(`${that.id}-gotoBubblePage`, that.gotoPage);
	},
	destroyed() {
		const that = this as any;

		eventBus.$off(`${that.id}-gotoBubblePage`, that.gotoPage);
	}
};
