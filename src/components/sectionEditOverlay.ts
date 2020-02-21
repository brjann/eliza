import eventBus from '../other/eventBus';

type Data = {
    sectionIndex: number,
    isVisible: boolean,
};

const template = /*html*/`
    <div v-if="isVisible" class="section-edit-overlay overlay">
    </div>`;

export default {
    props: {
        index: Number
    },
    template,
    components: {
    },
    data: (): Data => {
        return {
            sectionIndex: 0,
            isVisible: false,
        }
    },
    methods: {
        onSetVisible(sectionIndex: number, isVisible: boolean) {
            const that = this as unknown as Data;

            if (String(that.sectionIndex) !== String(sectionIndex)) return;

            that.isVisible = isVisible;
        }
    },
    computed: {
    },
    created() {
        const that = this as unknown as Data;
        const thatAny = this as any;

        that.sectionIndex = thatAny.index;

        eventBus.$on('sectionEditOverlaySetVisible', thatAny.onSetVisible);
    },
    destroyed() {
        const thatAny = this as any;

        eventBus.$on('sectionEditOverlaySetVisible', thatAny.onSetVisible);
    },
};
