document.addEventListener('DOMContentLoaded', function() {
    const referenceStringInput = document.getElementById('referenceString');
    const frameSizeInput = document.getElementById('frameSize');
    const visualizeBtn = document.getElementById('visualizeBtn');
    const stepBtn = document.getElementById('stepBtn');
    const resetBtn = document.getElementById('resetBtn');
    const compareBtn = document.getElementById('compareBtn');
    const animationSpeedInput = document.getElementById('animationSpeed');
    const speedValue = document.getElementById('speedValue');
    
    const lruCheckbox = document.getElementById('lruCheckbox');
    const fifoCheckbox = document.getElementById('fifoCheckbox');
    const lfuCheckbox = document.getElementById('lfuCheckbox');
    
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    
    const helpBtn = document.getElementById('helpBtn');
    const helpModal = document.getElementById('helpModal');
    const closeModal = document.querySelector('.close');
    
    let referenceString = [];
    let frameSize = 0;
    let currentStep = 0;
    let animationSpeed = 500;
    let results = {
        lru: { steps: [], hits: 0, faults: 0, hitRate: 0 },
        fifo: { steps: [], hits: 0, faults: 0, hitRate: 0 },
        lfu: { steps: [], hits: 0, faults: 0, hitRate: 0 }
    };
    let intervalId = null;
    
    const speedLabels = {
        1: 'Very Slow',
        2: 'Slow',
        3: 'Medium Slow',
        4: 'Slightly Slow',
        5: 'Medium',
        6: 'Slightly Fast',
        7: 'Medium Fast',
        8: 'Fast',
        9: 'Very Fast',
        10: 'Extremely Fast'
    };
    
    visualizeBtn.addEventListener('click', visualizeAlgorithms);
    stepBtn.addEventListener('click', nextStep);
    resetBtn.addEventListener('click', resetVisualization);
    compareBtn.addEventListener('click', showComparison);
    animationSpeedInput.addEventListener('input', updateAnimationSpeed);
    helpBtn.addEventListener('click', () => helpModal.style.display = 'block');
    closeModal.addEventListener('click', () => helpModal.style.display = 'none');
    window.addEventListener('click', (e) => {
        if (e.target === helpModal) helpModal.style.display = 'none';
    });
    
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabId = btn.getAttribute('data-tab');
            
            tabBtns.forEach(tb => tb.classList.remove('active'));
            btn.classList.add('active');
            
            tabContents.forEach(content => content.classList.remove('active'));
            document.getElementById(`${tabId}-tab`).classList.add('active');
        });
    });
    
    updateAnimationSpeed();
    
    class DoublyLinkedNode {
        constructor(value) {
            this.value = value;
            this.prev = null;
            this.next = null;
        }
    }
    
    class DoublyLinkedList {
        constructor() {
            this.head = null;
            this.tail = null;
            this.size = 0;
            this.nodeMap = new Map(); // HashMap to store value -> node mapping
        }
        
        append(value) {
            const newNode = new DoublyLinkedNode(value);
            
            if (!this.head) {
                this.head = newNode;
                this.tail = newNode;
            } else {
                newNode.prev = this.tail;
                this.tail.next = newNode;
                this.tail = newNode;
            }
            
            this.nodeMap.set(value, newNode);
            this.size++;
            return newNode;
        }
        
        removeHead() {
            if (!this.head) return null;
            
            const value = this.head.value;
            
            if (this.head === this.tail) {
                this.head = null;
                this.tail = null;
            } else {
                this.head = this.head.next;
                this.head.prev = null;
            }
            
            this.nodeMap.delete(value);
            this.size--;
            return value;
        }
        
        removeTail() {
            if (!this.tail) return null;
            
            const value = this.tail.value;
            
            if (this.head === this.tail) {
                this.head = null;
                this.tail = null;
            } else {
                this.tail = this.tail.prev;
                this.tail.next = null;
            }
            
            this.nodeMap.delete(value);
            this.size--;
            return value;
        }
        
        remove(value) {
            const node = this.nodeMap.get(value);
            if (!node) return false;
            
            if (node === this.head) {
                return this.removeHead();
            } else if (node === this.tail) {
                return this.removeTail();
            } else {
                node.prev.next = node.next;
                node.next.prev = node.prev;
                
                this.nodeMap.delete(value);
                this.size--;
                return value;
            }
        }
        
        moveToTail(value) {
            if (!this.nodeMap.has(value)) return false;
            if (this.tail.value === value) return true; // Already at tail
            
            const node = this.nodeMap.get(value);
            
            if (node === this.head) {
                this.head = node.next;
                this.head.prev = null;
            } else {
                node.prev.next = node.next;
                node.next.prev = node.prev;
            }
            
            node.prev = this.tail;
            node.next = null;
            this.tail.next = node;
            this.tail = node;
            
            return true;
        }
        
        contains(value) {
            return this.nodeMap.has(value);
        }
        
        toArray() {
            const result = [];
            let current = this.head;
            
            while (current) {
                result.push(current.value);
                current = current.next;
            }
            
            return result;
        }
    }
    
    function updateAnimationSpeed() {
        const speed = parseInt(animationSpeedInput.value);
        animationSpeed = 2100 - (speed * 200);
        speedValue.textContent = speedLabels[speed];
    }
    
    function parseReferenceString() {
        const input = referenceStringInput.value.trim();
        referenceString = input.split(/[, ]+/).map(Number).filter(n => !isNaN(n));
        frameSize = parseInt(frameSizeInput.value);
    }
    
    function visualizeAlgorithms() {
        resetVisualization();
        parseReferenceString();
        
        if (referenceString.length === 0 || frameSize < 1) {
            alert('Please enter a valid reference string and frame size');
            return;
        }
        
        if (!lruCheckbox.checked && !fifoCheckbox.checked && !lfuCheckbox.checked) {
            alert('Please select at least one algorithm to visualize');
            return;
        }
        
        if (lruCheckbox.checked) {
            results.lru = runAlgorithm('lru');
            updateResultsDisplay('lru');
        }
        
        if (fifoCheckbox.checked) {
            results.fifo = runAlgorithm('fifo');
            updateResultsDisplay('fifo');
        }
        
        if (lfuCheckbox.checked) {
            results.lfu = runAlgorithm('lfu');
            updateResultsDisplay('lfu');
        }
        
        stepBtn.disabled = false;
        
        currentStep = 0;
        clearInterval(intervalId);
        intervalId = setInterval(showNextStep, animationSpeed);
    }
    
    function runAlgorithm(algorithm) {
        switch (algorithm) {
            case 'lru':
                return runLRUAlgorithm();
            case 'fifo':
                return runFIFOAlgorithm();
            case 'lfu':
                return runLFUAlgorithm();
            default:
                throw new Error(`Unknown algorithm: ${algorithm}`);
        }
    }
    
    function runLRUAlgorithm() {
        const lruList = new DoublyLinkedList();
        const frames = new Array(frameSize).fill(null);
        const frameToIndexMap = new Map(); // Maps page -> frame index
        const steps = [];
        let hits = 0;
        let faults = 0;
        
        referenceString.forEach((ref, index) => {
            const step = {
                reference: ref,
                frames: [],
                lruQueue: [],
                hit: false,
                replaced: null,
                newFrame: null
            };
            
            if (frameToIndexMap.has(ref)) {
                hits++;
                step.hit = true;
                lruList.moveToTail(ref);
            } else {
                faults++;
                
                let targetFrameIndex;
                
                if (lruList.size < frameSize) {
                    targetFrameIndex = frames.indexOf(null);
                } else {
                    const lruValue = lruList.removeHead();
                    targetFrameIndex = frameToIndexMap.get(lruValue);
                    frameToIndexMap.delete(lruValue);
                    step.replaced = lruValue;
                }
                
                step.newFrame = ref;
                frames[targetFrameIndex] = ref;
                frameToIndexMap.set(ref, targetFrameIndex);
                
                lruList.append(ref);
            }
            
            step.frames = [...frames];
            
            step.lruQueue = lruList.toArray();
            
            steps.push(step);
        });
        
        const hitRate = (hits / referenceString.length) * 100;
        
        return { steps, hits, faults, hitRate };
    }
    
    function runFIFOAlgorithm() {
        const fifoQueue = [];
        const frames = new Array(frameSize).fill(null);
        const frameToIndexMap = new Map(); // Maps page -> frame index
        const steps = [];
        let hits = 0;
        let faults = 0;
        
        referenceString.forEach((ref, index) => {
            const step = {
                reference: ref,
                frames: [],
                fifoQueue: [],
                hit: false,
                replaced: null,
                newFrame: null
            };
            
            if (frameToIndexMap.has(ref)) {
                hits++;
                step.hit = true;
            } else {
                faults++;
                
                let targetFrameIndex;
                
                if (fifoQueue.length < frameSize) {
                    targetFrameIndex = frames.indexOf(null);
                } else {
                    const oldestPage = fifoQueue.shift();
                    targetFrameIndex = frameToIndexMap.get(oldestPage);
                    frameToIndexMap.delete(oldestPage);
                    step.replaced = oldestPage;
                }
                
                step.newFrame = ref;
                frames[targetFrameIndex] = ref;
                frameToIndexMap.set(ref, targetFrameIndex);
                
                fifoQueue.push(ref);
            }
            
            step.frames = [...frames];
            
            step.fifoQueue = [...fifoQueue];
            
            steps.push(step);
        });
        
        const hitRate = (hits / referenceString.length) * 100;
        
        return { steps, hits, faults, hitRate };
    }
    
    function runLFUAlgorithm() {
        const frames = new Array(frameSize).fill(null);
        const frameToIndexMap = new Map(); // Maps page -> frame index
        const pageCounts = new Map(); // Page -> frequency count
        const pageInsertionTime = new Map(); // Page -> insertion time
        let time = 0;
        const steps = [];
        let hits = 0;
        let faults = 0;
        
        referenceString.forEach((ref, index) => {
            time++;
            const step = {
                reference: ref,
                frames: [],
                pageCounts: {},
                hit: false,
                replaced: null,
                newFrame: null
            };
            
            if (frameToIndexMap.has(ref)) {
                hits++;
                step.hit = true;
                pageCounts.set(ref, (pageCounts.get(ref) || 0) + 1);
            } else {
                faults++;
                
                let targetFrameIndex;
                
                if (frameToIndexMap.size < frameSize) {
                    targetFrameIndex = frames.indexOf(null);
                } else {
                    const pagesArray = Array.from(frameToIndexMap.keys());
                    
                    pagesArray.sort((a, b) => {
                        const freqA = pageCounts.get(a) || 0;
                        const freqB = pageCounts.get(b) || 0;
                        
                        if (freqA !== freqB) return freqA - freqB;
                        return (pageInsertionTime.get(a) || 0) - (pageInsertionTime.get(b) || 0);
                    });
                    
                    const lfuPage = pagesArray[0];
                    targetFrameIndex = frameToIndexMap.get(lfuPage);
                    frameToIndexMap.delete(lfuPage);
                    step.replaced = lfuPage;
                    
                    pageCounts.delete(lfuPage);
                    pageInsertionTime.delete(lfuPage);
                }
                
                step.newFrame = ref;
                frames[targetFrameIndex] = ref;
                frameToIndexMap.set(ref, targetFrameIndex);
                pageCounts.set(ref, 1); // Initialize count
                pageInsertionTime.set(ref, time); // Set insertion time
            }
            
            step.frames = [...frames];
            
            const pageCountsObj = {};
            for (const [page, count] of pageCounts.entries()) {
                pageCountsObj[page] = count;
            }
            step.pageCounts = pageCountsObj;
            
            steps.push(step);
        });
        
        const hitRate = (hits / referenceString.length) * 100;
        
        return { steps, hits, faults, hitRate };
    }
    
    function updateResultsDisplay(algorithm) {
        const result = results[algorithm];
        document.getElementById(`${algorithm}Hits`).textContent = result.hits;
        document.getElementById(`${algorithm}Faults`).textContent = result.faults;
        document.getElementById(`${algorithm}HitRate`).textContent = result.hitRate.toFixed(1) + '%';
    }
    
    function showNextStep() {
        if (currentStep < referenceString.length) {
            renderStep(currentStep);
            currentStep++;
        } else {
            clearInterval(intervalId);
        }
    }
    
    function nextStep() {
        clearInterval(intervalId);
        if (currentStep < referenceString.length) {
            renderStep(currentStep);
            currentStep++;
        }
    }
    
    function renderStep(stepIndex) {
        if (lruCheckbox.checked) {
            renderAlgorithmStep('lru', stepIndex);
        }
        if (fifoCheckbox.checked) {
            renderAlgorithmStep('fifo', stepIndex);
        }
        if (lfuCheckbox.checked) {
            renderAlgorithmStep('lfu', stepIndex);
        }
    }
    
    function renderAlgorithmStep(algorithm, stepIndex) {
        const step = results[algorithm].steps[stepIndex];
        const containerId = `${algorithm}MatrixContainer`;
        const container = document.getElementById(containerId);
        
        let table = container.querySelector('table');
        
        if (!table) {
            table = document.createElement('table');
            table.className = 'matrix';
            
            const thead = document.createElement('thead');
            const headerRow = document.createElement('tr');
            
            headerRow.appendChild(document.createElement('th'));
            
            referenceString.forEach((ref, i) => {
                const th = document.createElement('th');
                th.textContent = ref;
                if (i === stepIndex) {
                    th.classList.add('current');
                }
                headerRow.appendChild(th);
            });
            
            thead.appendChild(headerRow);
            table.appendChild(thead);
            
            const tbody = document.createElement('tbody');
            
            for (let i = 0; i < frameSize; i++) {
                const row = document.createElement('tr');
                const frameLabel = document.createElement('td');
                frameLabel.textContent = `Frame ${i + 1}`;
                row.appendChild(frameLabel);
                
                for (let j = 0; j < referenceString.length; j++) {
                    const cell = document.createElement('td');
                    cell.className = 'cell';
                    
                    if (j <= stepIndex) {
                        const stepForCell = results[algorithm].steps[j];
                        if (i < frameSize && stepForCell.frames[i] !== null) {
                            cell.textContent = stepForCell.frames[i];
                            
                            if (j === stepIndex) {
                                if (stepForCell.hit) {
                                    cell.classList.add('hit');
                                } else {
                                    cell.classList.add('fault');
                                    if (stepForCell.replaced !== null && stepForCell.frames[i] === stepForCell.newFrame) {
                                        cell.classList.add('replaced');
                                    }
                                }
                            }
                        }
                    }
                    
                    row.appendChild(cell);
                }
                
                tbody.appendChild(row);
            }
            
            table.appendChild(tbody);
            container.innerHTML = '';
            container.appendChild(table);
        } else {
            const rows = table.querySelectorAll('tbody tr');
            
            rows.forEach((row, rowIndex) => {
                const cells = row.querySelectorAll('td');
                
                for (let j = 1; j < cells.length; j++) {
                    if (j - 1 <= stepIndex) {
                        const stepForCell = results[algorithm].steps[j - 1];
                        if (rowIndex < frameSize && stepForCell.frames[rowIndex] !== null) {
                            cells[j].textContent = stepForCell.frames[rowIndex];
                            
                            cells[j].className = 'cell';
                            
                            if (j - 1 === stepIndex) {
                                if (stepForCell.hit) {
                                    cells[j].classList.add('hit');
                                } else {
                                    cells[j].classList.add('fault');
                                    if (stepForCell.replaced !== null && stepForCell.frames[rowIndex] === stepForCell.newFrame) {
                                        cells[j].classList.add('replaced');
                                    }
                                }
                            }
                        } else {
                            cells[j].textContent = '';
                            cells[j].className = 'cell';
                        }
                    }
                }
            });
            
            const headerCells = table.querySelectorAll('thead th');
            headerCells.forEach((cell, i) => {
                cell.classList.remove('current');
                if (i - 1 === stepIndex) {
                    cell.classList.add('current');
                }
            });
        }
        
        if (algorithm === 'lru') {
            updateLRUStack(step);
        } else if (algorithm === 'fifo') {
            updateFIFOQueue(step);
        } else if (algorithm === 'lfu') {
            updateLFUFrequencies(step);
        }
    }
    
    function updateLRUStack(step) {
        const stack = document.getElementById('lruStack');
        stack.innerHTML = '';
        
        const reversedQueue = [...step.lruQueue].reverse();
        
        reversedQueue.forEach((page, index) => {
            const stackItem = document.createElement('div');
            stackItem.className = 'stack-item';
            stackItem.textContent = page;
            
            if (step.newFrame === page && !step.hit) {
                stackItem.classList.add('new');
                if (step.replaced !== null) {
                    stackItem.classList.add('replaced');
                }
            }
            
            stack.appendChild(stackItem);
        });
    }
    
    function updateFIFOQueue(step) {
        const queue = document.getElementById('fifoQueue');
        queue.innerHTML = '';
        
        step.fifoQueue.forEach((page, index) => {
            const queueItem = document.createElement('div');
            queueItem.className = 'stack-item';
            queueItem.textContent = page;
            
            if (step.newFrame === page && !step.hit) {
                queueItem.classList.add('new');
                if (step.replaced !== null) {
                    queueItem.classList.add('replaced');
                }
            }
            
            queue.appendChild(queueItem);
        });
    }
    
    function updateLFUFrequencies(step) {
        const freqContainer = document.getElementById('lfuFrequencies');
        freqContainer.innerHTML = '';
        
        const pagesInFrames = step.frames.filter(frame => frame !== null);
        
        pagesInFrames.forEach(page => {
            const freqItem = document.createElement('div');
            freqItem.className = 'frequency-item';
            
            const pageSpan = document.createElement('span');
            pageSpan.className = 'frequency-page';
            pageSpan.textContent = `Page ${page}`;
            
            const countSpan = document.createElement('span');
            countSpan.className = 'frequency-count';
            countSpan.textContent = step.pageCounts[page];
            
            freqItem.appendChild(pageSpan);
            freqItem.appendChild(countSpan);
            freqContainer.appendChild(freqItem);
        });
    }
    
    function showComparison() {
        document.querySelector('#lruComparisonRow td:nth-child(2)').textContent = results.lru.hits;
        document.querySelector('#lruComparisonRow td:nth-child(3)').textContent = results.lru.faults;
        document.querySelector('#lruComparisonRow td:nth-child(4)').textContent = results.lru.hitRate.toFixed(1) + '%';
        
        document.querySelector('#fifoComparisonRow td:nth-child(2)').textContent = results.fifo.hits;
        document.querySelector('#fifoComparisonRow td:nth-child(3)').textContent = results.fifo.faults;
        document.querySelector('#fifoComparisonRow td:nth-child(4)').textContent = results.fifo.hitRate.toFixed(1) + '%';
        
        document.querySelector('#lfuComparisonRow td:nth-child(2)').textContent = results.lfu.hits;
        document.querySelector('#lfuComparisonRow td:nth-child(3)').textContent = results.lfu.faults;
        document.querySelector('#lfuComparisonRow td:nth-child(4)').textContent = results.lfu.hitRate.toFixed(1) + '%';
        
        tabBtns.forEach(tb => tb.classList.remove('active'));
        document.querySelector('.tab-btn[data-tab="comparison"]').classList.add('active');
        
        tabContents.forEach(content => content.classList.remove('active'));
        document.getElementById('comparison-tab').classList.add('active');
    }
    
    function resetVisualization() {
        clearInterval(intervalId);
        currentStep = 0;
        
        document.getElementById('lruMatrixContainer').innerHTML = '';
        document.getElementById('lruStack').innerHTML = '';
        document.getElementById('fifoMatrixContainer').innerHTML = '';
        document.getElementById('fifoQueue').innerHTML = '';
        document.getElementById('lfuMatrixContainer').innerHTML = '';
        document.getElementById('lfuFrequencies').innerHTML = '';
        
        document.getElementById('lruHits').textContent = '0';
        document.getElementById('lruFaults').textContent = '0';
        document.getElementById('lruHitRate').textContent = '0%';
        
        document.getElementById('fifoHits').textContent = '0';
        document.getElementById('fifoFaults').textContent = '0';
        document.getElementById('fifoHitRate').textContent = '0%';
        
        document.getElementById('lfuHits').textContent = '0';
        document.getElementById('lfuFaults').textContent = '0';
        document.getElementById('lfuHitRate').textContent = '0%';
        
        document.querySelector('#lruComparisonRow td:nth-child(2)').textContent = '0';
        document.querySelector('#lruComparisonRow td:nth-child(3)').textContent = '0';
        document.querySelector('#lruComparisonRow td:nth-child(4)').textContent = '0%';
        
        document.querySelector('#fifoComparisonRow td:nth-child(2)').textContent = '0';
        document.querySelector('#fifoComparisonRow td:nth-child(3)').textContent = '0';
        document.querySelector('#fifoComparisonRow td:nth-child(4)').textContent = '0%';
        
        document.querySelector('#lfuComparisonRow td:nth-child(2)').textContent = '0';
        document.querySelector('#lfuComparisonRow td:nth-child(3)').textContent = '0';
        document.querySelector('#lfuComparisonRow td:nth-child(4)').textContent = '0%';
        
        stepBtn.disabled = true;
    }
});