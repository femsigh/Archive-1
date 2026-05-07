const testWrapper = document.querySelector(".test-wrapper");
const testArea = document.querySelector("#test-area");
const originText = document.querySelector("#origin-text p").innerHTML;
const resetButton = document.querySelector("#reset");
const theTimer = document.querySelector(".timer");

//added DOM elements

const originTextElem = document.querySelector("#origin-text p");
const timerDisplay = document.querySelector(".timer");
const wpmSpan = document.querySelector("#wpm");
const errorSpan = document.querySelector("#errorCount");
const topScoresList = document.querySelector("#topScoresList");

//sample text pool
const textPool = [
  "The quick brown fox jumps over the lazy dog.",
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
  "Typing tests are a great way to improve your speed and accuracy.",
  "Practice makes perfect when it comes to typing.",
  "JavaScript is a versatile programming language used for web development.",
];

//timer variables
let timerRunning = false;
let timerInterval = null;
let timeHundredths = 0; // stored as hundredths of a second
let errorCount = 0;
let totalCharsTyped = 0;
let currentOriginText = "";

// Add leading zero to numbers 9 or below (purely for aesthetics):
// FOR FOCUSMANAGEMENT: in resetGame() & init() we call testArea.focus() to ensure that the text area is focused when the game starts or resets, allowing the user to start typing immediately without needing to click on the text area first.
// The pad() function is a simple utility that takes a number and returns a string with a leading zero if the number is less than 10. This is used in the formatTime() function to ensure that minutes, seconds, and centiseconds are always displayed as two digits, which is standard for timers.
//the dom fully loaded before the script runs, so we can safely access and manipulate DOM elements without worrying about them being undefined. This is crucial for the functionality of the timer and the typing test, as we need to update the display and respond to user input in real-time. 
// Since i used defer in the script tag, the script will execute after the HTML document has been fully parsed, ensuring that all DOM elements are available for manipulation when the script runs. & when I call focus() on the testArea, it be ready for input. 
function pad(num) {
  return num < 10 ? "0" + num : num;
}

// Run a standard minute/second/hundredths timer: mm:ss:centiseconds
//formatting function to convert hundredths of a second into mm:ss:cc format and update the timer display accordingly.
// inside formatTime(), we calculate minutes, seconds, and centiseconds from the total hundredths of a second. We then format these values into a string with leading zeros where necessary and return it for display. The updateTimerDisplay() function calls formatTime() and updates the timer display on the page.
//This ensures the timer always shows two digits for each part, e.g. 00:00:00, 05:03:09, 12:00:00. Without this, you’d see 0:0:0 or 5:3:9
//javacript doesnt have leading zeros, you can use string padding to achieve this. The pad() function checks if the number is less than 10 and adds a leading zero if so. This is used in the formatTime() function to ensure that minutes, seconds, and centiseconds are always displayed as two digits. 
function formatTime(hundredths) { 
  let mins = Math.floor(hundredths / 6000); // minutes
  let secs = Math.floor((hundredths % 6000) / 100); // seconds
  let cent = hundredths % 100; // centiseconds
  return `${pad(mins)}:${pad(secs)}:${pad(cent)}`; // mm:ss:cc
}

function updateTimerDisplay() {
  timerDisplay.textContent = formatTime(timeHundredths); // update the timer display with the formatted time
}
//hundredths -> mins / secs / cent -> pad() -> formatted string
// Match the text entered with the provided text on the page:

// Start the timer:
function startTimer() {
  if (timerRunning) return;
  timerRunning = true;
  timerInterval = setInterval(() => {
    timeHundredths++;
    updateTimerDisplay();
    updateWPM(); // live WPM update
  }, 10); // every 10ms = 1 hundredth of a second
}

function stopTimer() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  timerRunning = false;
}

function resetTimer() {
  stopTimer();
  timeHundredths = 0;
  updateTimerDisplay();
}

//words per minute calculation based on the total characters typed and the time elapsed. The formula used is: (total characters / 5) / (total seconds / 60). This assumes that an average word is 5 characters long, which is a common standard for typing tests.
// Formula: (total characters / 5) / (total seconds / 60)
function calculateWPM() {
  if (timeHundredths === 0) return 0;
  const totalSeconds = timeHundredths / 100;
  const wordsTyped = totalCharsTyped / 5;
  const minutes = totalSeconds / 60;
  if (minutes === 0) return 0;
  return Math.round(wordsTyped / minutes);
}

function updateWPM() {
  wpmSpan.textContent = calculateWPM();
}

//  Error Counter for live updates as the user types. It compares the user's input with the original text and counts the number of discrepancies, updating the error count display accordingly.
function updateErrorCount() {
  const userText = testArea.value;
  const origin = currentOriginText;
  let errors = 0;
  for (let i = 0; i < userText.length; i++) {
    if (i >= origin.length || userText[i] !== origin[i]) {
      errors++;
    }
  }
  errorCount = errors;
  errorSpan.textContent = errorCount;
}

//border color change based on typing accuracy. It changes the border color of the test area to green if the user's input matches the original text, red if there are errors, and neutral if the user hasn't started typing or has cleared their input.
function updateBorderColor() {
  const userText = testArea.value;
  const origin = currentOriginText;

  // 1. Completed exactly
  if (userText === origin && userText.length > 0) {
    testWrapper.style.borderColor = "green";
    return;
  }

  // 2. Check for any typo in typed prefix
  let hasTypo = false;
  for (let i = 0; i < userText.length; i++) {
    if (i >= origin.length || userText[i] !== origin[i]) {
      hasTypo = true;
      break;
    }
  }

  if (hasTypo) {
    testWrapper.style.borderColor = "orangered"; // typo
  } else if (userText.length > 0) {
    testWrapper.style.borderColor = "deepskyblue"; // correct so far
  } else {
    testWrapper.style.borderColor = "grey"; // untouched
  }
}

//check if the user has completed the test correctly and stop the timer if so. It compares the user's input with the original text, and if they match exactly, it stops the timer and updates the WPM and error count one final time.
function checkCompletion() {
  if (
    testArea.value === currentOriginText &&
    currentOriginText.length > 0 &&
    timerRunning
  ) {
    stopTimer();
    testWrapper.style.borderColor = "green";
    saveScoreIfTop3();
  }
}

//scoreboard : This function calculates the user's WPM score and saves it to localStorage if it's among the top 3 scores. It retrieves the existing scores from localStorage, adds the new score, sorts them by WPM (and time as a tiebreaker), and then keeps only the top 3 before saving back to localStorage. It also calls displayTopScores() to update the scoreboard display.
function saveScoreIfTop3() {
  const totalSeconds = timeHundredths / 100;
  if (totalSeconds === 0) return;

  const wpmScore = calculateWPM();
  const newScore = {
    wpm: wpmScore,
    seconds: totalSeconds,
    date: new Date().toLocaleString(),
  };

  let scores = JSON.parse(localStorage.getItem("typingTopScores")) || [];
  scores.push(newScore);
  // Sort: higher WPM first, then lower seconds
  scores.sort((a, b) => {
    if (a.wpm !== b.wpm) return b.wpm - a.wpm;
    return a.seconds - b.seconds;
  });
  scores = scores.slice(0, 3);
  localStorage.setItem("typingTopScores", JSON.stringify(scores));
  displayTopScores();
}

function displayTopScores() {
  const scores = JSON.parse(localStorage.getItem("typingTopScores")) || [];
  topScoresList.innerHTML = "";
  if (scores.length === 0) {
    topScoresList.innerHTML = "<li>—</li>";
    return;
  }
  scores.forEach((score, idx) => {
    const li = document.createElement("li");
    li.textContent = `${idx + 1}. ${score.wpm} WPM (${score.seconds.toFixed(1)} sec)`;
    topScoresList.appendChild(li);
  });
}

// Reset everything:
function resetGame() {
  stopTimer();
  timerRunning = false;
  timeHundredths = 0;
  updateTimerDisplay();

  testArea.value = "";
  errorCount = 0;
  totalCharsTyped = 0;
  errorSpan.textContent = "0";
  wpmSpan.textContent = "0";

  // Randomize origin text
  const randomIndex = Math.floor(Math.random() * textPool.length);
  currentOriginText = textPool[randomIndex];
  originTextElem.textContent = currentOriginText;

  testWrapper.style.borderColor = "grey";
  //focus management:  implemented, cursor in text area will trigger.
  testArea.focus();
}
//typeing handler: This function is called every time the user types in the test area. It checks if the timer should start (on the first character), updates the total characters typed, error count, border color, WPM, and checks for completion after each keystroke.
function handleTyping() {
  const userText = testArea.value;

  // Start timer on first character
  if (!timerRunning && userText.length > 0) {
    startTimer();
  }

  totalCharsTyped = userText.length;
  updateErrorCount();
  updateBorderColor();
  updateWPM();
  checkCompletion();
}

// Event listeners for keyboard input and the reset button:
testArea.addEventListener("input", handleTyping);
resetButton.addEventListener("click", resetGame);

//intialize game
function init() {
  resetGame(); // loads random text, clears everything
  displayTopScores(); // load scores from localStorage
  testArea.focus(); // focus on page load
}

init();
