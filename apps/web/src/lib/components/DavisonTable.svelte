<script lang="ts">
  import type { DavisonChart } from '@dodicisegni/core';
  import type { Evidenza } from '#lib/evidenza.svelte.js';
  import { formatDegrees, formatLocalInstant, formatMinutes, formatSignDegree } from '#lib/format.js';
  import { SIGN_GLYPH, SIGN_LABEL } from '@dodicisegni/ruota';
  import AngleTable from './AngleTable.svelte';
  import AspectTable from './AspectTable.svelte';
  import BodyTable from './BodyTable.svelte';

  /**
   * Il tema di relazione di Davison: prima i passi del metodo, coi loro
   * numeri, perché si rifaccia il conto; poi la figura, con le tabelle del tema.
   */
  interface Props {
    davison: DavisonChart;
    /** Condivisa con la ruota: vedi `evidenza.svelte.ts`. */
    evidenza: Evidenza;
  }

  let { davison, evidenza }: Props = $props();
  const figura = $derived(davison.chart);
  const correzione = $derived(davison.midheavenCorrection);

  const coordinata = (valore: number, positivo: string, negativo: string): string =>
    `${formatDegrees(Math.abs(valore))} ${valore >= 0 ? positivo : negativo}`;
</script>

<section>
  <h3 class="titolo-sezione" id="titolo-tema-davison">Il tema di Davison</h3>
  <dl class="metodo">
    <dt>Luogo medio</dt>
    <dd>
      {coordinata(davison.place.latitude, 'N', 'S')}, {coordinata(davison.place.longitude, 'E', 'O')}
      <span class="tenue">(media aritmetica delle coordinate)</span>
    </dd>
    <dt>Istante medio</dt>
    <dd>
      {formatLocalInstant(davison.meanMoment.localMeanTime)} tempo medio locale
      <span class="tenue">({formatLocalInstant(davison.meanMoment.utc)} UT)</span>
    </dd>
    {#if correzione}
      <dt>Medio Cielo voluto</dt>
      <dd>
        {formatSignDegree(correzione.target.signDegree)} <span class="glifo-piccolo">{SIGN_GLYPH[correzione.target.sign]}</span>
        {SIGN_LABEL[correzione.target.sign]}
        <span class="tenue">
          (punto medio dei due natali; all'istante medio il Medio Cielo era
          {formatSignDegree(correzione.atMeanMoment.signDegree)} {SIGN_GLYPH[correzione.atMeanMoment.sign]})
        </span>
      </dd>
      <dt>Ora della figura</dt>
      <dd>
        {formatLocalInstant(figura.time.local)} tempo medio locale
        <span class="tenue">({formatLocalInstant(figura.time.utc)} UT, correzione {formatMinutes(correzione.minutes)})</span>
      </dd>
    {/if}
  </dl>

  <div class="tabelle">
    <BodyTable bodies={figura.bodies} partOfFortune={figura.partOfFortune} title="Corpi del tema di Davison" {evidenza} />
    {#if figura.angles}
      <AngleTable angles={figura.angles} houses={figura.houses} title="Assi e cuspidi ({figura.houseSystem})" />
    {/if}
    <AspectTable aspects={figura.aspects} {evidenza} orbite={figura.orbConvention} title="Aspetti del tema di Davison" />
  </div>
  <p class="suggerimento">{davison.source}. {davison.note}</p>
</section>

<style>
  .metodo {
    display: grid;
    grid-template-columns: max-content 1fr;
    gap: 0.25rem 1rem;
    margin: 0 0 1rem;
  }

  .metodo dt {
    font-weight: 600;
  }

  .metodo dd {
    margin: 0;
  }
</style>
