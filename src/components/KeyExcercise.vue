<template>
  <div ref="container">
    <!--<div v-for="(section, index) in sections" :key="index">
      <div class="header">
        {{ section.title }}
      </div>

      <div class="container">
        <div class="card" :ref="`ref${index}`">
        </div>
      </div>
    </div>-->
  </div>
</template>

<script lang="ts">
import { Component, Vue } from 'vue-property-decorator';
import showdown from 'showdown';
import WorksheetDetails from '@/models/Worksheet';

@Component({})
export default class KeyExcercise extends Vue {
  public worksheet: WorksheetDetails | null = null;

  private converter: showdown.Converter = new showdown.Converter();
  private sections: any[] = [];

  public async mounted() {
    if (this.worksheet === null) {
      return;
    }

    const element = this.$refs.container as HTMLElement;
    element.innerHTML = this.converter.makeHtml(this.worksheet.text);

    element.querySelectorAll('h1').forEach((header) => {
      // Setup header
      const transformedHeader = document.createElement('div');
      transformedHeader.classList.add('header');
      transformedHeader.id = `eliza_${header.id}`;
      transformedHeader.innerText = header.innerText;

      element.replaceChild(transformedHeader, header);

      // Setup card
      const section = transformedHeader.nextElementSibling;

      if (section === null || section.tagName.toLowerCase() !== 'section') {
        // How to handle this?
        return;
      }

      const card = document.createElement('div');
      card.classList.add('card');
      card.innerHTML = this.converter.makeHtml(section.innerHTML);

      // Setup card buttons and inputs
      const buttons = card.querySelectorAll('button');
      
      buttons.forEach((btn) => {
        btn.classList.add('btn', 'btn-block', 'btn-primary');
      });

      // Last button activates next card and smoothly scrolls to it
      buttons[buttons.length - 1].addEventListener('click', (event) => {
        event.preventDefault();
        alert(buttons[buttons.length - 1].textContent);
      });

      const container = document.createElement('div');
      container.classList.add('container');
      container.appendChild(card);

      element.replaceChild(container, section);
    });
  }
}
</script>

<style>
</style>
