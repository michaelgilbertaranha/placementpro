// HRdatabase.js

// HR Database configuration
const HR_DB_NAME = 'PlacementProHR_DB';
const HR_DB_VERSION = 1;
const TCS_HR_STORE = 'tcs_hr_questions';
const INFOSYS_HR_STORE = 'infosys_hr_questions';

// Initialize HR database
function initHRDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(HR_DB_NAME, HR_DB_VERSION);

        request.onerror = () => reject('Error opening HR database');
        request.onsuccess = (event) => resolve(event.target.result);

        request.onupgradeneeded = (event) => {
            const db = event.target.result;
            if (!db.objectStoreNames.contains(TCS_HR_STORE)) {
                db.createObjectStore(TCS_HR_STORE, { keyPath: 'id', autoIncrement: true });
            }
            if (!db.objectStoreNames.contains(INFOSYS_HR_STORE)) {
                db.createObjectStore(INFOSYS_HR_STORE, { keyPath: 'id', autoIncrement: true });
            }
        };
    });
}

// Add a single HR question
async function addHRQuestion(questionData) {
    if (!questionData || !questionData.company) {
        throw new Error('Question data and company are required');
    }
    const db = await initHRDB();
    const storeName = questionData.company.toLowerCase() === 'tcs' ? TCS_HR_STORE : INFOSYS_HR_STORE;

    return new Promise((resolve, reject) => {
        const transaction = db.transaction([storeName], 'readwrite');
        const store = transaction.objectStore(storeName);
        const { company, ...data } = questionData;
        const request = store.add({ ...data, createdAt: new Date().toISOString() });
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject('Error adding HR question');
    });
}

// Get HR questions by company
async function getHRQuestions(company) {
    const db = await initHRDB();
    const storeName = company.toLowerCase() === 'tcs' ? TCS_HR_STORE : INFOSYS_HR_STORE;

    return new Promise((resolve, reject) => {
        const transaction = db.transaction([storeName], 'readonly');
        const store = transaction.objectStore(storeName);
        const request = store.getAll();
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject('Error getting HR questions');
    });
}

// Add sample HR questions if the database is empty
async function populateInitialHRQuestions() {
    const db = await initHRDB();

    // Check TCS store
    let transaction = db.transaction([TCS_HR_STORE], 'readonly');
    let store = transaction.objectStore(TCS_HR_STORE);
    let countRequest = store.count();

    countRequest.onsuccess = async () => {
        if (countRequest.result === 0) {
            const tcsQuestions = [
                { company: "TCS", text: "Tell me about yourself.", options: ["Provide a balanced overview of academic and professional experiences", "Focus on academic achievements only", "Only discuss personal hobbies", "Talk about future plans exclusively"], correctAnswer: 0, explanation: "A balanced overview shows you as a well-rounded candidate while keeping the focus on relevant experiences." },
                { company: "TCS", text: "Why do you want to work for TCS?", options: ["Discuss global presence and digital initiatives", "Only mention salary expectations", "Say you have no other options", "Just mention it is a big company"], correctAnswer: 0, explanation: "Show knowledge of company business and align your career goals with company values." },
                { company: "TCS", text: "Where do you see yourself in 5 years?", options: ["In a senior technical or leadership role, contributing to company growth", "In a different company", "No specific plans", "Just earning more money"], correctAnswer: 0, explanation: "Show ambition while demonstrating commitment to long-term growth within the company." },
                { company: "TCS", text: "How do you handle work pressure and tight deadlines?", options: ["Prioritize tasks, maintain calm, and seek help when needed", "Avoid pressure situations", "Get stressed and complain", "Work overtime always"], correctAnswer: 0, explanation: "Show ability to manage stress while maintaining productivity and teamwork." },
                { company: "TCS", text: "What are your greatest strengths and weaknesses?", options: ["Present strengths and weaknesses honestly, with focus on improvement", "Claim no weaknesses", "Only discuss strengths", "Discuss weaknesses without improvement plans"], correctAnswer: 0, explanation: "Show self-awareness and commitment to personal development." },
                { company: "TCS", text: "How do you handle conflicts in a team?", options: ["Address professionally through communication and understanding", "Avoid conflicts completely", "Escalate to management immediately", "Take sides in the conflict"], correctAnswer: 0, explanation: "Demonstrate professional conflict resolution and team collaboration skills." },
                { company: "TCS", text: "What is your approach to learning new technologies?", options: ["Proactively learn through multiple resources and practical application", "Wait for formal training", "Only learn what is absolutely required", "Avoid new technologies"], correctAnswer: 0, explanation: "Show enthusiasm for continuous learning and self-improvement." },
                { company: "TCS", text: "How do you handle criticism?", options: ["Accept constructively and use for improvement", "Take it personally", "Ignore it completely", "Argue against it"], correctAnswer: 0, explanation: "Demonstrate maturity in handling feedback and willingness to improve." },
                { company: "TCS", text: "What motivates you to perform your best?", options: ["Professional growth, challenging work, and team success", "Only money", "Competition with colleagues", "Fear of failure"], correctAnswer: 0, explanation: "Show alignment with professional values and intrinsic motivation." },
                { company: "TCS", text: "Are you comfortable with relocating for work?", options: ["Open to relocation with reasonable considerations", "Refuse any relocation", "Only within city limits", "No preference at all"], correctAnswer: 0, explanation: "Show flexibility while being honest about reasonable considerations." }
            ];
            for (const q of tcsQuestions) await addHRQuestion(q);
            console.log("Populated initial TCS HR questions.");
        }
    };

    // Check Infosys store
    transaction = db.transaction([INFOSYS_HR_STORE], 'readonly');
    store = transaction.objectStore(INFOSYS_HR_STORE);
    countRequest = store.count();

    countRequest.onsuccess = async () => {
        if (countRequest.result === 0) {
            const infosysQuestions = [
                 { company: "Infosys", text: "Why did you choose Infosys over other companies?", options: ["Because of innovation culture and learning opportunities", "It was the only offer", "Just for the brand name", "No specific reason"], correctAnswer: 0, explanation: "Demonstrate knowledge of company values and alignment with career goals." },
                 { company: "Infosys", text: "How do you stay updated with the latest technology trends?", options: ["Regular self-learning, online courses, and industry news", "Wait for work assignments", "Only through social media", "Ask colleagues occasionally"], correctAnswer: 0, explanation: "Show proactive learning attitude and commitment to professional development." },
                 { company: "Infosys", text: "Describe a challenging project you worked on.", options: ["Describe challenges and successful resolution through teamwork", "Never faced challenges", "Blame others for challenges", "Avoid difficult projects"], correctAnswer: 0, explanation: "Demonstrate problem-solving abilities and team collaboration." },
                 { company: "Infosys", text: "What are your salary expectations?", options: ["Discuss industry standards and value proposition professionally", "Demand highest possible salary", "No expectations", "Refuse to discuss"], correctAnswer: 0, explanation: "Show professionalism in salary discussions with market awareness." },
                 { company: "Infosys", text: "How do you manage work-life balance?", options: ["Maintain healthy balance through time management", "Only focus on work", "Only focus on personal life", "No specific approach"], correctAnswer: 0, explanation: "Show ability to maintain productivity while ensuring personal well-being." },
                 { company: "Infosys", text: "What are your hobbies and how do they help in your professional life?", options: ["Connect hobbies to professional skills development", "No hobbies", "Only discuss personal interests", "Claim work is the only hobby"], correctAnswer: 0, explanation: "Show well-rounded personality and skill transfer from personal to professional life." },
                 { company: "Infosys", text: "How do you handle multiple project deadlines?", options: ["Prioritize and manage time effectively with communication", "Work on one project at a time", "Miss some deadlines", "Ask for deadline extensions always"], correctAnswer: 0, explanation: "Demonstrate time management and prioritization skills." },
                 { company: "Infosys", text: "What is your biggest achievement so far?", options: ["Relevant academic or project achievement with impact", "No significant achievements", "Personal achievement only", "Exaggerate accomplishments"], correctAnswer: 0, explanation: "Highlight relevant achievements that demonstrate capabilities." },
                 { company: "Infosys", text: "How do you contribute to team success?", options: ["Support team goals, share knowledge, and help others", "Work independently only", "Take credit for team work", "Follow orders only"], correctAnswer: 0, explanation: "Show collaborative spirit and team-oriented mindset." },
                 { company: "Infosys", text: "What questions do you have for us?", options: ["Ask thoughtful questions about work culture and growth", "No questions", "Ask only about holidays", "Ask about other companies"], correctAnswer: 0, explanation: "Show genuine interest in the role and company through meaningful questions." }
            ];
            for (const q of infosysQuestions) await addHRQuestion(q);
            console.log("Populated initial Infosys HR questions.");
        }
    };
}

// Run the population script
populateInitialHRQuestions();