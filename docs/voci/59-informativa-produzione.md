# 59. L'informativa e la produzione

**Priorità alta, taglia piccola, scelta del proprietario.** Trovata il 30
novembre 2026 con la voce 49, riga 9: `/privacy` descrive un server diverso da
quello che c'è. La promessa che conta regge (nei log nessun dato di nascita);
il resto no.

1. **Cloudflare.** Il sito ci passa attraverso (dalla fine di ottobre 2026), e
   Cloudflare decifra le richieste: vede l'indirizzo IP e gli indirizzi coi
   parametri, cioè data, ora e luogo di nascita. L'informativa dice «Servizi di
   terze parti: non ce ne sono», «nessuna CDN», «Trasferimenti fuori dallo
   Spazio economico europeo: non ne avvengono», e in testa «il browser non
   contatta nessun altro server».
2. **I rapporti d'errore (NEL).** Cloudflare aggiunge `report-to` e `nel`
   (`success_fraction` 0): se una richiesta fallisce per la rete, il browser che
   li supporta manda un rapporto ad `a.nel.cloudflare.com`, con l'indirizzo
   richiesto. Si spegne nel pannello di Cloudflare (*Network Error Logging*).
   Da confermare, con un browser, che il rapporto porti i parametri.
3. **I log che non ci sono.** Il vhost di dodicisegni non ha direttiva `log`
   (Caddy lo elenca in `skip_hosts`): nessun registro degli accessi, quindi
   nemmeno user agent, conteggio per percorso e quattordici giorni. Il registro
   degli errori di Caddy c'è (IP abbreviato, niente intestazioni né parametri,
   quattordici giorni), ma senza lo user agent che l'informativa gli dà. E l'IP
   che Caddy vede è di Cloudflare: non ci sono `trusted_proxies`.

Come riprodurre: `curl -sI https://dodicisegni.it/`; sul server, in sola
lettura, la configurazione attiva di Caddy (`/config/apps/http/servers`).

**Le scelte da fare**: tenere Cloudflare e dichiararlo (responsabile, base del
trasferimento), o togliere il proxy da `dodicisegni.it`; spegnere NEL; attivare
i log descritti (scrittura su `/srv/front`, con le regole di `cmdln-srv`) o
togliere dall'informativa ciò che non si registra. L'informativa la firma il
proprietario: il testo non si cambia senza la sua scelta.

**Versione**: il testo di una pagina; terza cifra, come la 0.29.2. **Verifica**:
ogni frase di `/privacy` sui log e sui terzi confrontata con la configurazione
attiva.
