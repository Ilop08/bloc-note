// Script pour la page archive
document.addEventListener('DOMContentLoaded', () => {
  function getCSRFToken() {
    const cookies = document.cookie.split(';');
    for (let cookie of cookies) {
      const [name, value] = cookie.trim().split('=');
      if (name === 'csrftoken') {
        return value;
      }
    }
    return '';
  }

  // Gestion du désarchivage des notes
  document.querySelectorAll('.unarchive-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const noteDiv = btn.closest('.note');
      const noteId = btn.dataset.noteId;
      
      fetch('/update_note_archive/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRFToken': getCSRFToken(),
        },
        body: JSON.stringify({
          note_id: noteId,
          archived: false
        })
      })
      .then(res => res.json())
      .then(data => {
        if (data.status === 'ok') {
          noteDiv.remove();
          // Vérifier s'il reste des notes
          const notesContainer = document.getElementById('notesContainer');
          if (notesContainer.querySelectorAll('.note').length === 0) {
            notesContainer.innerHTML = '<p class="text-muted">Aucune note archivée</p>';
          }
        }
      })
      .catch(err => console.error('Erreur lors du désarchivage:', err));
    });
  });
});
