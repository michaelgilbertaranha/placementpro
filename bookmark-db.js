// bookmark-db.js

const BOOKMARK_DB_NAME = 'PlacementProBookmarksDB';
const BOOKMARK_DB_VERSION = 1;
const BOOKMARK_STORE = 'bookmarks';

// Initialize the bookmarks database
function initBookmarkDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(BOOKMARK_DB_NAME, BOOKMARK_DB_VERSION);
        request.onerror = () => reject('Error opening bookmark DB');
        request.onsuccess = (e) => resolve(e.target.result);
        request.onupgradeneeded = (e) => {
            const db = e.target.result;
            if (!db.objectStoreNames.contains(BOOKMARK_STORE)) {
                // The key will be a unique string like "tcs-1", "infosys-5"
                db.createObjectStore(BOOKMARK_STORE, { keyPath: 'uniqueId' });
            }
        };
    });
}

// Add a question to bookmarks
async function addBookmark(question) {
    const db = await initBookmarkDB();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([BOOKMARK_STORE], 'readwrite');
        const store = transaction.objectStore(BOOKMARK_STORE);
        const request = store.add(question);
        request.onsuccess = () => resolve();
        request.onerror = () => reject('Error adding bookmark');
    });
}

// Remove a question from bookmarks
async function removeBookmark(uniqueId) {
    const db = await initBookmarkDB();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([BOOKMARK_STORE], 'readwrite');
        const store = transaction.objectStore(BOOKMARK_STORE);
        const request = store.delete(uniqueId);
        request.onsuccess = () => resolve();
        request.onerror = () => reject('Error removing bookmark');
    });
}

// Get all bookmarked questions
async function getAllBookmarks() {
    const db = await initBookmarkDB();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([BOOKMARK_STORE], 'readonly');
        const store = transaction.objectStore(BOOKMARK_STORE);
        const request = store.getAll();
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject('Error fetching bookmarks');
    });
}

// Check if a question is already bookmarked
async function isBookmarked(uniqueId) {
    const db = await initBookmarkDB();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([BOOKMARK_STORE], 'readonly');
        const store = transaction.objectStore(BOOKMARK_STORE);
        const request = store.get(uniqueId);
        request.onsuccess = () => resolve(!!request.result);
        request.onerror = () => reject('Error checking bookmark status');
    });
}