<script lang="ts">
  import type { ReturnChart } from '@dodicisegni/core';
  import type { Evidenza } from '#lib/evidenza.svelte.js';
  import { formatDegrees, formatSignDegree } from '#lib/format.js';
  import { BODY_GLYPH, BODY_LABEL, SIGN_GLYPH, SIGN_LABEL } from '@dodicisegni/ruota';

  /**
   * Ciò che Lilly aggiunge alla figura di una rivoluzione solare: la sua Parte
   * di Fortuna (p. 736), i signori del radix nelle case della rivoluzione (p. 737) e gli
   * archi dei sette dai luoghi radicali (cap. CLXXIII).
   *
   * Prende i campi, non la rivoluzione: ognuno può mancare (senza ora non ci
   * sono case, la lunare non ne ha nessuno), e la tabella mostra quelli che ci
   * sono.
   */
  interface Props {
    fortune?: ReturnChart['lillyPartOfFortune'];
    overlay?: ReturnChart['houseOverlay'];
    returns?: ReturnChart['planetReturns'];
    evidenza: Evidenza;
  }

  let { fortune, overlay, returns, evidenza }: Props = $props();

  /** Un arco col suo verso: positivo, la rivoluzione è più avanti del radix. */
  function arco(valore: number): string {
    // Sotto il mezzo primo si scrive 0°00', senza un verso che non c'è.
    if (Math.abs(valore) < 1 / 120) return "0°00'";
    return `${valore < 0 ? '−' : '+'}${formatDegrees(Math.abs(valore))}`;
  }
</script>

{#if fortune}
  <section>
    <h3 class="titolo-sezione">Parte di Fortuna di Lilly</h3>
    <p>
      {formatSignDegree(fortune.signDegree)}
      <span class="glifo-piccolo">{SIGN_GLYPH[fortune.sign]}</span>
      {SIGN_LABEL[fortune.sign]}{#if fortune.house !== undefined}, casa {fortune.house}{/if}
    </p>
    <p class="suggerimento">
      Ascendente della rivoluzione più Luna radicale meno Sole radicale, senza inversione di
      notte (<em>Christian Astrology</em>, p. 736). Quella fra i corpi qui sopra è la Parte coi
      luminari della rivoluzione.
    </p>
  </section>
{/if}

{#if overlay}
  <section>
    <h3 class="titolo-sezione">Il radix nella rivoluzione</h3>
    <p>L'Ascendente della rivoluzione cade nella casa {overlay.ascendantInRadix} del radix.</p>
    <table>
      <thead>
        <tr>
          <th>Nel radix</th>
          <th>Pianeta</th>
          <th class="numerico">Casa della rivoluzione</th>
        </tr>
      </thead>
      <tbody>
        {#each overlay.radixLords as riga (riga.house)}
          <tr
            onmouseenter={() => evidenza.sorvola(riga.lord)}
            onmouseleave={() => evidenza.sorvola(null)}
            class:evidenziato={evidenza.attivo === riga.lord}
          >
            <td>Signore della {riga.house}</td>
            <td>
              <button
                type="button"
                class="scelta"
                aria-pressed={evidenza.fissato === riga.lord}
                onclick={() => evidenza.commuta(riga.lord)}
              >
                <span class="glifo-piccolo">{BODY_GLYPH[riga.lord]}</span>
                {BODY_LABEL[riga.lord]}
              </button>
            </td>
            <td class="numerico">{riga.returnHouse}</td>
          </tr>
        {/each}
        {#if overlay.jupiterHouse !== undefined}
          <tr
            onmouseenter={() => evidenza.sorvola('giove')}
            onmouseleave={() => evidenza.sorvola(null)}
            class:evidenziato={evidenza.attivo === 'giove'}
          >
            <td>Per sua natura</td>
            <td>
              <button
                type="button"
                class="scelta"
                aria-pressed={evidenza.fissato === 'giove'}
                onclick={() => evidenza.commuta('giove')}
              >
                <span class="glifo-piccolo">{BODY_GLYPH['giove']}</span>
                {BODY_LABEL['giove']}
              </button>
            </td>
            <td class="numerico">{overlay.jupiterHouse}</td>
          </tr>
        {/if}
        {#if overlay.fortuneHouse !== undefined}
          <tr>
            <td colspan="2">Parte di Fortuna di Lilly</td>
            <td class="numerico">{overlay.fortuneHouse}</td>
          </tr>
        {/if}
      </tbody>
    </table>
    <p class="suggerimento">
      I significatori del radix operano nell'anno secondo la casa in cui stanno nella rivoluzione
      (Lilly, pp. 737 e 783). Entro cinque gradi dalla cuspide seguente un pianeta conta già per
      quella (p. 33): la casa può quindi non essere quella della tavola dei corpi.
    </p>
  </section>
{/if}

{#if returns}
  <section>
    <h3 class="titolo-sezione">I pianeti sui luoghi radicali</h3>
    <table>
      <thead>
        <tr>
          <th>Nella rivoluzione</th>
          <th class="numerico">Dal suo luogo</th>
          <th>Luogo radicale più vicino</th>
        </tr>
      </thead>
      <tbody>
        {#each returns.planets as planet (planet.body)}
          <tr
            onmouseenter={() => evidenza.sorvola(planet.body)}
            onmouseleave={() => evidenza.sorvola(null)}
            class:evidenziato={evidenza.attivo === planet.body}
          >
            <td>
              <button
                type="button"
                class="scelta"
                aria-pressed={evidenza.fissato === planet.body}
                onclick={() => evidenza.commuta(planet.body)}
              >
                <span class="glifo-piccolo">{BODY_GLYPH[planet.body]}</span>
                {BODY_LABEL[planet.body]}
              </button>
            </td>
            <td class="numerico">{arco(planet.ownArc)}</td>
            <td>
              {#if planet.nearest.body === planet.body}
                <span class="tenue">il suo</span>
              {:else}
                <span class="glifo-piccolo">{BODY_GLYPH[planet.nearest.body]}</span>
                {BODY_LABEL[planet.nearest.body]} {arco(planet.nearest.arc)}
              {/if}
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
    <p class="suggerimento">
      L'arco è la posizione nella rivoluzione meno quella del radix. Lilly (cap. CLXXIII, pp.
      738-740) non dà un'orbita: quando un pianeta sia «sul» luogo lo decide chi legge.
    </p>
  </section>
{/if}

<style>
  /* Come in BodyTable: il nome è un pulsante che si legge come la riga. */
  .scelta {
    background: none;
    border: none;
    padding: 0;
    font: inherit;
    color: inherit;
    text-align: left;
    cursor: pointer;
    text-decoration: underline transparent;
    text-underline-offset: 2px;
  }

  tr:hover .scelta,
  .scelta:focus-visible {
    text-decoration-color: var(--linea-forte);
  }

  .scelta[aria-pressed='true'] {
    color: var(--accento);
    font-weight: 600;
  }
</style>
