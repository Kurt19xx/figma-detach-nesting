# Figma Detach Nesting Plugin

Plugin Figma per effettuare il detach ricorsivo di tutti i componenti (instances) contenuti in un frame, gruppo o componente selezionato.

## Caratteristiche

- **Detach ricorsivo**: Elabora tutti i componenti annidati in profondità
- **Approccio bottom-up**: Fa detach partendo dai componenti più interni
- **Feedback in tempo reale**: Mostra il conteggio dei componenti prima dell'operazione
- **Gestione errori**: Continua l'elaborazione anche in caso di errori su singoli nodi
- **Preservazione struttura**: Mantiene posizionamento, stili e gerarchia visiva

## Installazione

### 1. Installa le dipendenze

```bash
npm install
```

### 2. Compila il plugin

```bash
npm run build
```

### 3. Carica in Figma

1. Apri Figma Desktop
2. Vai su `Menu > Plugins > Development > Import plugin from manifest...`
3. Seleziona il file `manifest.json` nella root del progetto
4. Il plugin sarà disponibile nel menu Plugins

## Utilizzo

1. Seleziona uno o più frame/gruppi/componenti in Figma
2. Esegui il plugin dal menu `Plugins > Development > Detach Nesting`
3. Verifica il numero di componenti trovati nell'interfaccia
4. Clicca su "Detach All Components"
5. Attendi il completamento dell'operazione

## Struttura del Progetto

```
figma-detach-nesting/
├── manifest.json          # Configurazione plugin Figma
├── package.json          # Dipendenze npm
├── tsconfig.json         # Configurazione TypeScript
├── src/
│   ├── code.ts          # Logica principale (sandbox)
│   └── ui.html          # Interfaccia utente
├── dist/                # File compilati (generati)
└── README.md            # Questa documentazione
```

## Sviluppo

### Build in watch mode

```bash
npm run watch
```

### Ricarica il plugin in Figma

Dopo aver modificato il codice, in Figma:
- `Menu > Plugins > Development > Detach Nesting` (il plugin si ricaricherà automaticamente)

Oppure usa `Cmd/Ctrl + Option/Alt + P` per riaprire l'ultimo plugin usato.

## Algoritmo

Il plugin utilizza un approccio **bottom-up** per garantire che i componenti annidati vengano processati correttamente:

1. Attraversa ricorsivamente l'albero dei nodi partendo dalla selezione
2. Per ogni nodo con figli, elabora prima tutti i figli
3. Solo dopo aver elaborato i figli, fa detach del nodo corrente se è un'istanza
4. Continua fino a completare l'intero albero

Questo garantisce che componenti contenuti in altri componenti vengano detached nell'ordine corretto.

## Gestione Errori

Il plugin gestisce i seguenti scenari:

- **Nessuna selezione**: Mostra un messaggio di avviso
- **Nessun componente**: Disabilita il bottone se non ci sono componenti da processare
- **Nodi bloccati**: Salta i nodi che non possono essere modificati
- **Errori durante detach**: Logga l'errore e continua con gli altri nodi

## Limitazioni

- Non funziona su nodi bloccati o non modificabili
- Operazione non annullabile (usa Cmd/Ctrl + Z in Figma per undo)
- Per selezioni molto grandi (>1000 componenti) potrebbe richiedere qualche secondo

## Tecnologie

- **TypeScript**: Linguaggio principale
- **Figma Plugin API**: API per interagire con Figma
- **HTML/CSS**: Interfaccia utente

## Licenza

MIT

## Supporto

Per bug o richieste di funzionalità, apri una issue su GitHub.
