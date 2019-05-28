<template>
    <div>
        <div class="card" v-for="mod in modules" :key="mod.id">
            <h2>{{ mod.name }}</h2>

            <ul class="icon-list">
                <li v-for="(worksheets, group) in getGroupedWorksheets(mod)" :key="group">
                    <router-link v-for="ws in worksheets" :key="ws.id" :to="`/worksheet/${mod.id}/${ws.id}`">
                        <component :is="getIcon(ws)" v-if="getIcon(ws)" />
                        {{ ws.name }}
                    </router-link>
                </li>
            </ul>
        </div>
    </div>
</template>

<script lang="ts">
import { Component, Vue, Prop } from 'vue-property-decorator';

import PaperclipColor from '@/assets/icons/1color.svg';
import PaperclipGray from '@/assets/icons/1grey.svg';
import SunGray from '@/assets/icons/2grey.svg';
import SunColor from '@/assets/icons/2color.svg';
import PenColor from '@/assets/icons/3color.svg';
import PenGray from '@/assets/icons/3grey.svg';
import ScissorColor from '@/assets/icons/2_5color.svg';
import ScissorGray from '@/assets/icons/2_5grey.svg';
import TapeColor from '@/assets/icons/4color.svg';
import TapeGray from '@/assets/icons/4grey.svg';
import PartyColor from '@/assets/icons/5color.svg';
import PartyGray from '@/assets/icons/5grey.svg';
import GlobeColor from '@/assets/icons/6color.svg';
import GlobeGray from '@/assets/icons/6grey.svg';
import KeyboardColor from '@/assets/icons/7color.svg';
import KeyboardGray from '@/assets/icons/7grey.svg';
import KeyColor from '@/assets/icons/8color.svg';
import KeyGray from '@/assets/icons/8grey.svg';

import Module from '@/models/Module';
import WorksheetOverview from '@/models/WorksheetOverview';

@Component({
    components: {
        PaperclipColor,
        PaperclipGray,
        SunColor,
        SunGray,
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
    },
})
export default class ModulesListView extends Vue {
    @Prop()
    private modules!: Module[];

    public getGroupedWorksheets(mod: Module): any {
        return mod.worksheets.reduce((acc: any, curr) => {
            const group = curr.tags.find((t) => t.startsWith('group='));
            const actualGroup = group || 'nogroup';

            if (!(actualGroup in acc)) {
                acc[actualGroup] = [];
            }

            acc[actualGroup].push(curr);

            return acc;
        }, {});
    }

    public getIcon(ws: WorksheetOverview): Vue.Component | null {
        const icon = ws.tags.map((t) => t.split('=')).find((t) => t[0] === 'icon');

        if (!icon) {
          console.log('No icon found');
          return null;
        }

        // TODO: Check if the worksheet is unlocked and return an icon in
        // the correct color scale

        switch (icon[1]) {
        case 'paperclip':
            return PaperclipColor;
        case 'sun':
            return SunColor;
        case 'pencil':
            return PenGray;
        case 'scissor':
            return ScissorGray;
        case 'tape':
            return TapeGray;
        case 'scissor':
            return ScissorGray;
        case 'party':
            return PartyGray;
        case 'globe':
            return GlobeGray;
        case 'keyboard':
            return KeyboardGray;
        case 'key':
            return KeyGray;
        }

        return {};
    }
}
</script>

<style lang="scss">
@import '@/assets/style.scss';

.icon-list {
  list-style: none;
  margin: 0 0 30px 0;
  padding: 0;
}

.icon-list li {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 30px;
  font-size: 14px;
  text-align: center;
}

.icon-list li a {
  display: flex;
  align-items: center;
  flex-direction: column;
  margin: 0 20px;
  color: #139CA6;
}

.icon-list li a.locked {
  color: #999;
}
</style>
