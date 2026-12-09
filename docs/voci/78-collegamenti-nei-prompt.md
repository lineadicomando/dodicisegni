# 78. Gli indirizzi e le immagini nei prompt

**Priorità media. Aperta il 9 dicembre 2026**, su richiesta del proprietario.

Ogni prompt per un'AI porta da dove vengono i suoi dati: l'indirizzo della richiesta che li ha
calcolati, e quelli delle immagini (la ruota e la figura di Lilly), perché l'agente le possa
scaricare e mostrare, o metterle in un documento. Le immagini non portano le avvertenze, e il
prompt lo dice: fa fede la tabella.

**Le scelte del proprietario** (9 dicembre):

- l'origine è `location.origin`, e i link si tolgono solo su `localhost` e sulle reti private
  (desktop, rete di casa): lì un'AI esterna non arriva;
- nel prompt MCP le immagini vanno **allegate** al messaggio, come contenuto `image`, e non solo
  indicate;
- la figura di Lilly del tema natale per gli agenti è un **tool a sé**, non uno stile di
  `draw_chart_wheel`.

**Le rotte ci sono già**: `/api/chart/wheel`, `/api/chart/figura`, `/api/horary/figura`,
`/api/horary/corso`, con gli stessi parametri della rotta dei dati e `format=png`.

**Fatti**: 1 (`9e7d63a`), 2 e 3 (0.48.0), 4 (0.49.0: nel prompt MCP la ruota e la figura del
tema, la figura e il corso dell'oraria; nessuna per il Jyotisha, congelato). La ruota dell'oraria non ha una rotta sua
(`/api/chart/wheel` non porta la Parte di Fortuna di Lilly che la pagina disegna): il prompt
dell'oraria dà figura e corso. La ruota è la voce 79.
5 cade (9 dicembre, scelta del proprietario): la figura natale resta in `draw_chart_wheel` con
`form=figura`, che c'è dalla 0.30.1; lo studio iniziale la dava per mancante, sbagliando. 6
(0.49.1): `--origine` con `--lettura`; la composizione degli indirizzi è passata in `lettura`
(`collegamenti.ts`), i parametri del tema li scrive `parametriDelTema` di `core`, e
`apps/web/src/lib/server/indirizzi.test.ts` li rilegge con le funzioni delle rotte. Dalla CLI
niente pagina: `/natale` rilegge un tema solo da `locationId` e ignora la formula della Fortuna.
7, prima prova (9 dicembre, Claude.ai, prompt dell'oraria): l'assistente non scarica le
immagini e fa ciò che il blocco chiede (niente descrizioni a memoria, gli indirizzi, «fa fede la
tabella», la richiesta di allegarle). La causa probabile è il `robots.txt`, che chiudeva `/api/` a
tutti, `Claude-User` compreso; il server risponde 200 con qualunque user-agent. Dalla 0.50.0 gli
agenti su richiesta (`Claude-User`, `ChatGPT-User`, `Perplexity-User`) hanno un gruppo loro, con
`/api/chart` e `/api/horary` aperti (`robotsTxt` in `seo.ts`). Resta da rifare la prova: se ancora
non scarica, la causa è il sandbox di Claude.ai, e va in `docs/esaminato.md`.

**I passi**:

1. `packages/lettura`: l'opzione `collegamenti` (pagina, dati, immagini, versione), resa in un
   blocco fra la provenienza e la tabella. Nessuna cifra: nessuno la usa ancora.
2. Il sito: `StrumentiLettura` costruisce gli indirizzi dai parametri mostrati. La figura natale
   solo con l'ora, nel tropicale e con la scuola di Lilly, e col `houseSystem` della tabella
   (senza, la figura è in Regiomontano e il tema in Placido). L'oraria con l'istante fissato:
   un link senza `time` ricalcolerebbe su un altro istante.
3. L'informativa: l'AI che apre i link fa una richiesta al sito (via Cloudflare; nei log solo il
   percorso).
4. MCP: le immagini allegate a `lettura_del_tema` e `lettura_oraria`.
5. Il tool della figura natale di Lilly (skill `nuova-funzione`). Oggi la figura natale sta in
   `draw_chart_wheel` con `form=figura`: da decidere col proprietario se resta lì accanto al tool
   (terza cifra) o se ne esce (cambia una risposta: seconda).
6. CLI: `--origine` accanto a `--repository` (bassa).
7. La prova a mano: il prompt incollato in Claude.ai, ChatGPT e Claude Code, e chi scarica
   davvero le immagini, in `docs/esaminato.md`.

**Cifra**: la seconda quando cambia il testo che il sito o MCP danno già (passi 2 e 4); la terza
per il tool nuovo. **Verifica**: le prove di `lettura` e del componente sui casi limite (senza ora,
siderale, altra scuola, localhost, IP privato), e il passo 7.
