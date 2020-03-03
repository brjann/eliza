//@ts-ignore
import offline from 'v-offline';

import eventBus from '../other/eventBus';

type Data = {
    isOnline: boolean,
}

const template = /*html*/`
    <div>
        <offline @detected-condition="handleConnectivityChange">
        </offline>

        <div v-if="!isOnline" class="offline-overlay overlay" style="z-index: 25;">
            <p class="content text-center">
                Saknar internetanslutning, dina osparade ändringar kan gå förlorade.
                Vänta tills du har anslutning igen och spara då dina osparade ändringar.
            </p>
        </div>
    </div>`;

export default {
    template,
    components: {
        offline,
    },
    data: (): Data => {
        return {
            isOnline: true,
        }
    },
    methods: {
        handleConnectivityChange(status: boolean) {
            const that = this as unknown as Data;

            that.isOnline = status;
        },
        onNetworkConnectivityIssues() {
            const that = this as unknown as Data;

            that.isOnline = false;
        },
        onNetworkConnectivityRestored() {
            const that = this as unknown as Data;

            that.isOnline = true;
        },
    },
    created() {
        const thatAny = this as any;

        eventBus.$on('networkConnectivityIssues', thatAny.onNetworkConnectivityIssues);
        eventBus.$on('networkConnectivityRestored', thatAny.onNetworkConnectivityRestored);
    },
    destoryed() {
        const thatAny = this as any;

        eventBus.$off('networkConnectivityIssues', thatAny.onNetworkConnectivityIssues);
        eventBus.$off('networkConnectivityRestored', thatAny.onNetworkConnectivityRestored);
    }
};
