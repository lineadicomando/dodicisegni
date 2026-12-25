<script lang="ts">
  import type { Neve } from '#lib/cielo.svelte.js';

  /**
   * Il pulsante della neve, prima di quello del cielo stellato: c'è solo nei
   * giorni in cui nevica (`lib/stagione.ts`).
   */
  interface Props {
    neve: Neve;
  }

  let { neve }: Props = $props();

  /** Sei bracci, tutti con le barbe: con meno, a questa misura si legge una x. */
  const BRACCI = [0, 60, 120, 180, 240, 300];
</script>

<button
  type="button"
  class="neve"
  onclick={() => neve.commuta()}
  aria-pressed={neve.accesa}
  aria-label="Neve"
  title="Neve"
>
  <svg viewBox="0 0 24 24" aria-hidden="true">
    {#each BRACCI as giro (giro)}
      <path d="M12 12V2M9.6 3.6 12 6l2.4-2.4" transform="rotate({giro} 12 12)" />
    {/each}
  </svg>
</button>

<style>
  /* Le misure degli altri due pulsanti della testata. */
  .neve {
    display: flex;
    align-items: center;
    background: none;
    border: 1px solid var(--linea);
    border-radius: var(--raggio);
    padding: var(--comando-aria, 0.3rem);
    color: var(--testo-tenue);
    cursor: pointer;
  }

  .neve svg {
    display: block;
    width: 1.1rem;
    height: 1.1rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .neve:hover {
    color: var(--testo);
    border-color: var(--linea-forte);
  }

  .neve[aria-pressed='true'] {
    color: var(--accento);
    border-color: var(--accento);
  }
</style>
