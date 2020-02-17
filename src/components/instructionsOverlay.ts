//@ts-ignore
import offline from 'v-offline';

type Data = {
    isVisible: boolean,
    showOnceId: string,
    showOnce: boolean,
};

const template = /*html*/`
    <div v-if="isVisible" class="instructions-overlay overlay" @click="close" v-touch:swipe="close">
        <img src="icons/close.svg" alt="Stäng" class="icon-popup-close mt-3 mr-3"/>
        <div class="content">
            <slot></slot>
        </div>
    </div>`;

export default {
    props: {
        id: String,
        once: Boolean,
    },
    template,
    components: {
        offline,
    },
    data: (): Data => {
        return {
            isVisible: false,
            showOnceId: '',
            showOnce: false,
        }
    },
    methods: {
        close() {
            const that = this as unknown as Data;
            that.isVisible = false;

            if (that.showOnce && that.showOnceId) {
                localStorage.setItem(that.showOnceId, 'true');
            }

            // @ts-ignore
            this.$emit('click');
        }
    },
    computed: {
    },
    created() {
        const that = this as unknown as Data;
        const thatAny = this as any;

        that.showOnce = !!thatAny.once;
        that.showOnceId = thatAny.id;

        if (that.showOnce && !localStorage.getItem(that.showOnceId)) {
            that.isVisible = true;
        }
    }
};
