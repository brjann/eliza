<template>
  <div class="container">
    <div class="card" v-for="mod in modules" :key="mod.id">
      <h2>{{ mod.name }}</h2>

      <ul class="icon-list">
        <li v-for="(worksheets, group) in getGroupedWorksheets(mod)" :key="group">
          <router-link v-for="ws in worksheets" :key="ws.id" :to="`/worksheet/${mod.id}/${ws.id}`">
            <component :is="getIcon(ws)" />
            {{ ws.name }}
          </router-link>
        </li>
      </ul>
    </div>

    <div class="card">
      <h2>Inför behandlingen</h2>
      
      <ul class="icon-list">
        <li>
          <div>
            <PaperclipColor />
            Så fungerar det
          </div>

          <div class="locked">
            <SunGray />
            Värderingar
          </div>
        </li>

        <li>
          <div class="locked">
            <PenGray />
            Beteendemål
          </div>
        </li>
      </ul>
    </div>

    <div class="card inactive">
      <h2>Kroppen och måendet</h2>
      
      <ul class="icon-list">
        <li>
          <div class="locked">
            <img src="/icons/2_5grey.svg">
            Kroppen och måendet
          </div>
        </li>

        <li>
          <div>
            <img src="/icons/4grey.svg">
            Hälsosamma beteenden
          </div>

          <div class="locked">
            <img src="/icons/5grey.svg">
            Dela upp ett problem
          </div>
        </li>
      </ul>
    </div>
  </div>
</template>

<script lang="ts">
import { Component, Vue } from 'vue-property-decorator';
import PaperclipColor from '@/assets/icons/1color.svg';
import PaperclipGray from '@/assets/icons/1grey.svg';
import SunGray from '@/assets/icons/2grey.svg';
import SunColor from '@/assets/icons/2color.svg';
import PenColor from '@/assets/icons/3color.svg';
import PenGray from '@/assets/icons/3grey.svg';

import modulesService from '@/services/modulesService';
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
  },
})
export default class Home extends Vue {
  private modules: any[] = [];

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

  public getIcon(ws: WorksheetOverview): Vue.Component {
    const icon = ws.tags.map((t) => t.split('=')).find((t) => t[0] === 'icon');

    if (!icon) {
      return {};
    }

    switch (icon[1]) {
      case 'paperclip':
        return PaperclipColor;
      case 'sun':
        return SunColor;
      case 'pencil':
        return PenGray;
    }

    return {};
  }

  public async mounted() {
    this.modules = await modulesService.getAll();
  }
}
</script>

<style lang="scss">
@import '../assets/style.scss';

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

