// Code pour la navbar et sidebar - fonctionne sur toutes les pages
document.addEventListener("DOMContentLoaded", () => {
  // Gestion du bouton de recherche
  const searchBtn = document.getElementById('searchBtn');
  const searchInput = document.getElementById('searchInput');

  if (searchBtn && searchInput) {
    searchBtn.addEventListener('click', () => {
      searchInput.classList.remove('d-none');
      searchInput.focus();
    });
  }

  // Gestion de la sidebar
  const toggleBtn = document.getElementById("toggleBtn");
  const sidebar = document.getElementById("sidebar");
  const content = document.querySelector('.content') || document.querySelector('.main-content');

  if (sidebar && content) {
    sidebar.addEventListener("mouseenter", () => {
      sidebar.classList.add("open");
      content.classList.add("shifted");
    });
    
    sidebar.addEventListener("mouseleave", () => {
      sidebar.classList.remove("open");
      content.classList.remove("shifted");
    });
  }

  if (toggleBtn && sidebar) {
    toggleBtn.addEventListener("click", () => {
      sidebar.classList.toggle("open");
      if (content) {
        content.classList.toggle("shifted");
      }
    });
  }

  // Gestion du changement de vue (grid/list)
  const toggleViewBtn = document.getElementById('toggleViewBtn');
  const notescontainer = document.getElementById('notesContainer');

  if (toggleViewBtn && notescontainer) {
    toggleViewBtn.addEventListener('click', () => {
      notescontainer.classList.toggle('list_view');
      
      const icon = toggleViewBtn.querySelector('i');
      if (notescontainer.classList.contains('list_view')) {
        icon.className = 'bi bi-list';
      } else {
        icon.className = 'bi bi-grid-3x3-gap';
      }
    });
  }

  // Recherche dans les notes (pour toutes les pages)
  const searchBtnDOM = document.getElementById("searchBtn");
  const searchInputDOM = document.getElementById("searchInput");

  if (searchBtnDOM && searchInputDOM) {
    searchBtnDOM.addEventListener("click", () => {
      const query = searchInputDOM.value.toLowerCase();
      const allNotes = document.querySelectorAll(".note");

      allNotes.forEach(note => {
        const titleEl = note.querySelector("strong");
        const contentEl = note.querySelector("p");
        
        const title = titleEl ? titleEl.textContent.toLowerCase() : "";
        const content = contentEl ? contentEl.textContent.toLowerCase() : "";

        if (title.includes(query) || content.includes(query)) {
          note.style.display = "block";
        } else {
          note.style.display = "none";
        }
      });
    });
  }

  // Gestion du tri des notes
  const sortOptions = document.querySelectorAll('.sort-option');
  
  sortOptions.forEach(option => {
    option.addEventListener('click', (e) => {
      e.preventDefault();
      const sortType = option.dataset.sort;
      
      if (sortType === 'none') {
        // Réinitialiser le tri
        localStorage.removeItem('notesSortType');
        sortOptions.forEach(opt => opt.classList.remove('active'));
        location.reload(); // Recharger pour afficher l'ordre par défaut
      } else {
        // Sauvegarder le choix dans localStorage
        localStorage.setItem('notesSortType', sortType);
        
        // Mettre à jour l'affichage du bouton actif
        sortOptions.forEach(opt => opt.classList.remove('active'));
        option.classList.add('active');
        
        sortNotes(sortType);
      }
    });
  });

  function sortNotes(sortType) {
    const pinnedContainer = document.getElementById('pinnedNotesContainer');
    const notesContainer = document.getElementById('notesContainer');
    
    // Trier les notes épinglées si elles existent
    if (pinnedContainer) {
      sortContainer(pinnedContainer, sortType);
    }
    
    // Trier les notes normales
    if (notesContainer) {
      sortContainer(notesContainer, sortType);
    }
  }

  function sortContainer(container, sortType) {
    const notes = Array.from(container.querySelectorAll('.note'));
    
    notes.sort((a, b) => {
      const titleA = a.querySelector('strong')?.textContent.trim() || '';
      const titleB = b.querySelector('strong')?.textContent.trim() || '';
      const idA = parseInt(a.id.split('-')[1]);
      const idB = parseInt(b.id.split('-')[1]);
      
      switch(sortType) {
        case 'alphabetic':
          return titleA.localeCompare(titleB);
        case 'oldest':
          return idA - idB; // Plus petit ID = plus ancien
        case 'recent':
          return idB - idA; // Plus grand ID = plus récent
        default:
          return 0;
      }
    });
    
    // Réorganiser les notes dans le DOM
    notes.forEach(note => {
      container.appendChild(note);
    });
  }

  // Appliquer le tri sauvegardé au chargement
  const savedSortType = localStorage.getItem('notesSortType');
  if (savedSortType) {
    sortNotes(savedSortType);
    
    // Marquer l'option active dans le menu
    sortOptions.forEach(option => {
      if (option.dataset.sort === savedSortType) {
        option.classList.add('active');
      }
    });
  }
});
