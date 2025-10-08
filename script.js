// script.js

// --- DOM Elements ---
const dobInput = document.getElementById('dob-input');
const calculateBtn = document.getElementById('calculate-btn');
const currentDateSpan = document.getElementById('current-date');
const ageResultText = document.getElementById('age-result-text');
const feedbackMessage = document.getElementById('feedback-message');

// --- Global Setup ---

/**
 * Issue #3: Display current date on load.
 */
function displayCurrentDate() {
    const today = new Date();
    // Simple formatting for MM/DD/YYYY
    const formattedDate = (today.getMonth() + 1).toString().padStart(2, '0') + '/' + 
                          today.getDate().toString().padStart(2, '0') + '/' + 
                          today.getFullYear();
    currentDateSpan.textContent = formattedDate;
}

// Initial call to display the current date
displayCurrentDate();


// --- Issue #1: Core Calculation Logic ---

/**
 * Helper to determine if a year is a leap year.
 */
function isLeapYear(year) {
    return (year % 400 === 0) || (year % 4 === 0 && year % 100 !== 0);
}

/**
 * Calculates the age difference between two date objects.
 * The result is broken down into years, months, and days.
 * @param {Date} birthDate - The date of birth.
 * @param {Date} referenceDate - The date to calculate age up to (usually today).
 * @returns {{years: number, months: number, days: number}} The calculated age.
 */
function calculateAge(birthDate, referenceDate) {
    let ref_year = referenceDate.getFullYear();
    let ref_month = referenceDate.getMonth(); // 0-11
    let ref_day = referenceDate.getDate();

    let birth_year = birthDate.getFullYear();
    let birth_month = birthDate.getMonth();
    let birth_day = birthDate.getDate();

    let age_years = ref_year - birth_year;
    let age_months = ref_month - birth_month;
    let age_days = ref_day - birth_day;
    
    // Adjust for negative days: Borrow from the month
    if (age_days < 0) {
        age_months -= 1;
        
        // Get the number of days in the PREVIOUS month of the reference date
        // Note: setting day to 0 gets the last day of the previous month
        const prevMonthDate = new Date(ref_year, ref_month, 0); 
        const daysInPrevMonth = prevMonthDate.getDate();
        
        age_days += daysInPrevMonth;
    }

    // Adjust for negative months: Borrow from the year
    if (age_months < 0) {
        age_years -= 1;
        age_months += 12;
    }

    return { 
        years: age_years, 
        months: age_months, 
        days: age_days 
    };
}


// --- Issue #2: Input Validation and Processing ---

/**
 * Validates the input string and converts it to a Date object.
 * @param {string} dateString - Input from the user (MM/DD/YYYY).
 * @returns {Date | null} A Date object if valid, or null if invalid.
 */
function validateAndParseDate(dateString) {
    // 1. Check Format: MM/DD/YYYY with slashes
    const dateRegex = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/;
    const match = dateString.match(dateRegex);

    if (!match) {
        setFeedback("❌ Invalid format. Use MM/DD/YYYY.", 'error');
        return null;
    }

    const month = parseInt(match[1]);
    const day = parseInt(match[2]);
    const year = parseInt(match[3]);

    // 2. Check Logical Date Constraints
    if (month < 1 || month > 12) {
        setFeedback("❌ Month must be between 1 and 12.", 'error');
        return null;
    }
    
    // Determine days in the given month/year
    const maxDays = new Date(year, month, 0).getDate(); 
    if (day < 1 || day > maxDays) {
        setFeedback(`❌ Day ${day} is invalid for month ${month}/${year}.`, 'error');
        return null;
    }
    
    // 3. Check for Future Date (A birth date cannot be in the future)
    const birthDate = new Date(year, month - 1, day); // month is 0-indexed in Date() constructor
    const today = new Date();
    // Ignore time components for comparison
    today.setHours(0, 0, 0, 0);
    birthDate.setHours(0, 0, 0, 0); 

    if (birthDate > today) {
        setFeedback("❌ Date of Birth cannot be in the future.", 'error');
        return null;
    }

    // Date is valid
    setFeedback("", 'success'); // Clear previous error
    return birthDate;
}

/**
 * Updates the user feedback message.
 */
function setFeedback(message, type) {
    feedbackMessage.textContent = message;
    feedbackMessage.className = `feedback ${type}`; // Use CSS for styling feedback types
}


// --- Event Handler and Display Logic ---

calculateBtn.addEventListener('click', () => {
    const dateString = dobInput.value.trim();
    const birthDate = validateAndParseDate(dateString);

    if (birthDate) {
        const today = new Date();
        const age = calculateAge(birthDate, today);

        // Issue #3: Result formatting and display
        let resultMessage = ``;
        if (age.years < 0) {
             // Should not happen if future date validation is correct, but good safety check
            resultMessage = "Invalid Date Range";
        } else {
            resultMessage = `
                ${age.years} ${age.years === 1 ? 'year' : 'years'}, 
                ${age.months} ${age.months === 1 ? 'month' : 'months'}, and 
                ${age.days} ${age.days === 1 ? 'day' : 'days'}.
            `;
        }
        
        ageResultText.innerHTML = resultMessage;
        ageResultText.style.color = '#007bff'; // Highlight result
    } else {
        // Clear result if validation fails
        ageResultText.textContent = '---';
        ageResultText.style.color = '#333';
    }
});