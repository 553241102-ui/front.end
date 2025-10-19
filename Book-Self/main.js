// main.js

// --- KONSTANTA & INISIALISASI ---
const STORAGE_KEY = 'BOOKSHELF_APPS';
const RENDER_EVENT = 'render-book'; 
let books = [];

// --- UTILITY: LOCAL STORAGE ---

function isStorageExist() {
  return typeof (Storage) !== undefined;
}

function saveData() {
  if (isStorageExist()) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
  }
}

function loadDataFromStorage() {
  if (isStorageExist()) {
    const serializedData = localStorage.getItem(STORAGE_KEY);
    let data = JSON.parse(serializedData);

    if (data !== null) {
      // Pastikan data yang dimuat memiliki tipe yang benar
      books = data.map(book => ({
        ...book,
        year: Number(book.year) 
      }));
    }
    document.dispatchEvent(new Event(RENDER_EVENT));
  }
}

// --- UTILITY: BOOK OBJECT & MANIPULATION ---

function generateBookObject(title, author, year, isComplete) {
  return {
    id: +new Date(), // ID unik
    title,
    author,
    year,
    isComplete,
  };
}

function findBook(bookId) {
  return books.find(book => book.id === bookId) || null;
}

// --- RENDERING & DOM MANIPULATION ---

function makeBookItem(bookObject) {
  const { id, title, author, year, isComplete } = bookObject;

  const bookItem = document.createElement('div');
  bookItem.setAttribute('data-bookid', id);
  bookItem.setAttribute('data-testid', 'bookItem');
  
  // Tambahkan kelas CSS untuk memudahkan styling Neumorphism
  bookItem.classList.add('neumorphic-card-item');

  const titleElement = document.createElement('h3');
  titleElement.innerText = title;
  titleElement.setAttribute('data-testid', 'bookItemTitle');

  const authorElement = document.createElement('p');
  authorElement.innerText = `Penulis: ${author}`;
  authorElement.setAttribute('data-testid', 'bookItemAuthor');

  const yearElement = document.createElement('p');
  yearElement.innerText = `Tahun: ${year}`;
  yearElement.setAttribute('data-testid', 'bookItemYear');

  const actionContainer = document.createElement('div');

  // Tombol Pindah Rak
  const isCompleteButton = document.createElement('button');
  isCompleteButton.innerText = isComplete ? 'Belum Selesai' : 'Selesai';
  isCompleteButton.setAttribute('data-testid', 'bookItemIsCompleteButton');
  isCompleteButton.classList.add('neumorphic-btn'); // Gaya tombol Neumorphic
  
  // Tambahkan ikon sesuai status
  isCompleteButton.innerHTML = isComplete 
    ? `<i class="fas fa-undo"></i> Belum Selesai`
    : `<i class="fas fa-check"></i> Selesai`;

  isCompleteButton.addEventListener('click', () => toggleBookStatus(id));

  // Tombol Hapus
  const deleteButton = document.createElement('button');
  deleteButton.innerText = 'Hapus';
  deleteButton.setAttribute('data-testid', 'bookItemDeleteButton');
  deleteButton.classList.add('neumorphic-btn', 'delete-btn');
  deleteButton.innerHTML = `<i class="fas fa-trash-alt"></i> Hapus`;
  
  deleteButton.addEventListener('click', () => deleteBook(id));

  actionContainer.append(isCompleteButton, deleteButton);
  bookItem.append(titleElement, authorElement, yearElement, actionContainer);

  return bookItem;
}

function renderBookList(bookList = books) {
  const incompleteBookList = document.getElementById('incompleteBookList');
  const completeBookList = document.getElementById('completeBookList');

  incompleteBookList.innerHTML = '';
  completeBookList.innerHTML = '';

  for (const bookItem of bookList) {
    const bookElement = makeBookItem(bookItem);
    
    if (bookItem.isComplete) {
      completeBookList.append(bookElement);
    } else {
      incompleteBookList.append(bookElement);
    }
  }
}

document.addEventListener(RENDER_EVENT, () => renderBookList());

// --- CORE FUNCTIONALITY (CRUD) ---

function addBook() {
  const title = document.getElementById('bookFormTitle').value;
  const author = document.getElementById('bookFormAuthor').value;
  const year = Number(document.getElementById('bookFormYear').value);
  const isComplete = document.getElementById('bookFormIsComplete').checked;

  const bookObject = generateBookObject(title, author, year, isComplete);
  books.push(bookObject);

  document.dispatchEvent(new Event(RENDER_EVENT));
  saveData();
}

function toggleBookStatus(bookId) {
  const bookTarget = findBook(bookId);

  if (bookTarget == null) return;

  bookTarget.isComplete = !bookTarget.isComplete;
  
  document.dispatchEvent(new Event(RENDER_EVENT));
  saveData();
}

function deleteBook(bookId) {
    if (!confirm('Apakah Anda yakin ingin menghapus buku ini?')) return;
    
    const bookIndex = books.findIndex(book => book.id === bookId);

    if (bookIndex !== -1) {
        books.splice(bookIndex, 1);
        document.dispatchEvent(new Event(RENDER_EVENT));
        saveData();
    }
}

// --- EVENT HANDLERS ---

function handleAddBook(event) {
  event.preventDefault();
  addBook();
  document.getElementById('bookForm').reset();
}

function handleSearchBook(event) {
  event.preventDefault();
  const searchText = document.getElementById('searchBookTitle').value.toLowerCase().trim();
  
  if (searchText === "") {
    renderBookList(books);
    return;
  }
  
  const filteredBooks = books.filter(book => 
    book.title.toLowerCase().includes(searchText)
  );

  renderBookList(filteredBooks);
}

// --- MAIN SETUP ---

document.addEventListener('DOMContentLoaded', function() {
  loadDataFromStorage();

  const bookForm = document.getElementById('bookForm');
  bookForm.addEventListener('submit', handleAddBook);
  
  const searchForm = document.getElementById('searchBook');
  searchForm.addEventListener('submit', handleSearchBook);
  
  // Update teks tombol submit saat checkbox diubah
  const completeCheckbox = document.getElementById('bookFormIsComplete');
  const submitButtonSpan = document.querySelector('#bookFormSubmit span');
  
  completeCheckbox.addEventListener('change', function() {
    if (this.checked) {
      submitButtonSpan.innerText = 'Selesai dibaca';
    } else {
      submitButtonSpan.innerText = 'Belum selesai dibaca';
    }
  });

  renderBookList();
});