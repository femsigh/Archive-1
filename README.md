# Timed Typing Test 

> [**Live Demo**](https://femsigh.github.io/Archive-1/)
## Project Overview

- **Focus Management & Format the Clock**  
  - The cursor is automatically placed in the textarea on page load and after each reset – no extra click needed.  
  - The pad() helper guarantees that minutes, seconds, and centiseconds always appear as two digits – giving the timer a clean 00:00:00 look.


JavaScript concepts: **event handling**, **DOM manipulation**, **timers**, **localStorage persistence**, & **real‑time feedback**.

##  Features

### Core Functionality
- **Standard Timer** – `MM:SS:cc` format with leading zeros.  
- **Input Validation** – Compares user input with the target text character‑by‑character.  
- **Event Handling** – Listens for keyboard input (start/check) and reset button clicks.  
- **Reset Logic** – Clears the textarea, timer, metrics, and resets visual state.

### Advanced / Creative Features
- **Dynamic Border Feedback**  
  - **Blue** – Typing correctly so far  
  - **Orange/Red** – A typo is present  
  - **Green** – Test completed perfectly  
  - **Grey** – Untouched / reset state  

**Live Performance Metrics**  
  - **WPM** – Words Per Minute (standard formula: `(characters / 5) / (seconds / 60)`)  
  - **Error Counter** – Counts mismatched characters in real time  

- **Top 3 Scores Board**  
  - Stored in `localStorage` – persists across browser refreshes  
  - Sorted by highest WPM (and fastest time as tie‑breaker)  

- **Random Text Selection**  
  - Pool of 5+ different paragraphs  
  - New random text appears on every reset  
