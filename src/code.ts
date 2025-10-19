// Plugin Figma - Detach Nesting
// Effettua detach ricorsivo di tutti i componenti in un frame selezionato

// Mostra l'UI del plugin
figma.showUI(__html__, { width: 320, height: 340 });

// Interfaccia per i messaggi UI
interface DetachMessage {
  type: 'detach-all';
}

interface CountResponse {
  type: 'count-update';
  selectedCount: number;
  componentCount: number;
}

interface ResultResponse {
  type: 'detach-complete' | 'error';
  message: string;
  detachedCount?: number;
}

interface ProgressResponse {
  type: 'progress-update';
  current: number;
  total: number;
  percentage: number;
}

interface PreparingResponse {
  type: 'preparing';
  message: string;
}

// Funzione per contare i componenti in un nodo
function countInstances(node: SceneNode): number {
  let count = 0;

  // Se il nodo stesso è un'istanza
  if (node.type === 'INSTANCE') {
    count++;
  }

  // Se ha figli, conta ricorsivamente
  if ('children' in node) {
    for (const child of node.children) {
      count += countInstances(child);
    }
  }

  return count;
}

// Funzione per fare detach ricorsivo (iterativo, dal più profondo al più superficiale)
function detachRecursive(node: SceneNode, totalInstances: number, processedSoFar: number): number {
  let detachedCount = 0;
  let lastProgressUpdate = 0;

  // Continua a cercare istanze finché ce ne sono
  // Questo approccio iterativo gestisce meglio i cambiamenti nella struttura
  let hasInstances = true;

  while (hasInstances) {
    // Trova tutte le istanze nel nodo corrente
    let instances: InstanceNode[] = [];

    try {
      if ('findAll' in node) {
        instances = node.findAll(n => n.type === 'INSTANCE') as InstanceNode[];
      }
    } catch (error) {
      console.error('Errore nella ricerca delle istanze:', error);
      break;
    }

    // Se non ci sono più istanze, esci
    if (instances.length === 0) {
      hasInstances = false;
      break;
    }

    // Ordina le istanze per profondità (dal più profondo al più superficiale)
    // Per farlo, contiamo il numero di parent di ogni nodo
    const instancesWithDepth = instances.map(instance => {
      let depth = 0;
      let current: BaseNode | null = instance.parent;
      while (current && current !== node) {
        depth++;
        current = current.parent;
      }
      return { instance, depth };
    });

    // Ordina per profondità decrescente (più profondo prima)
    instancesWithDepth.sort((a, b) => b.depth - a.depth);

    // Fai detach solo dell'istanza più profonda
    const deepest = instancesWithDepth[0];
    if (deepest) {
      try {
        deepest.instance.detachInstance();
        detachedCount++;

        // Invia aggiornamento di progresso ogni 5% o almeno ogni 10 componenti
        const currentProgress = processedSoFar + detachedCount;
        const percentage = Math.round((currentProgress / totalInstances) * 100);

        // Throttling: aggiorna solo se la percentuale è cambiata di almeno 5% o ogni 10 componenti
        if (percentage >= lastProgressUpdate + 5 || detachedCount % 10 === 0 || currentProgress === totalInstances) {
          lastProgressUpdate = percentage;
          const progressMsg: ProgressResponse = {
            type: 'progress-update',
            current: currentProgress,
            total: totalInstances,
            percentage: percentage
          };
          figma.ui.postMessage(progressMsg);
        }

      } catch (error) {
        console.error(`Errore nel detach del nodo ${deepest.instance.name}:`, error);
        // Se il detach fallisce, esci per evitare loop infiniti
        hasInstances = false;
      }
    }
  }

  return detachedCount;
}

// Aggiorna il conteggio quando cambia la selezione
function updateSelectionCount() {
  const selection = figma.currentPage.selection;
  let componentCount = 0;

  console.log('Selection changed, count:', selection.length);

  for (const node of selection) {
    componentCount += countInstances(node);
  }

  console.log('Component count:', componentCount);

  const message: CountResponse = {
    type: 'count-update',
    selectedCount: selection.length,
    componentCount: componentCount
  };

  figma.ui.postMessage(message);
  console.log('Sent message to UI:', message);
}

// Ascolta i cambiamenti della selezione
figma.on('selectionchange', () => {
  updateSelectionCount();
});

// Invia il conteggio iniziale
updateSelectionCount();

// Gestisci i messaggi dall'UI
figma.ui.onmessage = (msg: DetachMessage) => {
  if (msg.type === 'detach-all') {
    const selection = figma.currentPage.selection;

    // Verifica che ci sia una selezione
    if (selection.length === 0) {
      const errorMsg: ResultResponse = {
        type: 'error',
        message: 'Seleziona almeno un frame, gruppo o componente'
      };
      figma.ui.postMessage(errorMsg);
      return;
    }

    let totalDetached = 0;

    try {
      // Invia messaggio di preparazione
      const preparingMsg: PreparingResponse = {
        type: 'preparing',
        message: 'Analisi componenti in corso...'
      };
      figma.ui.postMessage(preparingMsg);

      // Conta prima tutte le istanze totali
      let totalInstances = 0;
      for (const node of selection) {
        totalInstances += countInstances(node);
      }

      // Invia primo aggiornamento di progresso (0%)
      const initialProgressMsg: ProgressResponse = {
        type: 'progress-update',
        current: 0,
        total: totalInstances,
        percentage: 0
      };
      figma.ui.postMessage(initialProgressMsg);

      // Processa ogni nodo selezionato
      for (const node of selection) {
        totalDetached += detachRecursive(node, totalInstances, totalDetached);
      }

      // Notifica successo
      const successMsg: ResultResponse = {
        type: 'detach-complete',
        message: `Detach completato con successo!`,
        detachedCount: totalDetached
      };
      figma.ui.postMessage(successMsg);

      // Non aggiornare il conteggio automaticamente per non sovrascrivere il messaggio di successo
      // L'aggiornamento avverrà automaticamente quando l'utente cambia selezione

    } catch (error) {
      const errorMsg: ResultResponse = {
        type: 'error',
        message: `Errore durante il detach: ${error}`
      };
      figma.ui.postMessage(errorMsg);
    }
  }
};
