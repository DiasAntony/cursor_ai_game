class PuzzleGame {
    constructor() {
        this.board = [];
        this.emptyIndex = 15;
        this.moves = 0;
        this.timer = 0;
        this.timerInterval = null;
        this.isSolved = false;
        this.size = 4;
        
        this.init();
    }
    
    init() {
        this.createBoard();
        this.renderBoard();
        this.setupEventListeners();
        this.startTimer();
    }
    
    createBoard() {
        // Create solved board (1-15, empty at 15)
        this.board = [];
        for (let i = 1; i <= 15; i++) {
            this.board.push(i);
        }
        this.board.push(null); // Empty tile
        this.emptyIndex = 15;
        this.shuffle();
    }
    
    shuffle() {
        // Fisher-Yates shuffle with solvability check
        let inversions = 0;
        do {
            // Reset to solved state
            this.board = [];
            for (let i = 1; i <= 15; i++) {
                this.board.push(i);
            }
            this.board.push(null);
            
            // Shuffle using Fisher-Yates
            for (let i = this.board.length - 2; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [this.board[i], this.board[j]] = [this.board[j], this.board[i]];
            }
            
            // Find empty tile position
            this.emptyIndex = this.board.indexOf(null);
            
            // Calculate inversions for solvability
            inversions = this.countInversions();
            
        } while (!this.isSolvable(inversions));
        
        this.moves = 0;
        this.isSolved = false;
        this.updateMoves();
    }
    
    countInversions() {
        let count = 0;
        for (let i = 0; i < this.board.length - 1; i++) {
            if (this.board[i] === null) continue;
            for (let j = i + 1; j < this.board.length; j++) {
                if (this.board[j] !== null && this.board[i] > this.board[j]) {
                    count++;
                }
            }
        }
        return count;
    }
    
    isSolvable(inversions) {
        const emptyRow = Math.floor(this.emptyIndex / this.size) + 1;
        // For 4x4: solvable if (inversions + emptyRow from bottom) is even
        const emptyRowFromBottom = this.size - (emptyRow - 1);
        return (inversions + emptyRowFromBottom) % 2 === 0;
    }
    
    renderBoard() {
        const boardElement = document.getElementById('puzzle-board');
        boardElement.innerHTML = '';
        
        this.board.forEach((value, index) => {
            const tile = document.createElement('div');
            tile.className = value === null ? 'tile empty' : 'tile';
            if (value !== null) {
                tile.textContent = value;
                tile.addEventListener('click', () => this.handleTileClick(index));
            }
            boardElement.appendChild(tile);
        });
    }
    
    handleTileClick(index) {
        if (this.isSolved) return;
        
        if (this.canMove(index)) {
            this.moveTile(index);
            this.moves++;
            this.updateMoves();
            this.checkWin();
        }
    }
    
    canMove(index) {
        const row = Math.floor(index / this.size);
        const col = index % this.size;
        const emptyRow = Math.floor(this.emptyIndex / this.size);
        const emptyCol = this.emptyIndex % this.size;
        
        // Check if adjacent (same row or same column, and distance is 1)
        return (row === emptyRow && Math.abs(col - emptyCol) === 1) ||
               (col === emptyCol && Math.abs(row - emptyRow) === 1);
    }
    
    moveTile(index) {
        [this.board[index], this.board[this.emptyIndex]] = 
        [this.board[this.emptyIndex], this.board[index]];
        this.emptyIndex = index;
        this.renderBoard();
    }
    
    checkWin() {
        let isWon = true;
        for (let i = 0; i < 15; i++) {
            if (this.board[i] !== i + 1) {
                isWon = false;
                break;
            }
        }
        
        if (isWon && this.emptyIndex === 15) {
            this.isSolved = true;
            this.stopTimer();
            this.showWinModal();
        }
    }
    
    updateMoves() {
        document.getElementById('moves').textContent = this.moves;
    }
    
    startTimer() {
        this.timer = 0;
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
        }
        this.timerInterval = setInterval(() => {
            this.timer++;
            this.updateTimer();
        }, 1000);
        this.updateTimer();
    }
    
    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }
    
    updateTimer() {
        const minutes = Math.floor(this.timer / 60);
        const seconds = this.timer % 60;
        document.getElementById('timer').textContent = 
            `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }
    
    showWinModal() {
        const modal = document.getElementById('win-modal');
        document.getElementById('win-moves').textContent = this.moves;
        const minutes = Math.floor(this.timer / 60);
        const seconds = this.timer % 60;
        document.getElementById('win-time').textContent = 
            `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        modal.classList.add('show');
    }
    
    hideWinModal() {
        const modal = document.getElementById('win-modal');
        modal.classList.remove('show');
    }
    
    reset() {
        this.stopTimer();
        this.shuffle();
        this.renderBoard();
        this.startTimer();
        this.hideWinModal();
    }
    
    setupEventListeners() {
        document.getElementById('shuffle-btn').addEventListener('click', () => {
            this.reset();
        });
        
        document.getElementById('reset-btn').addEventListener('click', () => {
            this.reset();
        });
        
        document.getElementById('play-again-btn').addEventListener('click', () => {
            this.reset();
        });
        
        // Keyboard controls (arrow keys)
        document.addEventListener('keydown', (e) => {
            if (this.isSolved) return;
            
            const emptyRow = Math.floor(this.emptyIndex / this.size);
            const emptyCol = this.emptyIndex % this.size;
            let targetIndex = -1;
            
            switch(e.key) {
                case 'ArrowUp':
                    if (emptyRow < this.size - 1) {
                        targetIndex = this.emptyIndex + this.size;
                    }
                    break;
                case 'ArrowDown':
                    if (emptyRow > 0) {
                        targetIndex = this.emptyIndex - this.size;
                    }
                    break;
                case 'ArrowLeft':
                    if (emptyCol < this.size - 1) {
                        targetIndex = this.emptyIndex + 1;
                    }
                    break;
                case 'ArrowRight':
                    if (emptyCol > 0) {
                        targetIndex = this.emptyIndex - 1;
                    }
                    break;
            }
            
            if (targetIndex !== -1 && this.canMove(targetIndex)) {
                e.preventDefault();
                this.moveTile(targetIndex);
                this.moves++;
                this.updateMoves();
                this.checkWin();
            }
        });
    }
}

// Initialize the game when the page loads
window.addEventListener('DOMContentLoaded', () => {
    new PuzzleGame();
});

