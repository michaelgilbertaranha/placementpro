const DB_NAME = 'TCSPlacementProDB';
const DB_VERSION = 1;
const TCS_QUESTION_STORE = 'tcs_questions';

async function initTCSDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onerror = (event) => {
            console.error('Error opening database:', event.target.error);
            reject(event.target.error);
        };

        request.onsuccess = (event) => {
            resolve(event.target.result);
        };

        request.onupgradeneeded = (event) => {
            const db = event.target.result;

            if (!db.objectStoreNames.contains(TCS_QUESTION_STORE)) {
                const store = db.createObjectStore(TCS_QUESTION_STORE, { keyPath: 'id', autoIncrement: true });
                
                // Create indexes for efficient querying
                store.createIndex('round', 'round');
                store.createIndex('yearTag', 'yearTag');
                store.createIndex('createdAt', 'createdAt');
            }
        };
    });
}

// Helper function to get all questions for a specific round
async function getTCSQuestionsByRound(round) {
    const db = await initTCSDB();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([TCS_QUESTION_STORE], 'readonly');
        const store = transaction.objectStore(TCS_QUESTION_STORE);
        const request = store.index('round').getAll(round);

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

// Helper function to add a new question
async function addTCSQuestion(questionData) {
    const db = await initTCSDB();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([TCS_QUESTION_STORE], 'readwrite');
        const store = transaction.objectStore(TCS_QUESTION_STORE);
        
        questionData.createdAt = new Date().toISOString();
        const request = store.add(questionData);
        
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

// Helper function to update an existing question
async function updateTCSQuestion(id, questionData) {
    const db = await initTCSDB();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([TCS_QUESTION_STORE], 'readwrite');
        const store = transaction.objectStore(TCS_QUESTION_STORE);
        
        questionData.id = id;
        questionData.updatedAt = new Date().toISOString();
        const request = store.put(questionData);
        
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
    });
}

// Helper function to delete a question
async function deleteTCSQuestion(id) {
    const db = await initTCSDB();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([TCS_QUESTION_STORE], 'readwrite');
        const store = transaction.objectStore(TCS_QUESTION_STORE);
        const request = store.delete(id);
        
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
    });
}

// Helper function to get all questions
async function getAllTCSQuestions() {
    const db = await initTCSDB();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([TCS_QUESTION_STORE], 'readonly');
        const store = transaction.objectStore(TCS_QUESTION_STORE);
        const request = store.getAll();
        
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}