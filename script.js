// Global array to store student records (JSON objects)
let students = [];
let isEditing = false;
let studentToEditId = null;

// DOM Elements
const form = document.getElementById('student-form');
const nameInput = document.getElementById('name');
const rollNumberInput = document.getElementById('roll-number');
const marksInput = document.getElementById('marks');
const tableBody = document.querySelector('#student-table tbody');
const searchInput = document.getElementById('search-input');
const formTitle = document.getElementById('form-title');
const submitBtn = document.getElementById('submit-btn');
const cancelEditBtn = document.getElementById('cancel-edit');
const noRecordsMessage = document.getElementById('no-records-message');

//  LocalStorage Functions 

/* Loads student data from LocalStorage. */
function loadStudents() {
    const storedStudents = localStorage.getItem('studentRecords');
    if (storedStudents) {
        students = JSON.parse(storedStudents);
    }
}

/* Saves the current students array to LocalStorage. */
function saveStudents() {
    localStorage.setItem('studentRecords', JSON.stringify(students));
}

// CRUD Operations

/* Adds a new student or updates an existing one.*/
function handleFormSubmit(e) {
    e.preventDefault();

    const name = nameInput.value.trim();
    const rollNumber = rollNumberInput.value.trim();
    const marks = parseInt(marksInput.value);

    // Basic validation
    if (!name || !rollNumber || isNaN(marks) || marks < 0 || marks > 100) {
        alert("Please fill out all fields correctly (Marks 0-100).");
        return;
    }

    if (isEditing) {
        // Edit logic
        const index = students.findIndex(s => s.id === studentToEditId);
        if (index !== -1) {
            students[index].name = name;
            students[index].rollNumber = rollNumber;
            students[index].marks = marks;
        }
        resetFormState();
    } else {
        // Add logic (Check for duplicate roll number)
        if (students.some(s => s.rollNumber === rollNumber)) {
            alert("Roll Number already exists. Please use a unique number.");
            return;
        }

        const newStudent = {
            id: Date.now(), // Unique ID generation
            name,
            rollNumber,
            marks
        };
        students.push(newStudent);
    }

    saveStudents();
    renderStudents(students);
    form.reset();
}

/* Deletes a student record by ID.*/
function deleteStudent(id) {
    if (confirm('Are you sure you want to delete this record?')) {
        students = students.filter(student => student.id !== id);
        saveStudents();
        renderStudents(students);
        
        if (isEditing && studentToEditId === id) {
            resetFormState();
        }
    }
}

/* Sets up the form for editing an existing student record. */
function editStudent(id) {
    const student = students.find(s => s.id === id);
    if (student) {
        nameInput.value = student.name;
        rollNumberInput.value = student.rollNumber;
        marksInput.value = student.marks;
        
        isEditing = true;
        studentToEditId = id;
        
        // Update UI for editing state
        formTitle.textContent = 'Edit Student Record';
        submitBtn.textContent = 'Update Record';
        cancelEditBtn.style.display = 'inline-block';
    }
}

/**
 * Resets the form and UI back to the 'Add New Student' state.
 */
function resetFormState() {
    isEditing = false;
    studentToEditId = null;
    form.reset();
    formTitle.textContent = 'Add New Student';
    submitBtn.textContent = 'Add Record';
    cancelEditBtn.style.display = 'none';
}


// Rendering and Display 

/* Renders the list of students into the table body. - The array of student objects to display.*/
function renderStudents(studentList) {
    tableBody.innerHTML = ''; // Clear existing rows

    if (studentList.length === 0) {
        noRecordsMessage.style.display = 'block';
        document.getElementById('student-table').style.display = 'none';
        return;
    }
    
    noRecordsMessage.style.display = 'none';
    document.getElementById('student-table').style.display = 'table';


    studentList.forEach(student => {
        const row = tableBody.insertRow();
        
        // This relies on the global functions deleteStudent and editStudent being available
        row.innerHTML = `
            <td>${student.name}</td>
            <td>${student.rollNumber}</td>
            <td>${student.marks}</td>
            <td>
                <button class="edit-btn" onclick="editStudent(${student.id})">Edit</button>
                <button class="delete-btn" onclick="deleteStudent(${student.id})">Delete</button>
            </td>
        `;
    });
}

/* Filters the students array based on the search input value. */
function filterRecords() {
    const searchTerm = searchInput.value.toLowerCase().trim();
    
    const filteredStudents = students.filter(student => 
        student.name.toLowerCase().includes(searchTerm) ||
        student.rollNumber.includes(searchTerm) // Exact match for roll number is fine here
    );
    
    renderStudents(filteredStudents);
}

//  Initialization 

// 1. Load data and render on page load
loadStudents();
renderStudents(students);

// 2. Form submission event
form.addEventListener('submit', handleFormSubmit);

// 3. Cancel edit button event
cancelEditBtn.addEventListener('click', resetFormState);

// 4. Search input event (also handled via onkeyup in HTML)
searchInput.addEventListener('input', filterRecords);