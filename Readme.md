# Page Replacement Algorithm Visualizer

An interactive web-based application designed to visualize and compare different page replacement algorithms used in Operating System memory management.

The project demonstrates how operating systems manage pages in memory when a page fault occurs and available memory frames need to be allocated.

## Problem Statement

Page replacement algorithms are an important part of virtual memory management in operating systems. Understanding their execution manually can be challenging, especially when comparing how different algorithms handle the same reference string.

This project provides an interactive visualization to make the working of page replacement algorithms easier to understand and compare.

## Key Features

- **Multiple Algorithms:** Supports FIFO, LRU, and LFU page replacement algorithms.
- **Custom Reference String:** Allows users to enter their own page reference sequence.
- **Configurable Frame Size:** Users can specify the number of available memory frames.
- **Algorithm Comparison:** Visualizes and compares the behavior of different page replacement strategies.
- **Interactive Interface:** Provides a simple interface to experiment with different inputs and understand memory management.

## Algorithms Implemented

### 1. FIFO (First In, First Out)
Replaces the page that has been in memory for the longest time.

### 2. LRU (Least Recently Used)
Replaces the page that has not been used for the longest period of time.

### 3. LFU (Least Frequently Used)
Replaces the page with the lowest frequency of usage.

## Technology Stack

- HTML5 – Structure of the application.
- CSS3 – Styling and user interface.
- JavaScript – Implementation of page replacement algorithms and interactive functionality.

## How to Run Locally

1. Clone the repository:

   ```bash
   git clone <YOUR_REPOSITORY_URL>
   ```

2. Open the project folder in Visual Studio Code.

3. Open `index4.html`.

4. Run the application using the Live Server extension.

5. Enter a reference string, configure the frame size, and select the algorithms to explore their behavior.

## Project Structure

```text
Page-Replacement-Algorithm-Visualizer/
│
├── index4.html
├── script4.js
└── style4.css
```

## Learning Outcomes

- Understanding virtual memory management.
- Exploring FIFO, LRU, and LFU page replacement strategies.
- Understanding page faults and memory frame allocation.
- Applying JavaScript to implement operating system concepts.
- Building interactive web applications using HTML, CSS, and JavaScript.
