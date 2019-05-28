# Generellt

Varje "treatment_content" blir en ikon i listan i huvudspåret. Varje modul blir ett eget "kort" (alltså en sektion med vit baksida). "Inför behandlingen" är t ex Välkommen-modulen.

## Tags

### group

Används endast för att gruppera saker, grupper med samma namn hamnar på samma **rad**. Används t ex så här:

    group=1

### icon

Används för att bestämma vilken ikon som övningen skall ha i listan. Lista på ikonvalen finns här: https://github.com/brjann/bass4_eliza/blob/master/src/components/ModulesListView.vue#L95

Används på samma sätt som group typ, exempel:

    icon=pencil

### type

Det finns i dagsläget endast två typer:

#### carousel

Används för "vanliga" övningar, flera kort som det går att klicka sig fram och tillbaka mellan.

#### key-exercise

Används för nyckelövningar, då använder den olika komponenter i innehållet för hur innehållet ska rendreras. Huvudskillnaden är att nyckelövningar scrollas nedåt och karusellen åt sidan.

## Content

Content i treatment containers skrivs om till HTML i Eliza och fungerar lite annorlunda beroende på vilken "type" som specificerats ovan.

### carousel

Vanlig markdown funkar direkt ut ur boxen, utanför sektionerna. Förutom markdown finns speciellt stöd för dessa HTML-element:

    <section>
    	**Fetare text i början på kortet**

    	Bildar ett "kort", en sektion med vit bakgrund. Detta kort tar upp hela sidans höjd.
    </section>

Alla andra HTML-element med speciella funktioner måste ligga inuti en section.

Denna konfiguration gör att när knappen trycks på, tas användaren till nästa sektion

    <section><button>knapp</button></section>

Visa en tipsruta (sektion i sektionen med blåish bakgrund)

    <section>
    	<div class="tip">Tips!</div>
    </section>

### key-exercise

Vanlig markdown funkar direkt ut ur boxen, utanför sektionerna. Förutom markdown finns speciellt stöd för dessa HTML-element:

```HTML
# Första rubriken

<section>
  Här är en beskrivande text om just den här sektionen.

	Här är två olika textinputs som kan spara och hämta data.

  <input type="text" name="bosse">
  <input type="text" name="lasse">

	Här under är ett litet tips, som alltid är utfällt:

  <div class="tip">
    <span>En liten rubrik</span>
    <div>Innehållet i tipset</div>
  </div>

	Ytterliggare ett tips, men innehållet i tipset går att fälla ut och in

	<div class="tip" data-expandable>
		<span>En liten rubrik</span>
		<div>Innehållet i tipset</div>
	</div>

	Här nedan visas en knapp som sparar innehållet i de två inputsen ovan

	<button data-inputs="bosse,lasse">Spara</button>
</section>

# Ytterliggare en rubrik

<section>
  vanlig text
</section>
```

#### Bild högst upp

För att visa en bild högst upp i en modul, gör följande:

    <img src="bildlänk" alt="Beskrivning av bilden">
