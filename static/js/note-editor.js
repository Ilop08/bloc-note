document.addEventListener('DOMContentLoaded', function() {
    // Gestion des changements de couleur
    document.querySelectorAll('.color-picker').forEach(picker => {
        picker.addEventListener('change', function(e) {
            const noteId = this.dataset.noteId;
            const color = this.value;
            updateNote(noteId, { background_color: color });
        });
    });

    // Gestion des changements de titre et contenu
    document.querySelectorAll('.note-input').forEach(input => {
        input.addEventListener('change', function(e) {
            const noteId = this.dataset.noteId;
            const field = this.name;
            const value = this.value;
            let data = {};
            data[field] = value;
            updateNote(noteId, data);
        });
    });

    // Gestion des uploads d'images
    document.querySelectorAll('.note-image').forEach(input => {
        input.addEventListener('change', function(e) {
            const noteId = this.dataset.noteId;
            const file = this.files[0];
            if (file) {
                const formData = new FormData();
                formData.append('image', file);
                updateNoteImage(noteId, formData);
            }
        });
    });

    // Fonction pour mettre à jour une note
    function updateNote(noteId, data) {
        fetch(`/update_background/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': getCSRFToken()
            },
            body: JSON.stringify({
                note_id: noteId,
                ...data
            })
        })
        .then(response => response.json())
        .then(data => {
            if (data.status === 'ok') {
                console.log('Note mise à jour avec succès');
            } else {
                console.error('Erreur lors de la mise à jour de la note');
            }
        })
        .catch(error => console.error('Erreur:', error));
    }

    // Fonction pour mettre à jour l'image d'une note
    function updateNoteImage(noteId, formData) {
        formData.append('note_id', noteId);
        fetch(`/update_note_image/`, {
            method: 'POST',
            headers: {
                'X-CSRFToken': getCSRFToken()
            },
            body: formData
        })
        .then(response => response.json())
        .then(data => {
            if (data.status === 'ok') {
                // Recharger la page pour voir la nouvelle image
                location.reload();
            } else {
                console.error('Erreur lors de la mise à jour de l\'image');
            }
        })
        .catch(error => console.error('Erreur:', error));
    }
});