let contentUndoHistory = [];
let undohistory = [];
let redoHistoryInput = [];
let redoHistoryTitre = [];

function setQuickReminder(type) {
    let reminder;
    const now = new Date();
    if (type === "today") {
      now.setHours(20,0,0,0);
      reminder = now;
    } else if (type === "tomorrow") {
      now.setDate(now.getDate() + 1);
      now.setHours(8,0,0,0);
      reminder = now;
    }
    console.log("Rappel défini :", reminder);
}

function setCustomReminder(value) {
    console.log("Rappel personnalisé :", value);
}

const Titre = document.getElementById("noteInputTITle");
const input = document.getElementById("noteInput");
const close = document.getElementById("closeBtn");
const undobtn = document.getElementById("undoBtn");
const redobtn = document.getElementById("redoBtn");
let dernierChamp = null;

const notesContainer = document.getElementById("notesContainer");

// Mémoriser le champ actif
document.querySelectorAll("input").forEach(inp => {
  inp.addEventListener("focus", () => {
    dernierChamp = inp;
  });
});

Titre.addEventListener("input", () => {
  undohistory.push(Titre.value);
  redoHistoryTitre = [];
});

input.addEventListener("input", () => {
  contentUndoHistory.push(input.value);
  redoHistoryInput = [];
});

// BOUTON UNDO
undobtn.addEventListener("click", () => {
  if (dernierChamp === Titre && undohistory.length > 1) {
    redoHistoryTitre.push(undohistory.pop());
    Titre.value = undohistory[undohistory.length - 1];
  } else if (dernierChamp === Titre && undohistory.length === 1) {
    redoHistoryTitre.push(undohistory.pop());
    Titre.value = "";
    Titre.focus();
  } else if (dernierChamp === input && contentUndoHistory.length > 1) {
    redoHistoryInput.push(contentUndoHistory.pop());
    input.value = contentUndoHistory[contentUndoHistory.length - 1];
    input.focus();
  } else if (dernierChamp === input && contentUndoHistory.length === 1) {
    redoHistoryInput.push(contentUndoHistory.pop());
    input.value = "";
    input.focus();
  }
});

// BOUTON REDO
redobtn.addEventListener("click", () => {
  if (dernierChamp === Titre && redoHistoryTitre.length > 0) {
    const valeur = redoHistoryTitre.pop();
    undohistory.push(valeur);
    Titre.value = valeur;
  } else if (dernierChamp === input && redoHistoryInput.length > 0) {
    const valeur = redoHistoryInput.pop();
    contentUndoHistory.push(valeur);
    input.value = valeur;
    input.focus();
  }
});

// Fonction pour activer le bouton palette
function activerBoutonPalette(note) {
    const colorInput = note.querySelector('input[type="color"]');
    const paletteButton = note.querySelector('.btn-action[title="Couleur"]');

    if (colorInput && paletteButton) {
        paletteButton.addEventListener('click', (e) => {
            e.stopPropagation();
            colorInput.click();
        });

        colorInput.addEventListener('input', (event) => {
            const newColor = event.target.value;
            note.style.backgroundColor = newColor;
            
            // Si c'est une note existante (pas la zone de création)
            if (note.id && note.id.startsWith('note-')) {
                const noteId = note.id.split('-')[1];
                updateNoteBackground(noteId, { background_color: newColor });
            }
        });
    }
}

// Fonction pour activer le bouton image
function activerBoutonImage(note) {
    const imageInput = note.querySelector('.note-image-input') || note.querySelector('input[type="file"]');
    const imageButton = note.querySelector('.image-btn') || note.querySelector('.btn-action[title="Image"]');

    if (imageInput && imageButton) {
        imageButton.addEventListener('click', (e) => {
            e.stopPropagation();
            imageInput.click();
        });

        imageInput.addEventListener('change', (event) => {
            if (event.target.files && event.target.files[0]) {
                // Si c'est la zone de création
                if (note.id === 'createNotes') {
                    const previewContainer = document.getElementById("preview-container");
                    if (previewContainer) {
                        previewContainer.innerHTML = "";
                        const img = document.createElement("img");
                        img.src = URL.createObjectURL(event.target.files[0]);
                        img.style.maxWidth = "200px";
                        img.style.borderRadius = "8px";
                        previewContainer.appendChild(img);
                    }
                    return;
                }

                // Si c'est une note existante
                if (note.id && note.id.startsWith('note-')) {
                    const noteId = note.id.split('-')[1];
                    const formData = new FormData();
                    formData.append('image', event.target.files[0]);
                    formData.append('note_id', noteId);
                    formData.append('csrfmiddlewaretoken', getCSRFToken());

                    fetch('/update_note_image/', {
                        method: 'POST',
                        body: formData
                    })
                    .then(response => response.json())
                    .then(data => {
                        if (data.status === 'ok') {
                            let imgElement = note.querySelector('img');
                            if (!imgElement) {
                                imgElement = document.createElement('img');
                                imgElement.style.maxWidth = '200px';
                                imgElement.style.borderRadius = '8px';
                                const firstChild = note.querySelector('strong') || note.querySelector('p');
                                note.insertBefore(imgElement, firstChild);
                            }
                            imgElement.src = data.image_url;
                            imgElement.alt = 'Image de la note';
                        } else {
                            console.error('Erreur lors de l\'upload:', data.message);
                        }
                    })
                    .catch(error => console.error('Erreur:', error));
                }
            }
        });
    }
}

// Fonction pour mettre à jour le background
function updateNoteBackground(noteId, data) {
  data.note_id = noteId;
  fetch(`/update_background/`, {
    method: 'POST',
    body: JSON.stringify(data),
    headers: {
      'Content-Type': 'application/json',
      'X-CSRFToken': getCSRFToken()
    }
  })
  .then(response => {
    if (!response.ok) {
      throw new Error('Erreur lors de la mise à jour de la note');
    }
    return response.json();
  })
  .then(data => {
    console.log('Succès:', data);
  })
  .catch((error) => {
    console.error('Erreur:', error);
  });
}

function getCSRFToken() {
    return document.querySelector('[name=csrfmiddlewaretoken]').value;
}

// Gestion de la zone de création
const createNote = document.querySelector('.create-note');

if (createNote) {
  // Activer la zone au clic n'importe où dessus
  createNote.addEventListener('click', () => {
    createNote.classList.add('active');
    // Focus sur le champ titre quand la zone s'ouvre
    const titleField = createNote.querySelector('.note-title-field');
    if (titleField) {
      setTimeout(() => titleField.focus(), 100);
    }
  });

  // Désactiver quand on clique en dehors
  document.addEventListener('click', (e) => {
    if (!createNote.contains(e.target)) {
      createNote.classList.remove('active');
    }
  });
}

// Activer la palette sur la zone de création
const creatNote = document.getElementById("createNotes");
if (creatNote) {
  activerBoutonPalette(creatNote);
  activerBoutonImage(creatNote);
}

// Tout ce qui doit s'exécuter après le chargement du DOM
document.addEventListener("DOMContentLoaded", () => {
  const createPinBtn = document.getElementById("create-pin-btn");
  const hiddenInput = document.getElementById("is_pinned");
  const pinnedContainer = document.getElementById("pinnedNotesContainer");
  const notesContainer = document.getElementById("notesContainer");
  const pinnedTitle = document.getElementById("pinnedTitle");

  let isPinnedCreate = false;

  // Fonction pour mettre à jour la visibilité du titre "Épinglées"
  function updatePinnedTitleVisibility() {
    if (pinnedContainer && pinnedTitle) {
        if (pinnedContainer.children.length > 0) {
          pinnedTitle.style.display = "block";
        } else {
          pinnedTitle.style.display = "none";
        }
    }
  }

  // Bouton d'épinglage de la zone de création
  if (createPinBtn && hiddenInput) {
    createPinBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      isPinnedCreate = !isPinnedCreate;
      const icon = createPinBtn.querySelector("i");
      icon.classList.toggle("bi-pin-fill", isPinnedCreate);
      icon.classList.toggle("bi-pin", !isPinnedCreate);
      hiddenInput.value = isPinnedCreate ? "true" : "false";
    });
  }

  // Gestion de l'épinglage des notes existantes
  document.querySelectorAll(".toggle-pin").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      
      const noteId = btn.dataset.noteId;
      const icon = btn.querySelector("i");
      const noteDiv = btn.closest(".note");

      fetch(`/toggle_pin/${noteId}/`, {
        method: "POST",
        headers: {
          "X-CSRFToken": getCSRFToken(),
        },
      })
      .then(res => res.json())
      .then(data => {
        if (data.status === "ok") {
          const isPinned = data.is_pinned;

          // Changer l'icône
          icon.classList.toggle("bi-pin-fill", isPinned);
          icon.classList.toggle("bi-pin", !isPinned);

          // Déplacer la note dans la bonne zone
          if (isPinned) {
            pinnedContainer.prepend(noteDiv);
          } else {
            notesContainer.prepend(noteDiv);
          }

          // Mettre à jour la visibilité du titre
          updatePinnedTitleVisibility();
        }
      })
      .catch(err => console.error("Erreur lors de l'épinglage:", err));
    });
  });

  // Initialiser la visibilité du titre
  updatePinnedTitleVisibility();

  // Activer les fonctionnalités pour toutes les notes
  document.querySelectorAll('.note').forEach(note => {
    activerBoutonPalette(note);
    activerBoutonImage(note);
  });

  // Gestion de l'archivage des notes (seulement pour les notes existantes)
  document.querySelectorAll('.note .btn-action[title="Archiver"]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const noteDiv = btn.closest('.note');
      
      if (!noteDiv) return; // Sécurité si pas dans une note
      
      const noteId = noteDiv.id.split('-')[1];
      
      fetch('/update_note_archive/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRFToken': getCSRFToken(),
        },
        body: JSON.stringify({
          note_id: noteId,
          archived: true
        })
      })
      .then(res => res.json())
      .then(data => {
        if (data.status === 'ok') {
          noteDiv.remove();
          updatePinnedTitleVisibility();
        }
      })
      .catch(err => console.error('Erreur lors de l\'archivage:', err));
    });
  });



  // Redirection vers la page d'édition au clic sur une note
  document.querySelectorAll(".note").forEach(note => {
    note.addEventListener("click", () => {
        const noteId = note.id.split("-")[1];
        window.location.href = `/notes/${noteId}/edit/`;
    });

    // Empêcher la redirection lors du clic sur les boutons
    const buttons = note.querySelectorAll("button, input, a");
    buttons.forEach(btn => {
        btn.addEventListener("click", (event) => {
            event.stopPropagation();
        });
    });
  });
});