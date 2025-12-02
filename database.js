// database.js

// Database configuration
const DB_NAME = 'PlacementProDB';
const DB_VERSION = 3; // Version remains the same
const USER_STORE = 'users';
const INFOSYS_QUESTION_STORE = 'infosys_questions';
const TCS_QUESTION_STORE = 'tcs_questions';

// Initialize the database
function initDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onerror = () => {
            console.error('Error opening database');
            reject('Error opening database');
        };

        request.onsuccess = (event) => {
            resolve(event.target.result);
        };

        request.onupgradeneeded = (event) => {
            const db = event.target.result;
            if (!db.objectStoreNames.contains(USER_STORE)) {
                db.createObjectStore(USER_STORE, { keyPath: 'email' });
            }
            if (!db.objectStoreNames.contains(TCS_QUESTION_STORE)) {
                db.createObjectStore(TCS_QUESTION_STORE, { keyPath: 'id', autoIncrement: true });
            }
            if (!db.objectStoreNames.contains(INFOSYS_QUESTION_STORE)) {
                db.createObjectStore(INFOSYS_QUESTION_STORE, { keyPath: 'id', autoIncrement: true });
            }
        };
    });
}

// Add a new user
async function addUser(email, password) {
    const db = await initDB();
    const transaction = db.transaction([USER_STORE], 'readwrite');
    const store = transaction.objectStore(USER_STORE);
    return new Promise((resolve, reject) => {
        const request = store.add({ email, password, createdAt: new Date().toISOString() });
        request.onsuccess = () => resolve(true);
        request.onerror = () => reject('Email already exists');
    });
}

// Check user credentials
async function checkUser(email, password) {
    const db = await initDB();
    const transaction = db.transaction([USER_STORE], 'readonly');
    const store = transaction.objectStore(USER_STORE);
    return new Promise((resolve, reject) => {
        const request = store.get(email);
        request.onsuccess = () => {
            const user = request.result;
            resolve(user && user.password === password);
        };
        request.onerror = () => reject('Error checking credentials');
    });
}

// Add a new question (for aptitude/technical rounds)
async function addQuestion(questionData) {
    if (!questionData || !questionData.company) {
        throw new Error('Question data and company are required');
    }
    const db = await initDB();
    const storeName = questionData.company === 'TCS' ? TCS_QUESTION_STORE : INFOSYS_QUESTION_STORE;
    const transaction = db.transaction([storeName], 'readwrite');
    const store = transaction.objectStore(storeName);
    
    return new Promise((resolve, reject) => {
        // Remove company from data since it's stored in separate tables
        const { company, ...data } = questionData;
        const request = store.add({ ...data, createdAt: new Date().toISOString() });
        request.onsuccess = () => resolve(request.result);
        request.onerror = (e) => reject('Error adding question: ' + e.target.error);
    });
}


// Get questions by company (combined for simplicity)
async function getQuestions(company) {
    const db = await initDB();
    let questions = [];
    let stores = [];

    if (company) {
        stores.push(company === 'TCS' ? TCS_QUESTION_STORE : INFOSYS_QUESTION_STORE);
    } else {
        stores.push(TCS_QUESTION_STORE, INFOSYS_QUESTION_STORE);
    }

    const transaction = db.transaction(stores, 'readonly');
    
    for (const storeName of stores) {
        const store = transaction.objectStore(storeName);
        const req = store.getAll();
        const storeQuestions = await new Promise((resolve, reject) => {
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error);
        });
        const companyName = storeName === TCS_QUESTION_STORE ? 'TCS' : 'Infosys';
        storeQuestions.forEach(q => q.company = companyName);
        questions = questions.concat(storeQuestions);
    }
    return questions;
}

// Get questions by round and company
async function getQuestionsByRound(roundNumber, company) {
    const allQuestions = await getQuestions(company);
    return allQuestions.filter(q => q.round === roundNumber);
}